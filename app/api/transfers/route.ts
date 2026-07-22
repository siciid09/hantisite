// File: app/api/transfers/route.ts
//
// =============================================================================
<<<<<<< HEAD
// 🚚 TRANSFERS API ROUTE (Role-Based Request Workflow)
=======
// 🚚 TRANSFERS API ROUTE (Physical Stock Movement)
>>>>>>> origin/main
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
<<<<<<< HEAD
  role: string;
=======
>>>>>>> origin/main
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
<<<<<<< HEAD
  const role = userDoc.data()?.role || "staff";
  
  if (!storeId) throw new Error("Unauthorized: User is not associated with a store.");
  
  return { uid, storeId, userName: userDoc.data()?.name || "System User", role };
=======
  
  if (!storeId) throw new Error("Unauthorized: User is not associated with a store.");
  
  return { uid, storeId, userName: userDoc.data()?.name || "System User" };
>>>>>>> origin/main
}

// -----------------------------------------------------------------------------
// 🚀 GET HANDLER (Fetch Transfer History)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
<<<<<<< HEAD
    const { storeId, role } = await checkAuth(request);
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get("branchId");
    
    // Fetch recent transfers for the store
    const snapshot = await firestoreAdmin.collection("transfers")
      .where("storeId", "==", storeId)
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();
    
    let transfers = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Filter to only show relevant transfers if looking at a specific branch
    if (branchId && branchId !== "all") {
      transfers = transfers.filter((t: any) => 
        t.fromLocationId === branchId || t.toLocationId === branchId
      );
    }

    return NextResponse.json({ transfers });
=======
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
>>>>>>> origin/main
  } catch (error: any) {
    console.error("[Transfers GET] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
<<<<<<< HEAD
// 🚀 POST HANDLER (Create Transfer Request)
=======
// 🚀 POST HANDLER (Execute Stock Transfer)
>>>>>>> origin/main
// -----------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { uid, storeId, userName } = await checkAuth(request);
    const body = await request.json();
<<<<<<< HEAD
    const { fromLocationId, toLocationId, items, notes } = body;

=======
    const { fromLocationId, toLocationId, items } = body;

    // 1. Basic Validation
>>>>>>> origin/main
    if (!fromLocationId || !toLocationId || !items || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (fromLocationId === toLocationId) {
      return NextResponse.json({ error: "Source and destination locations cannot be the same." }, { status: 400 });
    }

    const db = firestoreAdmin;
<<<<<<< HEAD
    
    // Fetch location names to save in the document for easier UI rendering
    const [fromLocDoc, toLocDoc] = await Promise.all([
      db.collection("locations").doc(fromLocationId).get(),
      db.collection("locations").doc(toLocationId).get()
    ]);

    const transferRef = db.collection("transfers").doc();
    await transferRef.set({
      storeId,
      fromLocationId,
      fromWarehouseName: fromLocDoc.data()?.name || "Unknown Source",
      toLocationId,
      toWarehouseName: toLocDoc.data()?.name || "Unknown Destination",
      items,
      notes: notes || "",
      status: "pending", // Workflow starts here (No stock moved yet)
      requestedBy: userName,
      requestedById: uid,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
=======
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
>>>>>>> origin/main
    });

    return NextResponse.json({ success: true, transferId: transferRef.id }, { status: 201 });

  } catch (error: any) {
    console.error("[Transfers POST] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
<<<<<<< HEAD
}

// -----------------------------------------------------------------------------
// 🚀 PUT HANDLER (Approve, Reject, or Receive Stock)
// -----------------------------------------------------------------------------
export async function PUT(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { uid, storeId, role, userName } = await checkAuth(request);
    const body = await request.json();
    const { transferId, action } = body;

    const db = firestoreAdmin;
    const transferRef = db.collection("transfers").doc(transferId);

    await db.runTransaction(async (transaction) => {
      const transferDoc = await transaction.get(transferRef);
      if (!transferDoc.exists || transferDoc.data()?.storeId !== storeId) {
        throw new Error("Transfer request not found.");
      }

      const data = transferDoc.data()!;
      const items = data.items || [];

      // =========================================================================
      // 1. APPROVE & DISPATCH (Managers/Admins Only) - Deducts Source Stock
      // =========================================================================
      if (action === "approve") {
        if (role !== "admin" && role !== "manager") throw new Error("Only managers can dispatch transfers.");
        if (data.status !== "pending") throw new Error("Transfer is not pending.");

        const fromStockRefs = items.map((item: any) => 
          db.collection("stock_levels").doc(`${storeId}_${data.fromLocationId}_${item.productId}`)
        );
        const fromStockDocs = await transaction.getAll(...fromStockRefs);

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const transferQty = Number(item.quantity);
          const fromDoc = fromStockDocs[i];

          const currentFromQty = fromDoc.exists ? (Number((fromDoc.data() as any)?.quantity) || 0) : 0;
          if (currentFromQty < transferQty) {
            throw new Error(`Insufficient stock for ${item.productName}. Requested: ${transferQty}, Available: ${currentFromQty}`);
          }

          // A. Deduct Source
          transaction.set(fromStockRefs[i], {
            storeId,
            locationId: data.fromLocationId,
            productId: item.productId,
            productName: item.productName,
            quantity: currentFromQty - transferQty,
            updatedAt: Timestamp.now()
          }, { merge: true });

          // B. Write to Ledger: Outgoing
          const ledgerOutRef = db.collection("inventory_transactions").doc();
          transaction.set(ledgerOutRef, {
            storeId,
            productId: item.productId,
            productName: item.productName,
            locationId: data.fromLocationId,
            type: "transfer_out",
            referenceId: transferId,
            referenceDoc: "transfers",
            change: -transferQty,
            oldQuantity: currentFromQty,
            newQuantity: currentFromQty - transferQty,
            reason: `Dispatched TO ${data.toWarehouseName}`,
            timestamp: Timestamp.now(),
            userId: uid,
            userName
          });
        }

        transaction.update(transferRef, {
          status: "in_transit",
          approvedBy: userName,
          approvedById: uid,
          updatedAt: Timestamp.now()
        });
      }

      // =========================================================================
      // 2. REJECT (Managers/Admins Only) - No Stock Moved
      // =========================================================================
      else if (action === "reject") {
        if (role !== "admin" && role !== "manager") throw new Error("Only managers can reject transfers.");
        if (data.status !== "pending") throw new Error("Transfer is not pending.");
        
        transaction.update(transferRef, {
          status: "rejected",
          rejectedBy: userName,
          updatedAt: Timestamp.now()
        });
      }

      // =========================================================================
      // 3. RECEIVE (Destination Staff) - Adds Destination Stock
      // =========================================================================
      else if (action === "receive") {
        if (data.status !== "in_transit") throw new Error("Transfer is not in transit.");

        const toStockRefs = items.map((item: any) => 
          db.collection("stock_levels").doc(`${storeId}_${data.toLocationId}_${item.productId}`)
        );
        const toStockDocs = await transaction.getAll(...toStockRefs);

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const transferQty = Number(item.quantity);
          const toDoc = toStockDocs[i];

          const currentToQty = toDoc.exists ? (Number((toDoc.data() as any)?.quantity) || 0) : 0;

          // A. Add to Destination
          transaction.set(toStockRefs[i], {
            storeId,
            locationId: data.toLocationId,
            productId: item.productId,
            productName: item.productName,
            quantity: currentToQty + transferQty,
            updatedAt: Timestamp.now()
          }, { merge: true });

          // B. Write to Ledger: Incoming
          const ledgerInRef = db.collection("inventory_transactions").doc();
          transaction.set(ledgerInRef, {
            storeId,
            productId: item.productId,
            productName: item.productName,
            locationId: data.toLocationId,
            type: "transfer_in",
            referenceId: transferId,
            referenceDoc: "transfers",
            change: transferQty,
            oldQuantity: currentToQty,
            newQuantity: currentToQty + transferQty,
            reason: `Received FROM ${data.fromWarehouseName}`,
            timestamp: Timestamp.now(),
            userId: uid,
            userName
          });
        }

        transaction.update(transferRef, {
          status: "completed",
          receivedBy: userName,
          receivedById: uid,
          updatedAt: Timestamp.now()
        });
      } 
      
      else {
        throw new Error("Invalid action provided.");
      }
    });

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("[Transfers PUT] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
=======
>>>>>>> origin/main
}