// File: app/api/reports/route.ts
// -----------------------------------------------------------------------------
// FULL REPORTS API (OPTIMIZED)
// 1. (SAFETY BRAKE) Enforces 90-day date limit to prevent 10k+ read spikes.
// 2. (TIMEZONE FIX) Adds buffer to endDate to catch end-of-day sales.
// 3. (CACHE) Uses 15-minute caching to save money on repeated refreshes.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { Timestamp, DocumentData, FieldValue } from "firebase-admin/firestore";
import dayjs from "dayjs";

// --- CONFIGURATION ---
const CACHE_DURATION_MINUTES = 15;

// Helper function to get the user's storeId
async function getAuth(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized.");
  }
  const token = authHeader.split("Bearer ")[1];
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  if (!userDoc.exists) throw new Error("User not found.");
  const storeId = userDoc.data()?.storeId;
  if (!storeId) throw new Error("User has no store.");
  return { storeId, uid };
}

// Helper to get number field safely
function getNumericField(data: DocumentData | undefined, field: string): number {
  const value = data?.[field];
  return typeof value === "number" && !isNaN(value) ? value : 0.0;
}

// -----------------------------------------------------------------------------
// 🐢 SLOW PATH: Real-time calculation (The Reliable Source)
// -----------------------------------------------------------------------------
async function fetchRealtimeReport(storeId: string, view: string, currency: string, startDate: Date, endDate: Date, branchId?: string | null) {
  // Standard Query for most collections
 // Standard Query for most collections
  const baseQuery = (collection: string) => {
    let q = firestoreAdmin.collection(collection)
      .where("storeId", "==", storeId)
      .where("currency", "==", currency)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate);
    
    if (branchId && branchId !== "all") {
      q = q.where("branchId", "==", branchId);
    }
    return q;
  };

  // Helper to sort maps
  const sortMapByValue = (map: Map<string, any>, sortKey: string, slice = 10) => {
    return Array.from(map.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b[sortKey] - a[sortKey])
      .slice(0, slice);
  };

  let data;

  switch (view) {
    // -------------------------------------------------
    // ✅ 1. SALES
    // -------------------------------------------------
  case "sales": {
      // We query mostly by Date first, then filter currency in memory to be safe
      let salesQuery = firestoreAdmin.collection("sales")
          .where("storeId", "==", storeId)
          .where("createdAt", ">=", startDate)
          .where("createdAt", "<=", endDate);

      if (branchId && branchId !== "all") {
        salesQuery = salesQuery.where("branchId", "==", branchId);
      }
      const returnsQuery = firestoreAdmin.collection("returns")
          .where("storeId", "==", storeId)
          .where("refundCurrency", "==", currency)
          .where("createdAt", ">=", startDate)
          .where("createdAt", "<=", endDate);
      const [salesSnap, productsSnap, refundsSnap] = await Promise.all([
          salesQuery.get(),
          firestoreAdmin.collection("products").where("storeId", "==", storeId).get(),
          (branchId && branchId !== "all" ? returnsQuery.where("branchId", "==", branchId) : returnsQuery).get()
        ]);

        const productCategoryMap = new Map<string, string>();
        productsSnap.forEach(doc => {
          productCategoryMap.set(doc.data().name, doc.data().category || "Uncategorized");
        });
        
        let totalSales = 0;
        let totalRefunds = 0;
              refundsSnap.forEach(doc => { totalRefunds += doc.data().refundAmount || 0; });

        
        const paymentMethods = new Map<string, number>();
        const salesByDay = new Map<string, number>();
        const productSales = new Map<string, { units: number, revenue: number }>();
        const categorySales = new Map<string, { units: number, revenue: number }>();
        const customerSales = new Map<string, { count: number, total: number }>();
        
        let validSalesCount = 0;

        salesSnap.forEach(doc => {
          const sale = doc.data();

          // [CRITICAL FIX] Check ALL possible currency fields
          // This ensures we catch sales even if the field name varies
          const saleCurrency = sale.invoiceCurrency || sale.currency || sale.paymentCurrency;
          
          // If a currency field exists and doesn't match, skip. 
          // If NO currency field exists, we assume it matches (legacy data).
          if (saleCurrency && saleCurrency !== currency) {
            return; 
          }

          validSalesCount++;
          const saleAmount = sale.totalAmount || 0;
          totalSales += saleAmount;
          
          (sale.paymentLines || [{method: 'Unknown', valueInInvoiceCurrency: saleAmount}]).forEach((line: any) => {
             const type = line.method || "Other";
             const amount = line.valueInInvoiceCurrency || 0;
             paymentMethods.set(type, (paymentMethods.get(type) || 0) + amount);
          });
          
          const date = dayjs(sale.createdAt.toDate()).format("YYYY-MM-DD");
          salesByDay.set(date, (salesByDay.get(date) || 0) + saleAmount);
          
          const customer = sale.customerName || "Walk-in Customer";
          const customerStat = customerSales.get(customer) || { count: 0, total: 0 };
          customerSales.set(customer, { count: customerStat.count + 1, total: customerStat.total + saleAmount });
          
          (sale.items || []).forEach((item: any) => {
            const name = item.productName || "Unknown";
            const category = productCategoryMap.get(name) || "Uncategorized";
            const itemRevenue = (item.quantity * item.pricePerUnit) || 0;
            const itemUnits = item.quantity || 0;
            
            const pStats = productSales.get(name) || { units: 0, revenue: 0 };
            productSales.set(name, { units: pStats.units + itemUnits, revenue: pStats.revenue + itemRevenue });
            
            const cStats = categorySales.get(category) || { units: 0, revenue: 0 };
            categorySales.set(category, { units: cStats.units + itemUnits, revenue: cStats.revenue + itemRevenue });
          });
        });

        data = {
          kpis: [
            { title: "Total Sales", value: totalSales, format: "currency" },
            { title: "Net Sales", value: totalSales - totalRefunds, format: "currency" },
            { title: "Transactions", value: validSalesCount, format: "number" },
            { title: "Avg. Sale Value", value: validSalesCount > 0 ? totalSales / validSalesCount : 0, format: "currency" },
          ],
          charts: {
            salesTrend: Array.from(salesByDay.entries()).map(([date, amount]) => ({ date, amount })).sort((a,b) => a.date.localeCompare(b.date)),
            paymentMethods: Array.from(paymentMethods.entries()).map(([name, value]) => ({ name, value })),
          },
          tables: {
            topProducts: sortMapByValue(productSales, 'revenue', 10),
            salesByCategory: sortMapByValue(categorySales, 'revenue', 10),
            salesByCustomer: sortMapByValue(customerSales, 'total', 10),
          },
        };
      break;
    }
    
    // -------------------------------------------------
    // ✅ 2. FINANCE
    // -------------------------------------------------
    case "finance": {
      const [incomesSnap, expensesSnap] = await Promise.all([
        baseQuery("incomes").get(),
        baseQuery("expenses").get()
      ]);

      let totalIncome = 0;
      let totalSalesIncome = 0;
      let totalManualIncome = 0;

      const incomeTrend = new Map<string, number>();
      const expenseTrend = new Map<string, number>();
      const expenseBreakdown = new Map<string, number>();

      incomesSnap.forEach(doc => {
        const income = doc.data();
        const amount = getNumericField(income, "amount");
        totalIncome += amount;

        if (income.category === "Sales Revenue") {
          totalSalesIncome += amount;
        } else {
          totalManualIncome += amount;
        }
        
        const date = dayjs(income.createdAt.toDate()).format("YYYY-MM-DD");
        incomeTrend.set(date, (incomeTrend.get(date) || 0) + amount);
      });
      
      let totalExpenses = 0;
      expensesSnap.forEach(doc => {
        const expense = doc.data();
        const amount = getNumericField(expense, "amount");
        totalExpenses += amount;
        
        const category = expense.category || "Uncategorized";
        expenseBreakdown.set(category, (expenseBreakdown.get(category) || 0) + amount);
        
        const date = dayjs(expense.createdAt.toDate()).format("YYYY-MM-DD");
        expenseTrend.set(date, (expenseTrend.get(date) || 0) + amount);
      });

      const netProfit = totalIncome - totalExpenses;

      const allDates = new Set([...incomeTrend.keys(), ...expenseTrend.keys()]);
      const incomeExpenseTrend = Array.from(allDates).map(date => ({
        date,
        income: incomeTrend.get(date) || 0,
        expense: expenseTrend.get(date) || 0,
      })).sort((a, b) => a.date.localeCompare(b.date));

      data = {
        kpis: [
          { title: "Total Income", value: totalIncome, format: "currency" },
          { title: "Total Expenses", value: totalExpenses, format: "currency" },
          { title: "Net Profit", value: netProfit, format: "currency" },
        ],
        charts: {
          incomeExpenseTrend
        },
        tables: {
          profitAndLoss: [
            { item: "Sales Income", amount: totalSalesIncome, isBold: false },
            { item: "Other Income", amount: totalManualIncome, isBold: false },
            { item: "Total Gross Income", amount: totalIncome, isBold: true },
            { item: "Total Expenses", amount: -totalExpenses, isBold: false },
            { item: "Net Profit", amount: netProfit, isBold: true },
          ],
          expenseBreakdown: sortMapByValue(expenseBreakdown, 'value', 10),
        },
      };
      break;
    }

    // -------------------------------------------------
    // ✅ 3. INVENTORY
    // -------------------------------------------------
 case "inventory": {
      let invProductsQuery = firestoreAdmin.collection("products")
        .where("storeId", "==", storeId);
      if (branchId && branchId !== "all") {
        invProductsQuery = invProductsQuery.where("branchId", "==", branchId);
      }
      const productsSnap = await invProductsQuery.get();
      let invSalesQuery = firestoreAdmin.collection("sales")
        .where("storeId", "==", storeId)
        .where("createdAt", ">=", startDate)
        .where("createdAt", "<=", endDate);

      if (branchId && branchId !== "all") {
        invSalesQuery = invSalesQuery.where("branchId", "==", branchId);
      }
      const salesSnap = await invSalesQuery.get();

      let totalStockValueUsd = 0;
      let lowStockCount = 0;
      let outOfStockCount = 0;
      const productSales = new Map<string, { unitsSold: number, qty: number }>();
      const stockValuation = new Map<string, { qty: number, cost: number, value: number }>();
      const stockValueByCategory = new Map<string, number>();

      productsSnap.forEach(doc => {
        const product = doc.data();
        const qty = getNumericField(product, "quantity");
        const costUsd = getNumericField(product.costPrices, currency);
        const valueUsd = qty * costUsd;
        const category = product.category || "Uncategorized";

        totalStockValueUsd += valueUsd;
        if (qty <= 0) outOfStockCount++;
        else if (qty <= (product.lowStockThreshold || 5)) lowStockCount++;

        productSales.set(product.name, { unitsSold: 0, qty });
        stockValuation.set(product.name, { qty, cost: costUsd, value: valueUsd });
        stockValueByCategory.set(category, (stockValueByCategory.get(category) || 0) + valueUsd);
      });

      salesSnap.forEach(doc => {
        const sale = doc.data();
        (sale.items || []).forEach((item: any) => {
          const name = item.productName || "Unknown";
          const stats = productSales.get(name);
          if (stats) {
            stats.unitsSold += item.quantity || 0;
          }
        });
      });

      data = {
        kpis: [
          { title: "Total Products", value: productsSnap.size, format: "number" },
          { title: "Total Stock Value (USD)", value: totalStockValueUsd, format: "currency" },
          { title: "Low Stock Items", value: lowStockCount, format: "number" },
          { title: "Out of Stock Items", value: outOfStockCount, format: "number" },
        ],
        charts: {
           stockValueByCategory: sortMapByValue(stockValueByCategory, 'value', 10)
        },
        tables: {
          fastMoving: sortMapByValue(productSales, 'unitsSold', 10),
          slowMoving: Array.from(productSales.entries()).map(([name, data]) => ({ name, ...data })).sort((a, b) => a.unitsSold - b.unitsSold).slice(0, 10),
          lowStock: Array.from(productSales.entries()).map(([name, data]) => ({ name, qty: data.qty, threshold: 5 })).filter(p => p.qty > 0 && p.qty <= 5),
          stockValuation: sortMapByValue(stockValuation, 'value', 50),
        }
      };
      break;
    }
    
    // -------------------------------------------------
    // ✅ 4. PURCHASES
    // -------------------------------------------------
 case "purchases": {
      let purQuery = firestoreAdmin.collection("purchases")
        .where("storeId", "==", storeId)
        .where("currency", "==", currency)
        .where("purchaseDate", ">=", startDate)
        .where("purchaseDate", "<=", endDate);

      if (branchId && branchId !== "all") {
        purQuery = purQuery.where("branchId", "==", branchId);
      }
      const purchasesSnap = await purQuery.get();
      
      let totalPurchases = 0;
      let totalPending = 0;
      const supplierSpend = new Map<string, { count: number, total: number }>();
      const purchaseTrend = new Map<string, number>();

      purchasesSnap.forEach(doc => {
        const purchase = doc.data();
        const amount = getNumericField(purchase, "totalAmount");
        totalPurchases += amount;
        if (purchase.status !== 'paid') {
          totalPending += getNumericField(purchase, "remainingAmount");
        }
        
        const supplier = purchase.supplierName || "Unknown";
        const supplierStat = supplierSpend.get(supplier) || { count: 0, total: 0 };
        supplierSpend.set(supplier, { count: supplierStat.count + 1, total: supplierStat.total + amount });
        
        const date = dayjs(purchase.purchaseDate.toDate()).format("YYYY-MM-DD");
        purchaseTrend.set(date, (purchaseTrend.get(date) || 0) + amount);
      });
      
      data = {
         kpis: [
           { title: "Total Purchases", value: totalPurchases, format: "currency" },
           { title: "Pending Payables", value: totalPending, format: "currency" },
           { title: "Total Orders", value: purchasesSnap.size, format: "number" },
         ],
         charts: {
           purchaseTrend: Array.from(purchaseTrend.entries()).map(([date, amount]) => ({ date, amount })).sort((a,b) => a.date.localeCompare(b.date)),
         },
         tables: {
           topSuppliers: sortMapByValue(supplierSpend, 'total', 10),
         }
      };
      break;
    }

    // -------------------------------------------------
    // ✅ 5. DEBTS
    // -------------------------------------------------
    case "debts": {
      const debtsSnap = await baseQuery("debits").get();
      
      let totalOutstanding = 0;
      let totalCollected = 0;
      const topDebtors = new Map<string, { count: number, total: number }>();

      debtsSnap.forEach(doc => {
        const debt = doc.data();
        const outstanding = getNumericField(debt, "amountDue");
        const collected = getNumericField(debt, "totalPaid");
        
        totalOutstanding += outstanding;
        totalCollected += collected;
        
        if (outstanding > 0) {
          const customer = debt.clientName || "Unknown";
          const debtStat = topDebtors.get(customer) || { count: 0, total: 0 };
          topDebtors.set(customer, { count: debtStat.count + 1, total: debtStat.total + outstanding });
        }
      });
      
      data = {
        kpis: [
          { title: "Total Outstanding Debts", value: totalOutstanding, format: "currency" },
          { title: "Total Collected", value: totalCollected, format: "currency" },
          { title: "Total Debtors", value: topDebtors.size, format: "number" },
        ],
        charts: {
          debtStatus: [
            { name: "Collected", value: totalCollected },
            { name: "Outstanding", value: totalOutstanding },
          ]
        },
        tables: {
          topDebtors: sortMapByValue(topDebtors, 'total', 10),
        }
      };
      break;
    }
    
    // -------------------------------------------------
    // ✅ 6. CUSTOMERS
    // -------------------------------------------------
    case "customers": {
      let salesQuery = firestoreAdmin.collection("sales")
          .where("storeId", "==", storeId)
          .where("createdAt", ">=", startDate)
          .where("createdAt", "<=", endDate);

      if (branchId && branchId !== "all") {
        salesQuery = salesQuery.where("branchId", "==", branchId);
      }

      const [customersSnap, salesSnap, suppliersSnap] = await Promise.all([
        firestoreAdmin.collection("customers").where("storeId", "==", storeId).get(),
        salesQuery.get(),
        firestoreAdmin.collection("suppliers").where("storeId", "==", storeId).get(),
      ]);

      const customerStats = new Map<string, { count: number, total: number, avg: number, lastPurchase: any }>();
      
      salesSnap.forEach(doc => {
        const sale = doc.data();
        
        // Manual currency check (Robust)
        const saleCurrency = sale.invoiceCurrency || sale.currency || sale.paymentCurrency;
        if (saleCurrency && saleCurrency !== currency) return;

        const amount = getNumericField(sale, "totalAmount");
        const customer = sale.customerName || "Walk-in";
        if (customer === "Walk-in") return;
        
        const stats = customerStats.get(customer) || { count: 0, total: 0, avg: 0, lastPurchase: null };
        stats.count++;
        stats.total += amount;
        stats.lastPurchase = stats.lastPurchase ? (sale.createdAt > stats.lastPurchase ? sale.createdAt : stats.lastPurchase) : sale.createdAt;
        customerStats.set(customer, stats);
      });
      
      customerStats.forEach(stats => {
        if (stats.count > 0) { 
          stats.avg = stats.total / stats.count;
        }
      });

      data = {
        kpis: [
          { title: "Total Customers", value: customersSnap.size, format: "number" },
          { title: "Total Suppliers", value: suppliersSnap.size, format: "number" },
        ],
        charts: {},
        tables: {
          topCustomers: sortMapByValue(customerStats, 'total', 10).map(c => ({...c, lastPurchase: c.lastPurchase?.toDate()})),
          topSuppliers: suppliersSnap.docs.map(doc => ({
            name: doc.data().name,
            total: getNumericField(doc.data(), "totalSpent"), 
            count: 0, 
            owed: getNumericField(doc.data(), "totalOwed"),
          })).sort((a, b) => b.total - a.total).slice(0, 10)
        }
      };
      break;
    }
    
    // -------------------------------------------------
    // ✅ 7. HR
    // -------------------------------------------------
    case "hr": {
      const [usersSnap, incomesSnap, expensesSnap, salariesSnap] = await Promise.all([
         firestoreAdmin.collection("users").where("storeId", "==", storeId).get(),
         baseQuery("incomes").get(),
         baseQuery("expenses").get(),
         firestoreAdmin.collection("stores").doc(storeId).collection("salaries").get()
      ]);

      const staffIncomes = new Map<string, { count: number, total: number }>();
      incomesSnap.forEach(doc => {
         const income = doc.data();
         const name = income.userName || "Unknown";
         const stats = staffIncomes.get(name) || { count: 0, total: 0 };
         stats.count++;
         stats.total += getNumericField(income, "amount");
         staffIncomes.set(name, stats);
      });
      
      const staffExpenses = new Map<string, { count: number, total: number }>();
      expensesSnap.forEach(doc => {
         const expense = doc.data();
         const name = expense.userName || "Unknown";
         const stats = staffExpenses.get(name) || { count: 0, total: 0 };
         stats.count++;
         stats.total += getNumericField(expense, "amount");
         staffExpenses.set(name, stats);
      });

      let totalPayroll = 0;
      salariesSnap.forEach(doc => {
        totalPayroll += getNumericField(doc.data(), "baseSalary");
      });

      data = {
         kpis: [
           { title: "Total Staff", value: usersSnap.size, format: "number" },
           { title: "Total Payroll (Est.)", value: totalPayroll, format: "currency" },
         ],
         charts: {},
         tables: {
           staffIncomes: sortMapByValue(staffIncomes, 'total', 10),
           staffExpenses: sortMapByValue(staffExpenses, 'total', 10),
         }
      };
      break;
    }
    
    default:
      data = { kpis: [], charts: {}, tables: {}, notImplemented: true, view };
      break;
  }
  return data;
}

// -----------------------------------------------------------------------------
// 📊 GET - HYBRID Handler (With Safety Brake)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view") || "sales";

  try {
    const { storeId } = await getAuth(request);

    // --- Parameters ---
   // --- Parameters ---
    const currency = searchParams.get("currency") || "USD";
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");
    const forceRefresh = searchParams.get("refresh") === "true"; 
    const branchId = searchParams.get("branchId"); // <-- NEW PARAM
    // --- Date Logic (With Time Zone Fix) ---
    const defaultStart = dayjs().startOf("month").format("YYYY-MM-DD");
    const defaultEnd = dayjs().endOf("day").add(1, 'day').format("YYYY-MM-DD");
    
    const startDate = startDateParam || defaultStart;
    const endDate = endDateParam || defaultEnd;

    // =========================================================================
    // 🛑 SAFETY BRAKE: 90-DAY LIMIT (Crucial Fix)
    // =========================================================================
    const diffDays = dayjs(endDate).diff(dayjs(startDate), 'day');
    
    // We allow up to 93 days just to be safe with months like July/Aug
    if (diffDays > 93) {
      console.warn(`[Reports API] ⚠️ Rejected oversized query: ${diffDays} days.`);
      return NextResponse.json(
        { 
          error: "Date range too large. To protect system performance, please select a range of 3 months (90 days) or less.",
          isOversized: true
        },
        { status: 400 }
      );
    }
    // =========================================================================

    // -------------------------------------------------------------------------
    // 🛡️ CACHE LOGIC
    // -------------------------------------------------------------------------
    
 // -------------------------------------------------------------------------
    // 🛡️ CACHE LOGIC
    // -------------------------------------------------------------------------
    
    const cacheDocId = branchId && branchId !== "all" 
      ? `${storeId}_${view}_${currency}_${branchId}` 
      : `${storeId}_${view}_${currency}`;
    const cacheRef = firestoreAdmin.collection("reports_cache").doc(cacheDocId);
    if (!forceRefresh) {
        const cacheDoc = await cacheRef.get();
        if (cacheDoc.exists) {
            const cacheData = cacheDoc.data();
            const lastUpdate = cacheData?.updatedAt?.toDate();
            const now = new Date();
            const diffMinutes = (now.getTime() - lastUpdate.getTime()) / 60000;

            if (
                diffMinutes < CACHE_DURATION_MINUTES && 
                cacheData?.dateRange?.start === startDate &&
                cacheData?.dateRange?.end === endDate
            ) {
                console.log(`[Reports API] 🟢 CACHE HIT (${view}) - Saving Reads`);
                return NextResponse.json(cacheData?.data, { status: 200 });
            }
        }
    }

  // -------------------------------------------------------------------------
    // 🔴 CACHE MISS (Calculate & Save)
    // -------------------------------------------------------------------------
    console.log(`[Reports API] 🔴 CACHE MISS (${view}) - Generating Fresh Data`);
    
    const data = await fetchRealtimeReport(storeId, view, currency, dayjs(startDate).toDate(), dayjs(endDate).toDate(), branchId);
   await cacheRef.set({
        data: data,
        storeId,
        updatedAt: FieldValue.serverTimestamp(),
        dateRange: { start: startDate, end: endDate }
    });
    
    return NextResponse.json(data);

  } catch (error: any) {
    console.error(`[Reports API GET - ${view}] Error:`, error.stack || error.message);
    return NextResponse.json({ error: `Failed to generate report. ${error.message}` }, { status: 500 });
  }
}
