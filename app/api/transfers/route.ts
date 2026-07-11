// File: app/api/transfers/route.ts
//
// =============================================================================
// 🚚 TRANSFERS API ROUTE (Physical Stock Movement)
// =============================================================================
import { NextResponse, NextRequest } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";

// -----------------------------------------------------------------------------
// 📝 TYPE DEFINITIONS
// -----------------------------------------------------------------------------
interface UserAuth {
  uid: string;
  storeId: string;
  userName: string;
}

// -----------------------------------------------------------------------------
// 🔐 UTILITY FUNCTIONS
// -----------------------------------------------------------------------------
async function checkAuth(request: NextRequest): Promise<UserAuth> {
  if (!authAdmin || !firestoreAdmin) throw new Error("Auth Admin is not initialized.");
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split("Bearer ")[1];
  if (!token) throw new Error("Unauthorized: No token provided.");
  
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  const storeId = userDoc.data()?.storeId;
  
  if (!storeId) throw new Error("Unauthorized: User is not associated with a store.");
  
  return { uid, storeId, userName: userDoc.data()?.name || "System User" };
}

// -----------------------------------------------------------------------------
// 🚀 GET HANDLER (Fetch Transfer History)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { storeId } = await checkAuth(request);
    
    // Fetch the top 50 most recent transfers for the audit log
    const snapshot = await firestoreAdmin.collection("transfers")
      .where("storeId", "==", storeId)
      .orderBy("timestamp", "desc")
      .limit(50)
      .get();
    
    const transfers = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: (doc.data().timestamp as Timestamp).toDate().toISOString()
    }));

    return NextResponse.json(transfers);
  } catch (error: any) {
    console.error("[Transfers GET] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// 🚀 POST HANDLER (Execute Stock Transfer)
// -----------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { uid, storeId, userName } = await checkAuth(request);
    const body = await request.json();
    const { fromLocationId, toLocationId, items } = body;

    // 1. Basic Validation
    if (!fromLocationId || !toLocationId || !items || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (fromLocationId === toLocationId) {
      return NextResponse.json({ error: "Source and destination locations cannot be the same." }, { status: 400 });
    }

    const db = firestoreAdmin;
    const transferRef = db.collection("transfers").doc(); // Master record for the event

    // 2. Atomic Transaction to guarantee data integrity
    await db.runTransaction(async (transaction) => {
      // PRE-FETCH: Get all source stock documents to verify availability before mutating
      const fromStockRefs = items.map((item: any) => 
        db.collection("stock_levels").doc(`${storeId}_${fromLocationId}_${item.productId}`)
      );
      const toStockRefs = items.map((item: any) => 
        db.collection("stock_levels").doc(`${storeId}_${toLocationId}_${item.productId}`)
      );

      const fromStockDocs = await transaction.getAll(...fromStockRefs);
      const toStockDocs = await transaction.getAll(...toStockRefs);

      // Execute logic per item
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const transferQty = Number(item.quantity);
        if (isNaN(transferQty) || transferQty <= 0) throw new Error(`Invalid quantity for ${item.productName}`);

        const fromDoc = fromStockDocs[i];
        const toDoc = toStockDocs[i];

        // 🚨 CRITICAL: Prevent Ghost Stock
        const currentFromQty = fromDoc.exists ? (Number((fromDoc.data() as any)?.quantity) || 0) : 0;
        if (currentFromQty < transferQty) {
          throw new Error(`Insufficient stock for ${item.productName}. Requested: ${transferQty}, Available: ${currentFromQty}`);
        }

        const currentToQty = toDoc.exists ? (Number((toDoc.data() as any)?.quantity) || 0) : 0;

        // A. Update Source Location (Decrement)
        transaction.set(fromStockRefs[i], {
          storeId,
          locationId: fromLocationId,
          productId: item.productId,
          productName: item.productName,
          quantity: currentFromQty - transferQty,
          updatedAt: Timestamp.now()
        }, { merge: true });

        // B. Update Destination Location (Increment)
        transaction.set(toStockRefs[i], {
          storeId,
          locationId: toLocationId,
          productId: item.productId,
          productName: item.productName,
          quantity: currentToQty + transferQty,
          updatedAt: Timestamp.now()
        }, { merge: true });

        // C. Write to Immutable Ledger: Outgoing
        const ledgerOutRef = db.collection("inventory_transactions").doc();
        transaction.set(ledgerOutRef, {
          storeId,
          productId: item.productId,
          productName: item.productName,
          locationId: fromLocationId,
          type: "transfer_out",
          referenceId: transferRef.id,
          referenceDoc: "transfers",
          change: -transferQty,
          oldQuantity: currentFromQty,
          newQuantity: currentFromQty - transferQty,
          reason: `Transferred OUT to location ${toLocationId}`,
          timestamp: Timestamp.now(),
          userId: uid,
          userName
        });

        // D. Write to Immutable Ledger: Incoming
        const ledgerInRef = db.collection("inventory_transactions").doc();
        transaction.set(ledgerInRef, {
          storeId,
          productId: item.productId,
          productName: item.productName,
          locationId: toLocationId,
          type: "transfer_in",
          referenceId: transferRef.id,
          referenceDoc: "transfers",
          change: transferQty,
          oldQuantity: currentToQty,
          newQuantity: currentToQty + transferQty,
          reason: `Transferred IN from location ${fromLocationId}`,
          timestamp: Timestamp.now(),
          userId: uid,
          userName
        });
      }

      // 3. Save Master Transfer Document
      transaction.set(transferRef, {
        storeId,
        fromLocationId,
        toLocationId,
        items,
        dispatchedBy: uid,
        dispatcherName: userName,
        timestamp: Timestamp.now()
      });
    });

    return NextResponse.json({ success: true, transferId: transferRef.id }, { status: 201 });

  } catch (error: any) {
    console.error("[Transfers POST] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}