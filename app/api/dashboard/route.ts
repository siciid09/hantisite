import { NextResponse, NextRequest } from "next/server";
import { DocumentData, Timestamp, FieldValue, QueryDocumentSnapshot } from "firebase-admin/firestore";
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
async function getPrecomputedStats(storeId: string, currency: string, date: Date) {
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
// HELPER FUNCTIONS (INCLUDES NEW STOCK VALUE & ALL-TIME BALANCE LOGIC)
// -----------------------------------------------------------------------------

function getNumericField(data: DocumentData, field: string): number {
  const value = data[field];
  return typeof value === "number" && !isNaN(value) ? value : Number(value) || 0.0;
}

/**
 * NEW: Calculates the value of all products in stock (Quantity * Cost Price)
 */
async function getTotalStockValue(storeId: string, currency: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    const productsSnap = await firestoreAdmin.collection("products")
      .where("storeId", "==", storeId)
      .get();
    
    let totalValue = 0;
    productsSnap.forEach(doc => {
      const data = doc.data();
      const qty = Number(data.quantity) || 0;
      // Checks for costPrice or costPrices[currency]
      const cost = Number(data.costPrice) || Number(data.costPrices?.[currency]) || 0;
      totalValue += qty * cost;
    });
    return totalValue;
  } catch (error) { return 0; }
}

/**
 * NEW: All-Time Balance Calculation (Ignores Date Filters)
 */
async function getAllTimeBalance(storeId: string, currency: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    const [incomeSnap, salesSnap, expenseSnap] = await Promise.all([
      firestoreAdmin.collection("incomes").where("storeId", "==", storeId).where("currency", "==", currency).get(),
      firestoreAdmin.collection("sales").where("storeId", "==", storeId).where("invoiceCurrency", "==", currency).get(),
      firestoreAdmin.collection("expenses").where("storeId", "==", storeId).where("currency", "==", currency).get()
    ]);

    let totalIncomes = 0;
    incomeSnap.forEach(doc => totalIncomes += getNumericField(doc.data(), "amount"));
    
    let totalSales = 0;
    salesSnap.forEach(doc => totalSales += getNumericField(doc.data(), "totalAmount"));

    let totalExpenses = 0;
    expenseSnap.forEach(doc => totalExpenses += getNumericField(doc.data(), "amount"));

    return (totalIncomes + totalSales) - totalExpenses;
  } catch (error) { return 0; }
}

async function getSafeSumManual(collectionName: string, amountField: string, storeId: string, currency: string, startDate: Date, endDate: Date): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    const snap = await firestoreAdmin.collection(collectionName)
      .where("storeId", "==", storeId)
      .where("currency", "==", currency)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate)
      .get();
    let total = 0;
    snap.forEach(doc => total += getNumericField(doc.data(), amountField));
    return total;
  } catch (error) { return 0; }
}

async function getRunningBalanceAggregated(storeId: string, currency: string, paymentMethod: string): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    const [incomeSnap, salesSnap, expenseSnap] = await Promise.all([
      firestoreAdmin.collection("incomes").where("storeId", "==", storeId).where("currency", "==", currency).where("paymentMethod", "==", paymentMethod).get(),
      firestoreAdmin.collection("sales").where("storeId", "==", storeId).where("invoiceCurrency", "==", currency).get(),
      firestoreAdmin.collection("expenses").where("storeId", "==", storeId).where("currency", "==", currency).where("paymentMethod", "==", paymentMethod).get()
    ]);

    let incomeTotal = 0;
    incomeSnap.forEach(doc => incomeTotal += getNumericField(doc.data(), "amount"));

    let salesTotal = 0;
    const cleanTargetMethod = paymentMethod.replace(/[-\s]/g, "").toUpperCase();
    salesSnap.forEach(doc => {
      const lines = doc.data().paymentLines || [];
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

async function getIncomeExpenseTrend(storeId: string, currency: string, startDate: Date, endDate: Date): Promise<DashboardSummary["incomeExpenseTrend"]> {
  try {
    const [incomeSnap, expenseSnap] = await Promise.all([
      firestoreAdmin.collection("incomes").where("storeId", "==", storeId).where("currency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate).get(),
      firestoreAdmin.collection("expenses").where("storeId", "==", storeId).where("currency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate).get(),
    ]);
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

async function getExpenseBreakdown(storeId: string, currency: string, startDate: Date, endDate: Date): Promise<DashboardSummary["expenseBreakdown"]> {
  try {
    const expenseSnap = await firestoreAdmin.collection("expenses").where("storeId", "==", storeId).where("currency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate).get();
    const breakdownMap = new Map<string, number>();
    expenseSnap.forEach((doc) => {
      const category = doc.data().category || "Uncategorized";
      const amount = getNumericField(doc.data(), "amount");
      breakdownMap.set(category, (breakdownMap.get(category) || 0) + amount);
    });
    return Array.from(breakdownMap.entries()).map(([name, value]) => ({ name, value }));
  } catch (error) { return []; }
}

async function getRecentSalesData(storeId: string, currency: string, startDate: Date, endDate: Date) {
  try {
    const snapshot = await firestoreAdmin.collection("sales").where("storeId", "==", storeId).where("invoiceCurrency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate).orderBy("createdAt", "desc").limit(10).get();
    const countSnapshot = await firestoreAdmin.collection("sales").where("storeId", "==", storeId).where("invoiceCurrency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate).count().get();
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
    return { totalSalesCount: countSnapshot.data().count, recentSales, topSellingProducts: Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5), salesByPaymentType: Array.from(paymentMap.entries()).map(([name, value]) => ({ name, value })) };
  } catch (error: any) { return { totalSalesCount: 0, recentSales: [], topSellingProducts: [], salesByPaymentType: [] }; }
}

async function getStockOverview(storeId: string): Promise<{lowStockCount: number; stockOverview: DashboardSummary["stockOverview"]}> {
  try {
    const productsRef = firestoreAdmin.collection("products").where("storeId", "==", storeId);
    const [countSnap, overviewSnap] = await Promise.all([ productsRef.where("quantity", "<=", 10).count().get(), productsRef.where("quantity", "<=", 10).orderBy("quantity", "asc").limit(5).get() ]);
    return { lowStockCount: countSnap.data().count, stockOverview: overviewSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name, quantity: doc.data().quantity })) };
  } catch (e) { return { lowStockCount: 0, stockOverview: [] }; }
}

async function getActivityFeed(storeId: string): Promise<DashboardSummary["activityFeed"]> {
  try {
    const feedSnap = await firestoreAdmin.collection("activity_feed").where("storeId", "==", storeId).orderBy("timestamp", "desc").limit(10).get();
    return feedSnap.docs.map(doc => ({ id: doc.id, description: doc.data().description, userName: doc.data().userName, timestamp: doc.data().timestamp.toDate().toISOString() }));
  } catch (e) { return []; }
}

// -----------------------------------------------------------------------------
// MAIN LOGIC (SYNCHRONIZED WITH STOCK VALUE & ALL-TIME BALANCE)
// -----------------------------------------------------------------------------
async function generateDashboardSummary(storeId: string, currency: string, currentStart: Date, currentEnd: Date, prevStart: Date, prevEnd: Date): Promise<DashboardSummary> {
  const activeMethods = PAYMENT_METHODS[currency] || ["CASH", "BANK", "OTHER"]; // <--- FIX APPLIED HERE

  let statsDoc = await getPrecomputedStats(storeId, currency, currentStart);
  if (statsDoc && (!statsDoc.trends || statsDoc.trends.length === 0)) {
    statsDoc = null;
  }

  const [
    salesListInfo,
    salesRevenue,
    manualIncome,
    totalExpenses,
    totalBalance,      // NEW: Replacement for Today's Income display
    totalStockValue,   // NEW: Replacement for Outstanding Invoices
    newDebtsAmount,
    stockData,
    activityFeed,
    totalProducts,
    totalPayables,
    ...fallbackData 
  ] = await Promise.all([
    getRecentSalesData(storeId, currency, currentStart, currentEnd),
    getSafeSumManual("sales", "totalAmount", storeId, currency, currentStart, currentEnd),
    getSafeSumManual("incomes", "amount", storeId, currency, currentStart, currentEnd),
    getSafeSumManual("expenses", "amount", storeId, currency, currentStart, currentEnd),
    getAllTimeBalance(storeId, currency),  // NEW Calculation
    getTotalStockValue(storeId, currency), // NEW Calculation
    getSafeSumManual("debits", "amountDue", storeId, currency, currentStart, currentEnd),
    getStockOverview(storeId),
    getActivityFeed(storeId),
    firestoreAdmin.collection("products").where("storeId", "==", storeId).count().get().then(s => s.data().count),
    getSafeSumManual("purchases", "remainingAmount", storeId, currency, currentStart, currentEnd),
    
    ...(statsDoc ? [] : [
        getIncomeExpenseTrend(storeId, currency, currentStart, currentEnd),
        getExpenseBreakdown(storeId, currency, currentStart, currentEnd),
        ...activeMethods.map(method => getRunningBalanceAggregated(storeId, currency, method))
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
  const accountBalances = activeMethods.map((method, index) => ({ name: method, value: accountBalancesRaw[index] }));
  const cashBalance = accountBalances.find(a => a.name === "CASH")?.value || 0;
  const netProfit = totalIncomes - totalExpenses;

  return {
    totalBalance,    // NEW
    salesRevenue,
    manualIncome,
    totalIncomes,
    totalExpenses,
    netProfit,
    totalStockValue, // NEW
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

// API Route logic remains the same...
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
    if (!startDateStr || !endDateStr) return NextResponse.json({ error: "Dates required." }, { status: 400 });

    const currentStart = dayjs(startDateStr).startOf("day").toDate();
    const currentEnd = dayjs(endDateStr).endOf("day").toDate();
    const prevEnd = dayjs(currentStart).subtract(1, "day").endOf("day").toDate();
    const prevStart = dayjs(prevEnd).subtract(dayjs(currentEnd).diff(dayjs(currentStart), "day"), "day").startOf("day").toDate();

    const summary = await generateDashboardSummary(storeId, currency, currentStart, currentEnd, prevStart, prevEnd);
    return NextResponse.json(summary, { status: 200 });
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}