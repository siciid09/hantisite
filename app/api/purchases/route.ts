// File: app/api/purchases/route.ts
//
// =============================================================================
// 🛒 PURCHASES API ROUTE (Production Ready - with Charts)
// =============================================================================
 // <-- ADD THIS
import { NextResponse, NextRequest } from "next/server";
import { 
  DocumentData, 
  Timestamp, 
  FieldValue, 
  AggregateField, 
  Query, 
  Transaction 
} from "firebase-admin/firestore";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import dayjs from "dayjs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// -----------------------------------------------------------------------------
// 📝 TYPE DEFINITIONS
// -----------------------------------------------------------------------------

interface UserAuth {
  uid: string;
  storeId: string;
  userName: string;
}

// -----------------------------------------------------------------------------
// 🧹 HELPER: CACHE INVALIDATION
// -----------------------------------------------------------------------------
async function clearReportsCache(storeId: string) {
  try {
    const db = firestoreAdmin;
    const batch = db.batch();
    batch.delete(db.collection("finance_cache").doc(storeId));
    batch.delete(db.collection("reports_cache").doc(storeId));
    batch.delete(db.collection("dashboard_cache").doc(storeId));
    await batch.commit();
  } catch (error) {
    console.warn(`[Cache] Failed to clear cache for ${storeId}`, error);
  }
}

// -----------------------------------------------------------------------------
// 🧩 UTILITY FUNCTIONS
// -----------------------------------------------------------------------------

function getNumericField(data: DocumentData | undefined, field: string): number {
  const value = data?.[field];
  return typeof value === "number" && !isNaN(value) ? value : 0.0;
}

const escapeCSV = (val: any): string => {
  if (val == null) return '""';
  const str = String(val);
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
};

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

async function performStockAdjustment(
  transaction: Transaction,
  storeId: string,
  productId: string,
  warehouseId: string,
  warehouseName: string,
  changeInQuantity: number,
  reason: string,
  userId: string,
  userName: string,
  productData: DocumentData,
  stockData: DocumentData | undefined
) {
  const db = firestoreAdmin;
  const productRef = db.collection("products").doc(productId);
  const stockRef = db.collection("stock_levels").doc(`${productId}_${warehouseId}`);
  const newAdjRef = db.collection("inventory_adjustments").doc();

  const currentStock = getNumericField(stockData, "quantity");
  const currentTotalStock = getNumericField(productData, "quantity");
  
  const newStock = currentStock + changeInQuantity;
  const newTotalStock = currentTotalStock + changeInQuantity; 

  transaction.set(stockRef, { 
      productId, storeId, quantity: newStock, 
      warehouseName, warehouseId, updatedAt: Timestamp.now()
    }, { merge: true }
  );

  transaction.update(productRef, {
    quantity: newTotalStock, 
    updatedAt: Timestamp.now(),
  });

  transaction.set(newAdjRef, {
    timestamp: Timestamp.now(),
    reason, change: changeInQuantity, oldQuantity: currentStock, newQuantity: newStock, 
    warehouseId, warehouseName, userId, userName, storeId, productId,
  });
}

// -----------------------------------------------------------------------------
// 🚀 GET HANDLER (Charts, List, KPIs, Downloads)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
 const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");
    const branchId = searchParams.get("branchId"); // <-- NEW: Catch branchId
    const { uid, storeId } = await checkAuth(request);

    // --- 1. DOWNLOAD LOGIC ---
    if (action === "download") {
      const format = searchParams.get("format");
      const startDate = searchParams.get("startDate") || "N/A";
      const endDate = searchParams.get("endDate") || "N/A";
      const supplierId = searchParams.get("supplierId");
      
      let query = firestoreAdmin.collection("purchases").where("storeId", "==", storeId);
      if (branchId && branchId !== "all") query = query.where("branchId", "==", branchId); // <-- FIX: Use branchId if (startDate !== "N/A") query = query.where("purchaseDate", ">=", Timestamp.fromDate(dayjs(startDate).startOf('day').toDate()));
      if (endDate !== "N/A") query = query.where("purchaseDate", "<=", Timestamp.fromDate(dayjs(endDate).endOf('day').toDate()));
      if (supplierId) query = query.where("supplierId", "==", supplierId);
      
      query = query.orderBy("purchaseDate", "desc");
      const snapshot = await query.get();
      const filename = `purchases_${supplierId || 'all'}_${dayjs().format('YYYYMMDD')}`;
      
      if (format === 'pdf') {
        const doc = new jsPDF();
        doc.setFontSize(18); doc.text("Purchase Report", 14, 22);
        doc.setFontSize(11); doc.text(`Date Range: ${startDate} to ${endDate}`, 14, 30);
        const tableHead = ["Date", "Supplier", "Currency", "Total", "Paid", "Remaining", "Status"];
        const tableBody = snapshot.docs.map(doc => {
          const po = doc.data();
          return [
            dayjs(po.purchaseDate.toDate()).format("YYYY-MM-DD"),
            po.supplierName || 'N/A', po.currency || 'N/A',
            po.totalAmount ?? 0, po.paidAmount ?? 0, po.remainingAmount ?? 0, po.status || 'N/A'
          ];
        });
        autoTable(doc, { head: [tableHead], body: tableBody, startY: 38, headStyles: { fillColor: [11, 101, 221] } });
        return new NextResponse(doc.output('arraybuffer'), {
          headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${filename}.pdf"` },
        });
      }
      if (format === 'csv') {
        const headers = ["ID", "Date", "Supplier", "Currency", "Total", "Paid", "Remaining", "Status", "DueDate", "Notes"];
        let csv = headers.join(',') + '\n';
        snapshot.forEach(doc => {
          const po = doc.data();
          const row = [
            doc.id, dayjs(po.purchaseDate.toDate()).format("YYYY-MM-DD"),
            po.supplierName, po.currency, po.totalAmount, po.paidAmount, po.remainingAmount, po.status,
            po.dueDate ? dayjs(po.dueDate.toDate()).format("YYYY-MM-DD") : "N/A", po.notes
          ].map(escapeCSV).join(',');
          csv += row + '\n';
        });
        return new NextResponse(csv, {
          headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${filename}.csv"` },
        });
      }
    }

    // --- 2. FORM DATA LOGIC ---
    const tab = searchParams.get("tab");
    if (tab === "form_data") {
      const [pSnap, sSnap, wSnap, cSnap] = await Promise.all([
        firestoreAdmin.collection("products").where("storeId", "==", storeId).select("name", "costPrices").get(),
        firestoreAdmin.collection("suppliers").where("storeId", "==", storeId).select("name").get(),
        firestoreAdmin.collection("warehouses").where("storeId", "==", storeId).select("name").get(),
        firestoreAdmin.collection("categories").where("storeId", "==", storeId).select("name").get()
      ]);
      return NextResponse.json({
        products: pSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name, costPrices: doc.data().costPrices || {} })),
        suppliers: sSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name })),
        warehouses: wSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name })),
        categories: cSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name })),
      });
    }

    // --- 3. MAIN QUERY BUILDER (List & KPIs) ---
   // --- 3. MAIN QUERY BUILDER (List & KPIs) ---
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const currency = searchParams.get("currency");
    const status = searchParams.get("status");
    const supplier = searchParams.get("supplier");
    const supplierId = searchParams.get("supplierId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 10;
let baseQuery: Query = firestoreAdmin.collection("purchases").where("storeId", "==", storeId);

    // <-- FIX: Filter the main list and KPI aggregations by branchId
    if (branchId && branchId !== "all") baseQuery = baseQuery.where("branchId", "==", branchId);
    if (startDate) baseQuery = baseQuery.where("purchaseDate", ">=", Timestamp.fromDate(dayjs(startDate).startOf('day').toDate()));
    if (endDate) baseQuery = baseQuery.where("purchaseDate", "<=", Timestamp.fromDate(dayjs(endDate).endOf('day').toDate()));
    if (currency) baseQuery = baseQuery.where("currency", "==", currency);
    if (supplier) baseQuery = baseQuery.where("supplierId", "==", supplier);
    if (supplierId) baseQuery = baseQuery.where("supplierId", "==", supplierId);

    if (status === "pending") {
      baseQuery = baseQuery.where("status", "in", ["pending", "partially_paid"]);
    } else if (status) {
      baseQuery = baseQuery.where("status", "==", status);
    }

    // Execute List & KPI Queries in Parallel
    const paginatedQuery = baseQuery.orderBy("purchaseDate", "desc").limit(limit).offset((page - 1) * limit);
    const aggregateQuery = baseQuery.aggregate({
       totalAmount: AggregateField.sum('totalAmount'),
       totalDue: AggregateField.sum('remainingAmount'),
       totalPaid: AggregateField.sum('paidAmount'),
       count: AggregateField.count()
    });

    const [listSnap, aggSnap] = await Promise.all([
        paginatedQuery.get(),
        aggregateQuery.get()
    ]);

    const aggData = aggSnap.data();
    
    // --- 4. CHART DATA GENERATION (NEW: Fixes "No Data" issue) ---
    // We fetch a larger set of recent data to calculate the charts.
    // Limiting to 500 to prevent read-cost explosion on large accounts.
    const chartQuery = baseQuery
      .orderBy("purchaseDate", "desc")
      .limit(500)
      .select("purchaseDate", "totalAmount", "supplierName"); // Only fetch needed fields

    const chartSnap = await chartQuery.get();
    
    const trendMap = new Map<string, number>();
    const supplierMap = new Map<string, number>();

    chartSnap.forEach(doc => {
      const data = doc.data();
      const date = dayjs(data.purchaseDate.toDate()).format("YYYY-MM-DD");
      const amount = data.totalAmount || 0;
      const supplierName = data.supplierName || "Unknown";

      // Aggregate for Trend
      trendMap.set(date, (trendMap.get(date) || 0) + amount);
      // Aggregate for Suppliers
      supplierMap.set(supplierName, (supplierMap.get(supplierName) || 0) + amount);
    });

    // Format for Recharts (Sort by Date)
    const monthlyTrend = Array.from(trendMap.entries())
      .map(([date, purchases]) => ({ date, purchases }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Format for Top Suppliers (Sort by Total Descending)
    const topSuppliers = Array.from(supplierMap.entries())
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    // --- 5. FINAL RESPONSE ---
    const purchases = listSnap.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(),
        purchaseDate: (doc.data().purchaseDate as Timestamp).toDate().toISOString(),
        dueDate: doc.data().dueDate ? (doc.data().dueDate as Timestamp).toDate().toISOString() : null,
    }));

    const kpis = { 
        totalPurchases: aggData.totalAmount || 0,
        totalPending: aggData.totalDue || 0,
        totalPaid: aggData.totalPaid || 0,
        avgPurchase: aggData.count ? (aggData.totalAmount || 0) / aggData.count : 0
    };

    return NextResponse.json({ 
        kpis,
        purchases, 
        charts: { 
          topSuppliers, // Now populated
          monthlyTrend  // Now populated
        }, 
        pagination: {
            currentPage: page,
            totalResults: aggData.count || 0,
            totalPages: Math.ceil((aggData.count || 0) / limit)
        }
    });

 } catch (error: any) {
    if (error.message?.includes("requires an index") || error.code === 9) {
        const urlMatch = error.message.match(/(https:\/\/console\.firebase\.google\.com[^\s]+)/);
        const url = urlMatch ? urlMatch[0] : "";
        return NextResponse.json({ error: `Missing Index. Firebase needs you to build an index for this query. ${url}` }, { status: 500 });
    }
   console.error("[Purchases GET] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} // <--- FIX: THIS MISSING BRACKET CLOSES THE 'GET' FUNCTION!

// -----------------------------------------------------------------------------
// 🚀 POST HANDLER
// -----------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { uid, storeId, userName } = await checkAuth(request);
    const body = await request.json();
    const { supplier, warehouse, items, currency, totalAmount, paidAmount, purchaseDate, dueDate, notes, paymentMethod } = body;

    if (!supplier || !warehouse || !items || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    const remaining = totalAmount - paidAmount;
    let status = "pending";
    if (remaining <= 0) status = "paid";
    else if (paidAmount > 0) status = "partially_paid";

    const docRef = firestoreAdmin.collection("purchases").doc(); 
    
    await firestoreAdmin.runTransaction(async (transaction) => {
      const productRefs = items.map((item: any) => firestoreAdmin.collection("products").doc(item.productId));
      const productDocs = await transaction.getAll(...productRefs);
      
      const stockRefs = items.map((item: any) => firestoreAdmin.collection("stock_levels").doc(`${item.productId}_${warehouse.id}`));
      const stockDocs = await transaction.getAll(...stockRefs);
      
      const productDataMap = new Map(productDocs.map((doc, i) => [items[i].productId, doc]));
      const stockDataMap = new Map(stockDocs.map((doc, i) => [items[i].productId, doc]));

      transaction.set(docRef, {
        storeId, supplierId: supplier.id, supplierName: supplier.name, warehouseId: warehouse.id, warehouseName: warehouse.name,
        branchId: warehouse.id, // <-- NEW: Unifies naming convention across the app
        items, currency, totalAmount, paidAmount, remainingAmount: remaining, status,
        paymentMethod: paymentMethod || "CASH", 
        purchaseDate: Timestamp.fromDate(dayjs(purchaseDate).toDate()),
        dueDate: dueDate ? Timestamp.fromDate(dayjs(dueDate).toDate()) : null,
        notes: notes || null, createdAt: Timestamp.now(), updatedAt: Timestamp.now(),
      });
      
      if (paidAmount > 0) {
        const expenseRef = firestoreAdmin.collection("expenses").doc();
        transaction.set(expenseRef, {
          amount: Number(paidAmount),
          currency,
          category: "Inventory Purchase",
          description: `Purchase Payment to ${supplier.name} (PO: ${docRef.id.substring(0, 6)})`,
          paymentMethod: paymentMethod || "CASH",
          createdAt: Timestamp.fromDate(dayjs(purchaseDate).toDate()),
          storeId,
          userId: uid,
          userName,
          relatedPurchaseId: docRef.id
        });
      }

      if (status === "paid" || status === "partially_paid") {
        for (const item of items) {
          const productDoc = productDataMap.get(item.productId);
          const stockDoc = stockDataMap.get(item.productId);
          if (!productDoc || !productDoc.exists) throw new Error(`Product ${item.productName} not found`);

          await performStockAdjustment(transaction, storeId, item.productId, warehouse.id, warehouse.name, Number(item.quantity),
            `PO Received: ${docRef.id.substring(0,6)}`, uid, userName, productDoc.data()!, stockDoc?.data() as DocumentData | undefined
          );
        }
      }

      const supplierRef = firestoreAdmin.collection("suppliers").doc(supplier.id);
      transaction.update(supplierRef, {
        totalOwed: FieldValue.increment(remaining),
        totalSpent: FieldValue.increment(paidAmount),
        updatedAt: Timestamp.now()
      });
    });

    await clearReportsCache(storeId);
    return NextResponse.json({ id: docRef.id, status }, { status: 201 });

  } catch (error: any) {
    return NextResponse.json({ error: `Failed to create item. ${error.message}` }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// 🚀 PUT HANDLER
// -----------------------------------------------------------------------------
export async function PUT(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { uid, storeId, userName } = await checkAuth(request);
    const body = await request.json();
    const { purchaseId, paymentAmount, paymentMethod } = body;
    
    if (!purchaseId || paymentAmount === undefined) return NextResponse.json({ error: "Purchase ID and payment amount are required" }, { status: 400 });
    
    const paymentNum = Number(paymentAmount);
    if (isNaN(paymentNum) || paymentNum <= 0) return NextResponse.json({ error: "Invalid payment amount." }, { status: 400 });

    const purchaseRef = firestoreAdmin.collection("purchases").doc(purchaseId);
    
    await firestoreAdmin.runTransaction(async (transaction) => {
      const purchaseDoc = await transaction.get(purchaseRef);
      if (!purchaseDoc.exists || purchaseDoc.data()?.storeId !== storeId) throw new Error("Purchase order not found");
      
      const po = purchaseDoc.data()!;
      if (paymentNum > getNumericField(po, "remainingAmount") + 0.01) throw new Error("Payment exceeds remaining amount.");
      
      const wasPending = po.status === 'pending';
      const newPaidAmount = getNumericField(po, "paidAmount") + paymentNum;

      let productDocs: any[] = [];
      let stockDocs: any[] = [];

      if (wasPending && newPaidAmount > 0) {
        const productRefs = po.items.map((item: any) => firestoreAdmin.collection("products").doc(item.productId));
        productDocs = await transaction.getAll(...productRefs);
        const stockRefs = po.items.map((item: any) => firestoreAdmin.collection("stock_levels").doc(`${item.productId}_${po.warehouseId}`));
        stockDocs = await transaction.getAll(...stockRefs);
      }
      
      const newRemainingAmount = getNumericField(po, "totalAmount") - newPaidAmount;
      let newStatus = po.status;
      if (po.status !== 'paid') {
        newStatus = newRemainingAmount <= 0.01 ? "paid" : "partially_paid";
      }

      if (paymentNum > 0) {
        const expenseRef = firestoreAdmin.collection("expenses").doc();
        transaction.set(expenseRef, {
          amount: paymentNum,
          currency: po.currency,
          category: "Debt Payment (Supplier)",
          description: `Payment for Purchase Order: ${purchaseId.substring(0, 6)} (Supplier: ${po.supplierName})`,
          paymentMethod: paymentMethod || po.paymentMethod || "CASH",
          createdAt: Timestamp.now(),
          storeId,
          userId: uid,
          userName,
          relatedPurchaseId: purchaseId
        });
      }

      transaction.update(purchaseRef, { 
        paidAmount: newPaidAmount, 
        remainingAmount: newRemainingAmount, 
        status: newStatus, 
        paymentMethod: paymentMethod || po.paymentMethod || "CASH", 
        updatedAt: Timestamp.now() 
      });
      
      if (wasPending && newPaidAmount > 0) {
        for (const [index, item] of po.items.entries()) {
          const productDoc = productDocs[index];
          const stockDoc = stockDocs[index];
          if (!productDoc || !productDoc.exists) throw new Error(`Product ${item.productName} not found`);

          await performStockAdjustment(transaction, storeId, item.productId, po.warehouseId, po.warehouseName, Number(item.quantity),
            `PO Received: ${purchaseId.substring(0,6)}`, uid, userName, productDoc.data()!, stockDoc?.data() as DocumentData | undefined
          );
        }
      }

      const supplierRef = firestoreAdmin.collection("suppliers").doc(po.supplierId);
      transaction.update(supplierRef, { totalOwed: FieldValue.increment(-paymentNum), totalSpent: FieldValue.increment(paymentNum), updatedAt: Timestamp.now() });
    });

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true, status: "updated" }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: `Failed to update item. ${error.message}` }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// 🚀 DELETE HANDLER
// -----------------------------------------------------------------------------
export async function DELETE(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });

  try {
    const { uid, storeId, userName } = await checkAuth(request);
    const { searchParams } = new URL(request.url);
    const purchaseId = searchParams.get("id");

    if (!purchaseId) return NextResponse.json({ error: "Purchase ID is required" }, { status: 400 });

    const purchaseRef = firestoreAdmin.collection("purchases").doc(purchaseId);

    await firestoreAdmin.runTransaction(async (transaction) => {
      const purchaseDoc = await transaction.get(purchaseRef);
      if (!purchaseDoc.exists || purchaseDoc.data()?.storeId !== storeId) throw new Error("Purchase order not found or unauthorized");
      
      const po = purchaseDoc.data()!;
      const stockWasAdded = po.status === 'paid' || po.status === 'partially_paid';

      if (stockWasAdded) {
        const productRefs = po.items.map((item: any) => firestoreAdmin.collection("products").doc(item.productId));
        const productDocs = await transaction.getAll(...productRefs);
        const stockRefs = po.items.map((item: any) => firestoreAdmin.collection("stock_levels").doc(`${item.productId}_${po.warehouseId}`));
        const stockDocs = await transaction.getAll(...stockRefs);

        for (const [index, item] of po.items.entries()) {
          const productDoc = productDocs[index];
          const stockDoc = stockDocs[index];
          if (productDoc.exists) {
             await performStockAdjustment(transaction, storeId, item.productId, po.warehouseId, po.warehouseName, -Number(item.quantity),
              `PO DELETED: ${purchaseId.substring(0,6)}`, uid, userName, productDoc.data()!, stockDoc?.data() as DocumentData | undefined
            );
          }
        }
      }
      
      const supplierRef = firestoreAdmin.collection("suppliers").doc(po.supplierId);
      transaction.update(supplierRef, {
        totalOwed: FieldValue.increment(-Number(po.remainingAmount)),
        totalSpent: FieldValue.increment(-Number(po.paidAmount)),
        updatedAt: Timestamp.now()
      });

      transaction.delete(purchaseRef);
    });

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true, message: `Purchase ${purchaseId} deleted.` }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: `Failed to delete item. ${error.message}` }, { status: 500 });
  }
}