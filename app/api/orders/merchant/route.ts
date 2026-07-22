// File: app/api/orders/merchant/route.ts
//
// DESCRIPTION:
// Private API for the Merchant (POS Dashboard) to manage incoming online orders.
// 
// LOGIC:
// - GET: Fetches incoming orders (pending, approved, rejected) for the store.
// - PUT: Approves or Rejects an order.
//   -> If APPROVED: Safely deducts inventory, creates a POS Sale document, and updates Store Stats.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { Timestamp, FieldValue } from "firebase-admin/firestore";
import dayjs from "dayjs";

// --- Helper: Auth Check ---
async function checkAuth(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) throw new Error("Admin SDK not initialized");
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split("Bearer ")[1];
  if (!token) throw new Error("Unauthorized");
  
  const decodedToken = await authAdmin.verifyIdToken(token);
  const userDoc = await firestoreAdmin.collection("users").doc(decodedToken.uid).get();
  
  if (!userDoc.exists) throw new Error("User not found");
  const userData = userDoc.data();
  const role = userData?.role;

  if (role !== 'admin' && role !== 'manager') {
    throw new Error("Access denied. Admin or Manager permissions required.");
  }
  
  return { uid: decodedToken.uid, storeId: userData?.storeId, userName: userData?.name };
}

// =============================================================================
// 📥 GET - Fetch Orders for Merchant Dashboard
// =============================================================================
export async function GET(request: NextRequest) {
  try {
    const { storeId } = await checkAuth(request);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // e.g., 'pending', 'approved'
    const limit = parseInt(searchParams.get("limit") || "50");

    let query = firestoreAdmin.collection("orders")
      .where("storeId", "==", storeId)
      .orderBy("createdAt", "desc");

    if (status && status !== "all") {
      query = query.where("status", "==", status);
    }

    const snapshot = await query.limit(limit).get();
    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: (doc.data().createdAt as Timestamp).toDate().toISOString(),
      updatedAt: (doc.data().updatedAt as Timestamp).toDate().toISOString(),
    }));

    return NextResponse.json(orders, { status: 200 });

  } catch (error: any) {
    console.error("[Merchant Orders API GET] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// ⚙️ PUT - Approve or Reject Order
// =============================================================================
export async function PUT(request: NextRequest) {
  try {
    const { storeId, uid, userName } = await checkAuth(request);
    const body = await request.json();
    const { orderId, action } = body; // action: 'approve' | 'reject'

    if (!orderId || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: "Invalid parameters." }, { status: 400 });
    }

    const db = firestoreAdmin;
    const orderRef = db.collection("orders").doc(orderId);

    // ⚡ RUN TRANSACTION: To safely handle concurrent stock deductions
    await db.runTransaction(async (transaction) => {
      const orderDoc = await transaction.get(orderRef);

      if (!orderDoc.exists || orderDoc.data()?.storeId !== storeId) {
        throw new Error("Order not found or unauthorized.");
      }

      const orderData = orderDoc.data()!;

      if (orderData.status !== 'pending') {
        throw new Error(`Order is already ${orderData.status}.`);
      }

      if (action === 'reject') {
        transaction.update(orderRef, { 
          status: 'rejected', 
          updatedAt: Timestamp.now(),
          processedBy: userName
        });
        return; // Exit transaction early for rejection
      }

      // --- 🟢 APPROVAL LOGIC (Creates Sale & Deducts Stock) ---

      // 1. Verify Stock for all items before approving
      const productRefs = orderData.items.map((item: any) => db.collection("products").doc(item.productId));
      const productDocs = await transaction.getAll(...productRefs);

      for (let i = 0; i < productDocs.length; i++) {
        const pDoc = productDocs[i];
        const requestedItem = orderData.items[i];
        
        // Add "as any" to force TypeScript to accept it
        const pData = pDoc.data() as any;
        const currentQty = pData?.quantity || 0;

        if (!pDoc.exists) throw new Error(`Product ${requestedItem.productName} no longer exists.`);
        if (currentQty < requestedItem.quantity) {
          throw new Error(`Insufficient stock for ${requestedItem.productName}. Only ${currentQty} left.`);
        }
      }

      // 2. Deduct Inventory
      const stockLocationId = orderData.locationId || orderData.branchId || storeId;
      for (const item of orderData.items) {
        const pRef = db.collection("products").doc(item.productId);
        transaction.update(pRef, { 
          quantity: FieldValue.increment(-item.quantity),
          salesCount: FieldValue.increment(item.quantity) // Keep top-selling reports accurate
        });

        // Keep the location-level stock in sync with the global quantity field
        const stockRef = db.collection("stock_levels").doc(`${storeId}_${stockLocationId}_${item.productId}`);
        transaction.set(stockRef, {
          storeId, locationId: stockLocationId, productId: item.productId,
          productName: item.productName,
          quantity: FieldValue.increment(-item.quantity),
          updatedAt: Timestamp.now()
        }, { merge: true });
      }

      // 3. Create POS Sale Document
      const saleRef = db.collection("sales").doc();
      const invoiceString = `INV-WEB-${Date.now().toString().slice(-6)}`;
      
      const saleData = {
        id: saleRef.id,
        storeId: storeId,
        // Use the order's location/branch if provided, fallback to storeId
        branchId: orderData.locationId || orderData.branchId || storeId,
        invoiceId: invoiceString,
        customerId: "web_order", 
        customerName: `${orderData.customerName} (Online)`,
        customerPhone: orderData.customerPhone,
        items: orderData.items, // Has productId, productName, quantity, pricePerUnit, subtotal
        totalAmount: orderData.totalAmount,
        // CRITICAL FIX: Standardize on 'totalPaid' for V2 architecture
        totalPaid: orderData.totalAmount,
        amountPaid: orderData.totalAmount, // Kept as fallback for legacy UI components
        debtAmount: 0,
        paymentMethod: orderData.paymentMethod,
        paymentStatus: 'paid',
        status: 'completed',
        invoiceCurrency: orderData.currency,
        // Required for sales/[saleId]/route.ts DELETE (void) to correctly
        // reverse this sale's revenue — without it, voiding refunds nothing.
        paymentLines: [{ amount: orderData.totalAmount, currency: orderData.currency, method: orderData.paymentMethod }],
        notes: `Approved Web Order: ${orderData.orderId}`,
        createdAt: Timestamp.now(),
        createdBy: uid,
        productIds: orderData.items.map((i: any) => i.productId) // Crucial for your /api/products/[id] reporting
      };

      transaction.set(saleRef, saleData);

      // --- CRITICAL FIX: Log Income for Cash Flow Reconciliation ---
      if (orderData.totalAmount > 0) {
        const incomeRef = db.collection("incomes").doc();
        transaction.set(incomeRef, {
          storeId, branchId: orderData.locationId || orderData.branchId || storeId,
          uid, userName, amount: orderData.totalAmount, currency: orderData.currency,
          category: "Sales Revenue", paymentMethod: orderData.paymentMethod || "OTHER",
          description: `Payment for Web Order ${orderData.orderId}`,
          relatedSaleId: saleRef.id, createdAt: Timestamp.now()
        });
      }

      // 4. Update Store Stats (Dashboard KPIs)
      const dateObj = new Date();
      const statsDate = dayjs(dateObj).format("YYYY-MM");
      const statsRef = db.collection("store_stats").doc(`${storeId}_${orderData.currency}_${statsDate}`);

      transaction.set(statsRef, {
        totalSales: FieldValue.increment(orderData.totalAmount),
        totalRevenue: FieldValue.increment(orderData.totalAmount),
        [`salesByMethod.${orderData.paymentMethod}`]: FieldValue.increment(orderData.totalAmount)
      }, { merge: true });

      // 5. Update Order Document Status
      transaction.update(orderRef, { 
        status: 'approved', 
        isPaid: true,
        linkedSaleId: saleRef.id,
        updatedAt: Timestamp.now(),
        processedBy: userName
      });
    });

    return NextResponse.json({ success: true, message: `Order successfully ${action}ed.` }, { status: 200 });

  } catch (error: any) {
    console.error("[Merchant Orders API PUT] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}