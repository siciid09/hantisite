import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue, Timestamp, Query } from "firebase-admin/firestore";
import dayjs from "dayjs";

// --- HELPERS ---

async function clearReportsCache(storeId: string) {
  try {
    const db = firestoreAdmin;
    const batch = db.batch();
    // Clear all related caches to ensure fresh data
    batch.delete(db.collection("dashboard_cache").doc(storeId));
    batch.delete(db.collection("reports_cache").doc(storeId));
    batch.delete(db.collection("finance_cache").doc(storeId));
    await batch.commit();
  } catch (error) {
    console.warn(`[Cache] Failed to clear cache`, error);
  }
}

async function checkAuth(request: NextRequest, allowedRoles: ('admin' | 'manager' | 'user')[]) {
  if (!authAdmin || !firestoreAdmin) throw new Error("Server Error: Admin SDK not initialized");

  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split("Bearer ")[1];
  if (!token) throw new Error("Unauthorized");
  
  const decodedToken = await authAdmin.verifyIdToken(token);
  const userDoc = await firestoreAdmin.collection("users").doc(decodedToken.uid).get();

  if (!userDoc.exists) throw new Error("Unauthorized");
  const userData = userDoc.data();
  return { uid: decodedToken.uid, storeId: userData?.storeId, userName: userData?.name || "System" };
}

// Helper: Fix String vs Number bug
function getNumericField(data: any, field: string): number {
  return Number(data?.[field]) || 0.0;
}

// Helper: Charts Data (FIXED FOR MOBILE & WEB)
function getSalesTrend(docs: any[], startDate: Date, endDate: Date) {
  const map = new Map<string, number>();
  let current = dayjs(startDate);
  const end = dayjs(endDate);
  
  // Fill all dates with 0 first to prevent chart gaps
  while (current.isBefore(end) || current.isSame(end, 'day')) {
    map.set(current.format("YYYY-MM-DD"), 0);
    current = current.add(1, 'day');
  }
  
  // Fill with Real Data
  docs.forEach(data => {
    // Ignore refunded/voided sales in the chart
    if (data.paymentStatus === 'refunded' || data.paymentStatus === 'voided') return;

    let dateObj;
    if (data.createdAt && typeof data.createdAt.toDate === 'function') {
      dateObj = data.createdAt.toDate();
    } else {
      dateObj = new Date(data.createdAt);
    }

    const key = dayjs(dateObj).format("YYYY-MM-DD");
    if (map.has(key)) {
      map.set(key, (map.get(key) || 0) + getNumericField(data, "totalAmount"));
    }
  });
  
  // 📊 CRITICAL FIX: Return keys for BOTH Web ('sales') and Mobile ('income')
  return Array.from(map.entries()).map(([date, value]) => ({ 
    date, 
    sales: value,   // <--- Web Dashboard reads this
    income: value,  // <--- Mobile App reads this (Fixes the crash/empty chart)
    amount: value   // <--- Backup key
  }));
}

function getPaymentBreakdown(docs: any[]) {
  const map = new Map<string, number>();
  docs.forEach(data => {
    if (data.paymentStatus === 'refunded' || data.paymentStatus === 'voided') return;

    const lines = data.paymentLines || [];
    lines.forEach((line: any) => {
      const method = (line.method || "Other").toUpperCase().replace(/_/g, " ");
      const amount = Number(line.amount || line.valueInInvoiceCurrency) || 0;
      map.set(method, (map.get(method) || 0) + amount);
    });
  });
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
}

// =============================================================================
// 🛒 POST - Create New Sale (SECURED & FLEXIBLE)
// =============================================================================
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Server Error" }, { status: 500 });
  const db = firestoreAdmin;
  
  try {
    const { storeId, uid, userName } = await checkAuth(request, ['admin', 'manager', 'user']);
    const body = await request.json();
    const { branchId, customer, invoiceCurrency, items: rawItems, paymentLines, saleDate, salesperson, notes } = body;
    
    if (!invoiceCurrency || !rawItems || rawItems.length === 0 || !customer) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }
    
    const createdAt = saleDate ? Timestamp.fromDate(dayjs(saleDate).toDate()) : Timestamp.now();
    let newCustomerId = customer.id;
    let isNewCustomer = false;

    const newSale = await db.runTransaction(async (transaction) => {
      let totalAmount = 0;
      const processedItems = [];
      const productUpdates = [];
      
      // 1. Customer Handling (Check duplicates)
      if (newCustomerId.startsWith("new_") && customer.phone) {
         const existingQuery = db.collection("customers").where("storeId", "==", storeId).where("phone", "==", customer.phone).limit(1);
         const existingSnap = await transaction.get(existingQuery);
         if (!existingSnap.empty) newCustomerId = existingSnap.docs[0].id;
         else isNewCustomer = true;
      } else if (newCustomerId.startsWith("new_")) isNewCustomer = true;

      // 2. Prepare Products & Secure Calculations
      const productRefs = rawItems.map((item: any) => ({ ref: db.collection("products").doc(item.productId), item }));
      const productDocs = await Promise.all(productRefs.map((p: any) => transaction.get(p.ref)));

      for (let i = 0; i < productDocs.length; i++) {
        const pDoc = productDocs[i];
        const { ref, item } = productRefs[i];
        const pData = pDoc.exists ? pDoc.data() : null;
        
        // 🔒 SECURITY: Prevent selling items that don't exist in stock (The "-1" Bug Fix)
        if (pData && (pData.quantity || 0) < item.quantity) {
            throw new Error(`Insufficient stock for ${pData.name}. Only ${pData.quantity} left.`);
        }

        // 💰 PRICING LOGIC (Flexible for Management, Safe against Accidents)
        // Step A: Default to the price sent by the Manager/Staff (Allow custom prices like 500 -> 600)
        let price = Number(item.pricePerUnit);

        // Step B: Safety Net - If they accidentally sent 0 or negative, Force DB Price
        if (!price || price <= 0) {
             price = Number(pData?.salePrices?.[invoiceCurrency]) || 0;
        }
        
        // Calculate Subtotal
        const subtotal = (price * item.quantity) * (1 - (item.discount || 0) / 100);
        totalAmount += subtotal;
        
        processedItems.push({ ...item, pricePerUnit: price, subtotal });
        
        // Prepare Inventory Deduction
       // Prepare Inventory Deduction
        if (pDoc.exists) productUpdates.push({ ref, change: -item.quantity, productId: item.productId });
      }

      // 3. Payment & Debt Logic
      const totalPaid = paymentLines.reduce((sum: number, p: any) => sum + (Number(p.amount) || 0), 0);
      const debtAmount = Math.max(0, totalAmount - totalPaid);
      const paymentStatus = debtAmount <= 0.05 ? 'paid' : (totalPaid > 0 ? 'partial' : 'unpaid');

      // 4. Update/Create Customer
      let customerRef = isNewCustomer ? db.collection("customers").doc() : db.collection("customers").doc(newCustomerId);
      if (isNewCustomer || newCustomerId === 'walkin') {
          if (newCustomerId !== 'walkin') newCustomerId = customerRef.id;
          transaction.set(customerRef, { storeId, name: customer.name, phone: customer.phone||null, createdAt: FieldValue.serverTimestamp(), totalSpent: {}, totalOwed: {} }, { merge: true });
      }
      transaction.update(customerRef, { [`totalSpent.${invoiceCurrency}`]: FieldValue.increment(totalAmount) });
      if (debtAmount > 0) transaction.update(customerRef, { [`totalOwed.${invoiceCurrency}`]: FieldValue.increment(debtAmount) });

      // 5. Create Sale Doc
      // 5. Create Sale Doc
      const newSaleRef = db.collection("sales").doc();
      const newSaleData = {
        id: newSaleRef.id, storeId, branchId: branchId || 'main', uid, salesperson: salesperson || userName,
        customerId: newCustomerId, customerName: customer.name, items: processedItems,
        productIds: processedItems.map(i => i.productId), invoiceCurrency, totalAmount,
        paymentLines, totalPaid, debtAmount, paymentStatus, notes: notes || null,
        createdAt, invoiceId: `INV-${Date.now().toString().slice(-6)}`
      };
      transaction.set(newSaleRef, newSaleData);

      // 6. Execute Inventory Updates (Deduct Stock)
     // 6. Execute Inventory Updates (Deduct Stock)
      for (const up of productUpdates) {
        transaction.update(up.ref, { quantity: FieldValue.increment(up.change) });
        // Deduct from branch-specific warehouse
        if (branchId && branchId !== "all") {
          const stockRef = db.collection("stock_levels").doc(`${up.productId}_${branchId}`);
          transaction.set(stockRef, { quantity: FieldValue.increment(up.change) }, { merge: true });
        }
      }
      // 7. Create Debt Record if needed
      if (debtAmount > 0) {
        transaction.set(db.collection("debits").doc(), { storeId, customerId: newCustomerId, clientName: customer.name, relatedSaleId: newSaleRef.id, totalAmount: debtAmount, amountDue: debtAmount, totalPaid: 0, currency: invoiceCurrency, status: 'unpaid', createdAt });
      }

      return newSaleData;
    });

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true, sale: newSale }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// 📊 GET - Fetch Sales List, Search & Dashboard
// =============================================================================
export async function GET(request: NextRequest) {
  try {
    const { storeId } = await checkAuth(request, ['admin', 'manager', 'user']);
   const { searchParams } = new URL(request.url);
    const view = searchParams.get("view");
    const currency = searchParams.get("currency") || "USD";
    const branchId = searchParams.get("branchId");
    // --- Search ---
    const searchQuery = searchParams.get("searchQuery");
    if (view === "search_products" || view === "search_customers") {
       const collection = view === "search_products" ? "products" : "customers";
       if (!searchQuery) return NextResponse.json({ [collection]: [] });
       const snap = await firestoreAdmin.collection(collection).where("storeId", "==", storeId).orderBy("name").startAt(searchQuery).endAt(searchQuery + "\uf8ff").limit(10).get();
       return NextResponse.json({ [collection]: snap.docs.map(d => ({id:d.id, ...d.data()})) });
    }

    // Default Dates
    const startDate = dayjs(searchParams.get("startDate") || dayjs().startOf("month")).startOf("day").toDate();
    const endDate = dayjs(searchParams.get("endDate") || dayjs().endOf("month")).endOf("day").toDate();

    // --- Dashboard View ---
    if (view === "dashboard") {
      let dashQuery: Query = firestoreAdmin.collection("sales")
        .where("storeId", "==", storeId)
        .where("invoiceCurrency", "==", currency)
        .where("createdAt", ">=", startDate)
        .where("createdAt", "<=", endDate);
        
      if (branchId && branchId !== "all") {
        dashQuery = dashQuery.where("branchId", "==", branchId);
      }
      
      const salesSnap = await dashQuery.orderBy("createdAt", "desc").get();

      // Cast to any to fix TS build errors
      const salesDocs = salesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      
      let totalRevenue = 0;
      let totalDebts = 0;
      let validTransactions = 0;

      // Manual Calculation Loop (Fixes String/Number bugs)
      salesDocs.forEach(data => {
        if (data.paymentStatus === 'refunded' || data.paymentStatus === 'voided') return;
        totalRevenue += getNumericField(data, "totalAmount");
        totalDebts += getNumericField(data, "debtAmount");
        validTransactions++;
      });

      const averageSale = validTransactions > 0 ? totalRevenue / validTransactions : 0;
      const paidPercentage = totalRevenue > 0 ? ((totalRevenue - totalDebts) / totalRevenue) * 100 : 0;

      // Extract Top 10 for the "Recent Sales" table
      const recentSales = salesDocs.slice(0, 10).map((doc) => ({
        ...doc,
        createdAt: doc.createdAt && typeof doc.createdAt.toDate === 'function' 
          ? doc.createdAt.toDate().toISOString() 
          : new Date(doc.createdAt).toISOString()
      }));

      return NextResponse.json({
        kpis: {
          totalSales: totalRevenue,
          totalRevenue,
          totalTransactions: validTransactions,
          transactions: validTransactions,
          avgSale: averageSale,
          averageSale,
          totalDebts,
          paidPercent: paidPercentage,
          paidPercentage
        },
        charts: {
          // Generates daily trend with 'sales' AND 'income' keys
          salesTrend: getSalesTrend(salesDocs, startDate, endDate),
          paymentBreakdown: getPaymentBreakdown(salesDocs)
        },
        salesList: recentSales
      });
    }

    // --- List View ---
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 20;
    const status = searchParams.get("status");

   let baseQuery: Query = firestoreAdmin.collection("sales")
      .where("storeId", "==", storeId)
      .where("invoiceCurrency", "==", currency)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate);

    if (branchId && branchId !== "all") {
      baseQuery = baseQuery.where("branchId", "==", branchId);
    }

    if (status && status !== 'all') baseQuery = baseQuery.where("paymentStatus", "==", status);
    else baseQuery = baseQuery.where("paymentStatus", "not-in", ["voided", "refunded"]);

    const [listSnapshot, countSnapshot] = await Promise.all([
      baseQuery.orderBy("createdAt", "desc").limit(limit).offset((page - 1) * limit).get(),
      baseQuery.count().get()
    ]);

    const salesList = listSnapshot.docs.map(doc => ({
      id: doc.id, ...doc.data(),
      createdAt: (doc.data().createdAt as Timestamp).toDate().toISOString()
    }));

    return NextResponse.json({
      salesList,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(countSnapshot.data().count / limit),
        totalResults: countSnapshot.data().count
      }
    });

 } catch (error: any) {
    console.error("[Sales API GET] Error:", error);
    // Let the raw error message (with the URL) pass through to the frontend UI
    return NextResponse.json({ error: error.message || "Failed to fetch data." }, { status: 500 });
  }
}

// =============================================================================
// ↩️ PUT - Handle Returns / Refunds
// =============================================================================
export async function PUT(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Server Error" }, { status: 500 });
  const db = firestoreAdmin;

  try {
    const { storeId } = await checkAuth(request, ['admin', 'manager']);
    const body = await request.json();
    const { saleId, action } = body; 

    if (!saleId || action !== 'refund') {
      return NextResponse.json({ error: "Invalid Action" }, { status: 400 });
    }

    await db.runTransaction(async (transaction) => {
      const saleRef = db.collection("sales").doc(saleId);
      const saleDoc = await transaction.get(saleRef);
      if (!saleDoc.exists) throw new Error("Sale not found");
      const saleData = saleDoc.data()!;

      if (saleData.storeId !== storeId) throw new Error("Unauthorized");
      if (saleData.paymentStatus === 'refunded') throw new Error("Sale already refunded");

      // 1. Restock Items
     // 1. Restock Items
      for (const item of saleData.items) {
        if (!item.productId.startsWith('manual_')) {
          const prodRef = db.collection("products").doc(item.productId);
          transaction.update(prodRef, { quantity: FieldValue.increment(item.quantity) });
          
          if (saleData.branchId && saleData.branchId !== "all" && saleData.branchId !== "main") {
            const stockRef = db.collection("stock_levels").doc(`${item.productId}_${saleData.branchId}`);
            transaction.set(stockRef, { quantity: FieldValue.increment(item.quantity) }, { merge: true });
          }
        }
      }
      // 2. Mark as Refunded
      transaction.update(saleRef, { paymentStatus: 'refunded', notes: `${saleData.notes || ''} [REFUNDED]` });

      // 3. Update Customer Stats (Decrease)
      if (saleData.customerId && saleData.customerId !== 'walkin') {
        const custRef = db.collection("customers").doc(saleData.customerId);
        transaction.update(custRef, { [`totalSpent.${saleData.invoiceCurrency}`]: FieldValue.increment(-saleData.totalAmount) });
      }

      // 4. DELETE Related Debt Record (So it vanishes from Debts)
      const debtQuery = db.collection("debits").where("relatedSaleId", "==", saleId).limit(1);
      const debtSnap = await transaction.get(debtQuery);
      if (!debtSnap.empty) {
        transaction.delete(debtSnap.docs[0].ref);
      }
    });

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true, message: "Sale refunded and items restocked." });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
