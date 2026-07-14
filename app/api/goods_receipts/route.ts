// File: app/api/goods_receipts/route.ts
//
// =============================================================================
// 📦 GOODS RECEIPTS API ROUTE (Physical Inventory Arrival)
// =============================================================================
import { NextResponse, NextRequest } from "next/server";
import { Timestamp, FieldValue, DocumentData } from "firebase-admin/firestore";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import dayjs from "dayjs";

// -----------------------------------------------------------------------------
// 📝 TYPE DEFINITIONS
// -----------------------------------------------------------------------------
interface UserAuth {
  uid: string;
  storeId: string;
  userName: string;
}

// -----------------------------------------------------------------------------
// 🧩 UTILITY FUNCTIONS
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
// 🚀 GET HANDLER (Fetch Receipts for a PO or Store)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { storeId } = await checkAuth(request);
    const { searchParams } = new URL(request.url);
    const purchaseId = searchParams.get("purchaseId");
    
    let query = firestoreAdmin.collection("goods_receipts").where("storeId", "==", storeId);
    
    if (purchaseId) {
      query = query.where("purchaseId", "==", purchaseId);
    }
    
    query = query.orderBy("receivedAt", "desc").limit(50);
    const snapshot = await query.get();
    
    const receipts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      receivedAt: (doc.data().receivedAt as Timestamp).toDate().toISOString()
    }));

    return NextResponse.json(receipts);
  } catch (error: any) {
    console.error("[Goods Receipts GET] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// 🚀 POST HANDLER (Process Incoming Goods)
// -----------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { uid, storeId, userName } = await checkAuth(request);
    const body = await request.json();
    const { purchaseId, locationId, locationName, notes, receivedItems } = body;

    // receivedItems format expected: [{ productId, receivedQty: number }]

    if (!purchaseId || !locationId || !receivedItems || receivedItems.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const receiptRef = firestoreAdmin.collection("goods_receipts").doc();
    const purchaseRef = firestoreAdmin.collection("purchases").doc(purchaseId);

    await firestoreAdmin.runTransaction(async (transaction) => {
      const purchaseDoc = await transaction.get(purchaseRef);
      if (!purchaseDoc.exists || purchaseDoc.data()?.storeId !== storeId) {
        throw new Error("Purchase Order not found.");
      }

      const poData = purchaseDoc.data()!;
      let allItemsFullyReceived = true;
      const updatedPOItems: any[] = [...poData.items]; // Fix 1: Type explicitly as any[]
      const validReceiptItems: any[] = [];

      // Pre-fetch all necessary Products and Stock Levels
      const productRefs = receivedItems.map((item: any) => firestoreAdmin.collection("products").doc(item.productId));
      // CRITICAL FIX: Match the exact ID format used in Sales and Returns API
      const stockRefs = receivedItems.map((item: any) => firestoreAdmin.collection("stock_levels").doc(`${storeId}_${locationId}_${item.productId}`));
      
      const productDocs = await transaction.getAll(...productRefs);
      const stockDocs = await transaction.getAll(...stockRefs);
      
      const productMap = new Map(productDocs.map(doc => [doc.id, doc]));
      const stockMap = new Map(stockDocs.map(doc => [doc.id, doc]));

      // 1. Process items, validate against over-receiving, and update PO array
      for (const incomingItem of receivedItems) {
        const incomingQty = Number(incomingItem.receivedQty);
        if (isNaN(incomingQty) || incomingQty <= 0) continue;

        // Find the matching item in the Purchase Order
        const poItemIndex = updatedPOItems.findIndex((i: any) => i.productId === incomingItem.productId);
        if (poItemIndex === -1) throw new Error(`Product ${incomingItem.productId} not found in this Purchase Order.`);
        
        const poItem: any = updatedPOItems[poItemIndex]; // Fix 2: Type as any to prevent 'name' error
        const previouslyReceived = Number(poItem.receivedQty) || 0;
        const orderedQty = Number(poItem.orderedQty);

        // 🛑 VALIDATION: Prevent over-receiving
        if (previouslyReceived + incomingQty > orderedQty) {
          throw new Error(`Cannot receive ${incomingQty} of ${poItem.name}. Only ${orderedQty - previouslyReceived} remaining.`);
        }

        // Update PO Item tracked quantities
        updatedPOItems[poItemIndex].receivedQty = previouslyReceived + incomingQty;
        
        if (updatedPOItems[poItemIndex].receivedQty < orderedQty) {
          allItemsFullyReceived = false;
        }

        validReceiptItems.push({
          productId: incomingItem.productId,
          productName: poItem.productName || poItem.name || "Unknown Product", // Safely grab the product name
          quantity: incomingQty
        });

        // 2. Perform Stock Adjustments and Audit Logging
        const productDoc = productMap.get(incomingItem.productId);
        const stockDoc = stockMap.get(`${incomingItem.productId}_${locationId}`);
        
        if (!productDoc || !productDoc.exists) throw new Error(`Product master data missing for ${incomingItem.productId}`);
        
        // Fix 3 & 4: Type productData and stockDoc.data() to clear quantity errors
        const productData: any = productDoc.data() || {};
        const currentTotalStock = Number(productData.quantity) || 0;
        const currentLocationStock = stockDoc && stockDoc.exists ? (Number((stockDoc.data() as any)?.quantity) || 0) : 0;
        
        // Update specific Location Stock
        // CRITICAL FIX: Match the exact ID format used in Sales and Returns API
        transaction.set(stockDoc?.ref || firestoreAdmin.collection("stock_levels").doc(`${storeId}_${locationId}_${incomingItem.productId}`), {
          productId: incomingItem.productId,
          storeId,
          quantity: currentLocationStock + incomingQty,
          locationId, // Unified Location ID
          locationName,
          updatedAt: Timestamp.now()
        }, { merge: true });

        // --- V2 WAC (Weighted Average Cost) CALCULATION ---
        const safeCurrentQty = Math.max(currentTotalStock, 0); // Ignore negative stock
        const currentCostPrice = Number(productData.costPrice) || 0;
        
        // Extract the unit cost of the arriving items from the Purchase Order
        // Usually stored as unitPrice, pricePerUnit, or costPrice in the PO items
        const incomingUnitCost = Number(poItem.unitPrice || poItem.pricePerUnit || poItem.costPrice || currentCostPrice);
        
        const totalCurrentValue = safeCurrentQty * currentCostPrice;
        const totalIncomingValue = incomingQty * incomingUnitCost;
        const newTotalQty = safeCurrentQty + incomingQty;
        
        let newAverageCost = currentCostPrice;
        if (newTotalQty > 0) {
            newAverageCost = (totalCurrentValue + totalIncomingValue) / newTotalQty;
        } else if (incomingQty > 0) {
            newAverageCost = incomingUnitCost; // Failsafe if starting stock was zero
        }

        // Update Global Cache Stock AND New Average Cost
        transaction.update(productDoc.ref, {
          quantity: newTotalQty,
          costPrice: Number(newAverageCost.toFixed(2)), // Safely saves the new blended COGS!
          updatedAt: Timestamp.now()
        });

        // 3. Write to the new robust Audit Ledger
        const newTxRef = firestoreAdmin.collection("inventory_transactions").doc();
        transaction.set(newTxRef, {
          storeId,
          productId: incomingItem.productId,
          productName: productData.name || poItem.productName || "Unknown Product",
          locationId,
          locationName,
          type: "receipt", // Explicit transaction type
          referenceId: receiptRef.id,
          referenceDoc: "goods_receipts",
          purchaseId: purchaseId,
          change: incomingQty,
          oldQuantity: currentLocationStock,
          newQuantity: currentLocationStock + incomingQty,
          timestamp: Timestamp.now(),
          userId: uid,
          userName
        });
      }

      if (validReceiptItems.length === 0) {
        throw new Error("No valid items to receive.");
      }

      // Check if any items in the entire PO are still pending
      for (const item of updatedPOItems) {
        if (Number(item.receivedQty) < Number(item.orderedQty)) {
          allItemsFullyReceived = false;
          break;
        }
      }

      // 4. Update the Purchase Order document
      const newPOStatus = allItemsFullyReceived ? "fully_received" : "partially_received";
      transaction.update(purchaseRef, {
        items: updatedPOItems,
        status: newPOStatus,
        updatedAt: Timestamp.now()
      });

      // 5. Save the Goods Receipt document
      transaction.set(receiptRef, {
        storeId,
        purchaseId,
        supplierId: poData.supplierId,
        supplierName: poData.supplierName,
        locationId,
        locationName,
        receivedBy: uid,
        receiverName: userName,
        receivedAt: Timestamp.now(),
        items: validReceiptItems,
        notes: notes || null
      });
    });

    return NextResponse.json({ success: true, receiptId: receiptRef.id }, { status: 201 });

  } catch (error: any) {
    console.error("[Goods Receipts POST] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}