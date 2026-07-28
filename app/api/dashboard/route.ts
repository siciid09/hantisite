import { NextResponse, NextRequest } from "next/server";
import { DocumentData, Timestamp, FieldValue, QueryDocumentSnapshot, Query } from "firebase-admin/firestore";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import dayjs from "dayjs";
import { DashboardSummary } from "../types"; 

// -----------------------------------------------------------------------------
// CONFIGURATION & CONSTANTS
// -----------------------------------------------------------------------------
const CACHE_DURATION_MINUTES = 60; 

const PAYMENT_METHODS: Record<string, string[]> = {
  USD: ["CASH", "BANK", "ZAAD", "EDAHAB", "SOMNET", "EVC_PLUS", "SAHAL", "OTHER"],
  SLSH: ["CASH", "BANK", "ZAAD", "EDAHAB", "OTHER"],
  SOS: ["CASH", "BANK", "EVC_PLUS", "OTHER"],
  EUR: ["CASH", "BANK", "OTHER"],
  KES: ["CASH", "BANK", "M_PESA", "OTHER"],
  BIRR: ["CASH", "BANK", "E_BIRR", "OTHER"],
};

// -----------------------------------------------------------------------------
// PRE-COMPUTED STATS HELPER
// -----------------------------------------------------------------------------
async function getPrecomputedStats(storeId: string, currency: string, date: Date, branchId: string) {
  // If we are filtering by a specific branch, bypass cache to ensure fresh data
  if (branchId && branchId !== "all") return null; 

  if (!firestoreAdmin) return null;
  try {
    const monthKey = dayjs(date).format("YYYY-MM");
    const doc = await firestoreAdmin
      .collection("store_stats")
      .doc(`${storeId}_${currency}_${monthKey}`)
      .get();
    return doc.exists ? doc.data() : null;
  } catch (e) { return null; }
}

// -----------------------------------------------------------------------------
// HELPER FUNCTIONS (NOW WITH BRANCH FILTERING)
// -----------------------------------------------------------------------------

function getNumericField(data: DocumentData, field: string): number {
  const value = data[field];
  return typeof value === "number" && !isNaN(value) ? value : Number(value) || 0.0;
}

async function getTotalStockValue(storeId: string, currency: string, branchId: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    // 1. Get all products to build a cost map
    const productsSnap = await firestoreAdmin.collection("products").where("storeId", "==", storeId).get();
    const costMap = new Map<string, number>();
    productsSnap.forEach(doc => {
      const data = doc.data();
      costMap.set(doc.id, Number(data.costPrice) || Number(data.costPrices?.[currency]) || 0);
    });

    // 2. Query actual stock levels for the branch
    let stockQuery: Query = firestoreAdmin.collection("stock_levels").where("storeId", "==", storeId);
    if (branchId && branchId !== "all") {
      stockQuery = stockQuery.where("locationId", "==", branchId);
    }
    
    const stockSnap = await stockQuery.get();
    let totalValue = 0;
    
    stockSnap.forEach(doc => {
      const qty = Number(doc.data().quantity) || 0;
      const cost = costMap.get(doc.data().productId) || 0;
      totalValue += qty * cost;
    });
    
    return totalValue;
  } catch (error) { return 0; }
}

async function getAllTimeBalance(storeId: string, currency: string, branchId: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    let incQuery: Query = firestoreAdmin.collection("incomes").where("storeId", "==", storeId).where("currency", "==", currency);
    let expQuery: Query = firestoreAdmin.collection("expenses").where("storeId", "==", storeId).where("currency", "==", currency);

    if (branchId && branchId !== "all") {
      incQuery = incQuery.where("branchId", "==", branchId);
      expQuery = expQuery.where("branchId", "==", branchId);
    }

    const [incomeSnap, expenseSnap] = await Promise.all([ incQuery.get(), expQuery.get() ]);

    let totalIncomes = 0;
    incomeSnap.forEach(doc => totalIncomes += getNumericField(doc.data(), "amount"));

    let totalExpenses = 0;
    expenseSnap.forEach(doc => totalExpenses += getNumericField(doc.data(), "amount"));

    // CRITICAL V2 FIX: Cash Flow is purely Money In minus Money Out. 
    // Sales are ignored here because 'incomes' already tracks the cash paid.
    return totalIncomes - totalExpenses;
  } catch (error) { return 0; }
}
async function getAllTimePayables(storeId: string, currency: string, branchId: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    let query: Query = firestoreAdmin.collection("purchases")
      .where("storeId", "==", storeId)
      .where("currency", "==", currency)
      .where("status", "!=", "paid");
    if (branchId && branchId !== "all") query = query.where("warehouseId", "==", branchId);
    const snap = await query.get();
    let total = 0;
    snap.forEach(doc => total += getNumericField(doc.data(), "remainingAmount"));
    return total;
  } catch (error) { return 0; }
}
async function getSafeSumManual(collectionName: string, amountField: string, storeId: string, currency: string, currencyField: string, startDate: Date, endDate: Date, branchId: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    // Keep the date limits to prevent big read costs
    let query: Query = firestoreAdmin.collection(collectionName)
      .where("storeId", "==", storeId)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate);
      
    // Apply currency filter at DB level ONLY for non-sales to avoid the composite index crash
    if (collectionName !== "sales") {
       query = query.where(currencyField, "==", currency);
    }
    
    if (branchId && branchId !== "all") {
      query = query.where("branchId", "==", branchId);
    }

    const snap = await query.get();
    let total = 0;
    snap.forEach(doc => {
       const data = doc.data();
       
       if (collectionName === "sales") {
         // Safe Currency Check
         const docCurrency = data[currencyField] || data.currency || data.invoiceCurrency;
         if (docCurrency && docCurrency !== currency) return;

         // Safe Payment Status Check
         const status = String(data.paymentStatus || "").trim().toLowerCase();
         if (status !== "paid" && status !== "partial") return;
       }

       // Double-counting protection for incomes
       if (collectionName === "incomes") {
         const cat = String(data.category || "").trim().toLowerCase();
         if (["debt collection", "debt payment", "sales revenue", "refund reversal"].includes(cat)) return;
       }

       total += getNumericField(data, amountField);
    });
    return total;
  } catch (error) { return 0; }
}

    // FIX PROBLEM 2: New Helper to calculate Cost of Goods Sold (COGS)
  async function getSalesCOGS(storeId: string, currency: string, startDate: Date, endDate: Date, branchId: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    // Keep date limit to prevent big read costs
    let query: Query = firestoreAdmin.collection("sales")
      .where("storeId", "==", storeId)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate);
      
    if (branchId && branchId !== "all") {
      query = query.where("branchId", "==", branchId);
    }
    
    const snap = await query.get();
    let cogs = 0;
    snap.forEach(doc => {
      const data = doc.data();
      
      const docCurrency = data.invoiceCurrency || data.currency || data.paymentCurrency;
      if (docCurrency && docCurrency !== currency) return;

      const status = String(data.paymentStatus || "").trim().toLowerCase();
      if (status !== "paid" && status !== "partial") return;

      (data.items || []).forEach((item: any) => {
         cogs += (item.quantity || 0) * (item.costPrice || 0);
      });
    });
    return cogs;
  } catch (error) { return 0; }
}

async function getRunningBalanceAggregated(storeId: string, currency: string, paymentMethod: string, branchId: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    let incQuery: Query = firestoreAdmin.collection("incomes").where("storeId", "==", storeId).where("currency", "==", currency).where("paymentMethod", "==", paymentMethod);
    
    // Remove paymentStatus "in" from query to prevent composite index crash
    let salQuery: Query = firestoreAdmin.collection("sales").where("storeId", "==", storeId).where("invoiceCurrency", "==", currency);
    
    let expQuery: Query = firestoreAdmin.collection("expenses").where("storeId", "==", storeId).where("currency", "==", currency).where("paymentMethod", "==", paymentMethod);

    if (branchId && branchId !== "all") {
      incQuery = incQuery.where("branchId", "==", branchId);
      salQuery = salQuery.where("branchId", "==", branchId);
      expQuery = expQuery.where("branchId", "==", branchId);
    }

    // "paid" / "partial" filter removed from query to prevent crash
    const [incomeSnap, salesSnap, expenseSnap] = await Promise.all([ incQuery.get(), salQuery.get(), expQuery.get() ]);

    let incomeTotal = 0;
    incomeSnap.forEach(doc => {
      const cat = String(doc.data().category || "").trim().toLowerCase();
      if (["debt collection", "debt payment", "sales revenue", "refund reversal"].includes(cat)) return;
      incomeTotal += getNumericField(doc.data(), "amount");
    });

    let salesTotal = 0;
    const cleanTargetMethod = paymentMethod.replace(/[-\s]/g, "").toUpperCase();
    salesSnap.forEach(doc => {
      const data = doc.data();
      
      // Filter payment status in memory
      const status = String(data.paymentStatus || "").trim().toLowerCase();
      if (status !== "paid" && status !== "partial") return;

      const lines = data.paymentLines || [];
      lines.forEach((l: any) => {
        const cleanLineMethod = (l.method || "").replace(/[-\s]/g, "").toUpperCase();
        if (cleanLineMethod === cleanTargetMethod) {
           salesTotal += getNumericField(l, "amount") || getNumericField(l, "valueInInvoiceCurrency");
        }
      });
    });

    let expenseTotal = 0;
    expenseSnap.forEach(doc => expenseTotal += getNumericField(doc.data(), "amount"));

    return incomeTotal + salesTotal - expenseTotal;
  } catch (error) { return 0; }
}
async function getIncomeExpenseTrend(storeId: string, currency: string, startDate: Date, endDate: Date, branchId: string): Promise<DashboardSummary["incomeExpenseTrend"]> {
  try {
    let incQuery: Query = firestoreAdmin.collection("incomes").where("storeId", "==", storeId).where("currency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate);
    let expQuery: Query = firestoreAdmin.collection("expenses").where("storeId", "==", storeId).where("currency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate);

    if (branchId && branchId !== "all") {
      incQuery = incQuery.where("branchId", "==", branchId);
      expQuery = expQuery.where("branchId", "==", branchId);
    }

    const [incomeSnap, expenseSnap] = await Promise.all([ incQuery.get(), expQuery.get() ]);
    const trendMap = new Map<string, { income: number; expense: number }>();
    
    incomeSnap.forEach((doc) => {
      const dateKey = dayjs((doc.data().createdAt as Timestamp).toDate()).format("YYYY-MM-DD");
      const current = trendMap.get(dateKey) || { income: 0, expense: 0 };
      current.income += getNumericField(doc.data(), "amount");
      trendMap.set(dateKey, current);
    });
    expenseSnap.forEach((doc) => {
      const dateKey = dayjs((doc.data().createdAt as Timestamp).toDate()).format("YYYY-MM-DD");
      const current = trendMap.get(dateKey) || { income: 0, expense: 0 };
      current.expense += getNumericField(doc.data(), "amount");
      trendMap.set(dateKey, current);
    });
    
    const results: DashboardSummary["incomeExpenseTrend"] = [];
    let currentDay = dayjs(startDate);
    while (currentDay.isBefore(endDate) || currentDay.isSame(endDate, "day")) {
      const dateKey = currentDay.format("YYYY-MM-DD");
      const data = trendMap.get(dateKey) || { income: 0, expense: 0 };
      results.push({ date: dateKey, income: data.income, expense: data.expense });
      currentDay = currentDay.add(1, "day");
    }
    return results;
  } catch (error) { return []; }
}

async function getExpenseBreakdown(storeId: string, currency: string, startDate: Date, endDate: Date, branchId: string): Promise<DashboardSummary["expenseBreakdown"]> {
  try {
    let expQuery: Query = firestoreAdmin.collection("expenses").where("storeId", "==", storeId).where("currency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate);
    if (branchId && branchId !== "all") {
      expQuery = expQuery.where("branchId", "==", branchId);
    }

    const expenseSnap = await expQuery.get();
    const breakdownMap = new Map<string, number>();
    
    expenseSnap.forEach((doc) => {
      const category = doc.data().category || "Uncategorized";
      const amount = getNumericField(doc.data(), "amount");
      breakdownMap.set(category, (breakdownMap.get(category) || 0) + amount);
    });
    return Array.from(breakdownMap.entries()).map(([name, value]) => ({ name, value }));
  } catch (error) { return []; }
}

async function getRecentSalesData(storeId: string, currency: string, startDate: Date, endDate: Date, branchId: string) {
  try {
    let salesQuery: Query = firestoreAdmin.collection("sales").where("storeId", "==", storeId).where("invoiceCurrency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate);
    
    if (branchId && branchId !== "all") {
      salesQuery = salesQuery.where("branchId", "==", branchId);
    }

    const snapshot = await salesQuery.orderBy("createdAt", "desc").limit(10).get();
    const countSnapshot = await salesQuery.count().get();
    
    const recentSales = snapshot.docs.map((doc) => {
      const data = doc.data();
      return { id: doc.id, customerName: data.customerName || "Walk-in", totalAmount: getNumericField(data, "totalAmount"), status: data.paymentStatus || "paid", createdAt: (data.createdAt as Timestamp).toDate().toISOString() };
    });
    
    const productMap = new Map<string, { name: string; unitsSold: number; revenue: number }>();
    const paymentMap = new Map<string, number>();
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      (data.paymentLines || []).forEach((line: any) => {
        const type = (line.method || "Other").toUpperCase().replace(/_/g, " ");
        paymentMap.set(type, (paymentMap.get(type) || 0) + getNumericField(line, "valueInInvoiceCurrency"));
      });
      (data.items || []).forEach((item: any) => {
        const pid = item.productId || "unknown";
        const current = productMap.get(pid) || { name: item.productName || "Unknown", unitsSold: 0, revenue: 0 };
        current.unitsSold += (item.quantity || 0);
        current.revenue += (item.quantity || 0) * (item.pricePerUnit || 0);
        productMap.set(pid, current);
      });
    });
    
    return { 
      totalSalesCount: countSnapshot.data().count, 
      recentSales, 
      topSellingProducts: Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5), 
      salesByPaymentType: Array.from(paymentMap.entries()).map(([name, value]) => ({ name, value })) 
    };
  } catch (error: any) { 
    return { totalSalesCount: 0, recentSales: [], topSellingProducts: [], salesByPaymentType: [] }; 
  }
}

async function getStockOverview(storeId: string, branchId: string): Promise<{lowStockCount: number; stockOverview: DashboardSummary["stockOverview"]}> {
  try {
    let productsRef: Query = firestoreAdmin.collection("products").where("storeId", "==", storeId);
    
    if (branchId && branchId !== "all") {
      productsRef = productsRef.where("branchId", "==", branchId);
    }

    const [countSnap, overviewSnap] = await Promise.all([ 
      productsRef.where("quantity", "<=", 10).count().get(), 
      productsRef.where("quantity", "<=", 10).orderBy("quantity", "asc").limit(5).get() 
    ]);
    
    return { 
      lowStockCount: countSnap.data().count, 
      stockOverview: overviewSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name, quantity: doc.data().quantity })) 
    };
  } catch (e) { 
    return { lowStockCount: 0, stockOverview: [] }; 
  }
}

async function getActivityFeed(storeId: string, branchId: string): Promise<DashboardSummary["activityFeed"]> {
  try {
    let feedQuery: Query = firestoreAdmin.collection("activity_feed").where("storeId", "==", storeId);
    if (branchId && branchId !== "all") feedQuery = feedQuery.where("branchId", "==", branchId);

    const feedSnap = await feedQuery.orderBy("timestamp", "desc").limit(10).get();
    return feedSnap.docs.map(doc => ({ id: doc.id, description: doc.data().description, userName: doc.data().userName, timestamp: doc.data().timestamp.toDate().toISOString() }));
  } catch (e) { return []; }
}

// -----------------------------------------------------------------------------
// MAIN LOGIC
// -----------------------------------------------------------------------------
async function generateDashboardSummary(storeId: string, currency: string, currentStart: Date, currentEnd: Date, prevStart: Date, prevEnd: Date, branchId: string): Promise<DashboardSummary> {
  const activeMethods = PAYMENT_METHODS[currency] || ["CASH", "BANK", "OTHER"];

  let statsDoc = await getPrecomputedStats(storeId, currency, currentStart, branchId);
  if (statsDoc && (!statsDoc.trends || statsDoc.trends.length === 0)) {
    statsDoc = null;
  }

  const [
        salesListInfo,
        salesRevenue,
        manualIncome,
        totalExpenses,
        totalBalance,
        totalStockValue,
        newDebtsAmount,
        stockData,
        activityFeed,
        totalProducts,
        totalPayables,
        totalCOGS, // Extract COGS from Promise.all
        ...fallbackData 
      ] = await Promise.all([
    getRecentSalesData(storeId, currency, currentStart, currentEnd, branchId),
    getSafeSumManual("sales", "totalAmount", storeId, currency, "invoiceCurrency", currentStart, currentEnd, branchId), 
    getSafeSumManual("incomes", "amount", storeId, currency, "currency", currentStart, currentEnd, branchId),
    getSafeSumManual("expenses", "amount", storeId, currency, "currency", currentStart, currentEnd, branchId),
    getAllTimeBalance(storeId, currency, branchId),
    getTotalStockValue(storeId, currency, branchId), // <-- FIX: Now passing branchId!
    getSafeSumManual("debits", "amountDue", storeId, currency, "currency", currentStart, currentEnd, branchId),
    getStockOverview(storeId, branchId),
    getActivityFeed(storeId, branchId),
    firestoreAdmin.collection("products").where("storeId", "==", storeId).count().get().then(s => s.data().count).catch(() => 0),
        getAllTimePayables(storeId, currency, branchId),
        getSalesCOGS(storeId, currency, currentStart, currentEnd, branchId), // Fetch COGS for Profit Calculation
        
        ...(statsDoc ? [] : [
        getIncomeExpenseTrend(storeId, currency, currentStart, currentEnd, branchId),
        getExpenseBreakdown(storeId, currency, currentStart, currentEnd, branchId),
        ...activeMethods.map(method => getRunningBalanceAggregated(storeId, currency, method, branchId))
    ])
  ]);

  let incomeExpenseTrend, expenseBreakdown, accountBalancesRaw;
  if (statsDoc) {
    incomeExpenseTrend = statsDoc.trends || [];
    expenseBreakdown = statsDoc.breakdown || [];
    accountBalancesRaw = activeMethods.map(m => statsDoc.balances?.[m] || 0);
  } else {
    incomeExpenseTrend = fallbackData[0] as any;
    expenseBreakdown = fallbackData[1] as any;
    accountBalancesRaw = fallbackData.slice(2) as number[];
  }

  const totalIncomes = salesRevenue + manualIncome;
      const grossProfit = salesRevenue - totalCOGS; // Gross Profit = Sales - COGS
      const accountBalances = activeMethods.map((method, index) => ({ name: method, value: accountBalancesRaw[index] }));
      const cashBalance = accountBalances.find(a => a.name === "CASH")?.value || 0;
      
      // True Net Profit = (Gross Profit) + Manual Incomes - Operating Expenses
      const netProfit = grossProfit + manualIncome - totalExpenses;

      return {
    totalBalance,
    salesRevenue,
    manualIncome,
    totalIncomes,
    totalExpenses,
    netProfit,
    totalStockValue,
    totalSalesCount: salesListInfo.totalSalesCount,
    newDebtsAmount,
    lowStockCount: stockData.lowStockCount,
    totalProducts,
    totalPayables,
    cashBalance,
    accountBalances,
    profitMargin: totalIncomes > 0 ? (netProfit / totalIncomes) * 100 : 0,
    incomeExpenseTrend,
    expenseBreakdown,
    salesByPaymentType: salesListInfo.salesByPaymentType,
    topSellingProducts: salesListInfo.topSellingProducts,
    recentSales: salesListInfo.recentSales,
    stockOverview: stockData.stockOverview,
    activityFeed,
    performanceComparison: { salesChangePercent: 0, profitChangePercent: 0 },
    smartInsight: statsDoc ? "Optimized Summary Mode." : "Real-time Deep Scan Mode.",
    timestamp: new Date().toISOString(),
  } as any;
}

export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Internal error." }, { status: 500 });
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    const decodedToken = await authAdmin.verifyIdToken(authHeader.split("Bearer ")[1]);
    const userDoc = await firestoreAdmin.collection("users").doc(decodedToken.uid).get();
    if (!userDoc.exists) return NextResponse.json({ error: "User not found." }, { status: 404 });
    const { storeId, role } = userDoc.data()!;
    if (!storeId) return NextResponse.json({ error: "User has no store." }, { status: 403 });

    const { searchParams } = new URL(request.url);
    const currency = searchParams.get("currency") || "USD";
    const startDateStr = searchParams.get("startDate");
    const endDateStr = searchParams.get("endDate");
    
    // --> FIX: Extract branchId from the request
    const branchId = searchParams.get("branchId") || "all";

    if (!startDateStr || !endDateStr) return NextResponse.json({ error: "Dates required." }, { status: 400 });

    const currentStart = dayjs(startDateStr).startOf("day").toDate();
    const currentEnd = dayjs(endDateStr).endOf("day").toDate();
    const prevEnd = dayjs(currentStart).subtract(1, "day").endOf("day").toDate();
    const prevStart = dayjs(prevEnd).subtract(dayjs(currentEnd).diff(dayjs(currentStart), "day"), "day").startOf("day").toDate();

    // --> FIX: Pass branchId down to generator
    const summary = await generateDashboardSummary(storeId, currency, currentStart, currentEnd, prevStart, prevEnd, branchId);
    
    return NextResponse.json(summary, { status: 200 });
  } catch (error: any) { 
    if (error.message.includes("requires an index")) {
        console.error("\n[Firebase Index Error]:", error.message, "\n"); 
    }
    return NextResponse.json({ error: error.message }, { status: 500 }); 
  }
}