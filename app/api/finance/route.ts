// -----------------------------------------------------------------------------
// File: app/api/finance/route.ts
// -----------------------------------------------------------------------------
import { NextResponse, NextRequest } from "next/server";
import { DocumentData, Timestamp, QueryDocumentSnapshot, FieldValue, Query } from "firebase-admin/firestore";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import dayjs from "dayjs";

// --- CONFIGURATION ---
const CACHE_DURATION_MINUTES = 15; // Refresh data every 15 mins (unless date changes)

// -----------------------------------------------------------------------------
// Type Declarations
// -----------------------------------------------------------------------------

interface Transaction {
  id: string;
  amount: number;
  date: string;
  category: string;
  paymentMethod: string;
  notes?: string;
}

interface BreakdownItem {
  name: string;
  value: number;
}

interface BalanceItem {
  method: string;
  amount: number;
}

export interface FinanceOverviewData {
  kpis: {
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    outstandingInvoices: number;
    payables: number;
    accounts: BalanceItem[]; 
  };
  incomeExpenseTrend: { date: string; income: number; expense: number }[];
}

export interface FinanceIncomeData { totalIncome: number; incomeByCategory: BreakdownItem[]; incomeByMethod: BreakdownItem[]; recentIncomes: Transaction[]; }
export interface FinanceExpensesData { totalExpenses: number; expensesByCategory: BreakdownItem[]; expensesByMethod: BreakdownItem[]; recentExpenses: Transaction[]; }
export interface FinancePaymentsData { 
  accounts: BalanceItem[];
}
export interface FinanceCashFlowData { startingBalance: number; cashFlowTrend: any[]; }
export interface FinanceReportsData { pnl: any; topDebtors: any[]; topIncomeSources: any[]; topExpenseCategories: any[]; }

// -----------------------------------------------------------------------------
// Utility Functions (Business Logic)
// -----------------------------------------------------------------------------

function getNumericField(data: DocumentData, field: string): number {
  const value = data[field];
  return typeof value === "number" && !isNaN(value) ? value : 0.0;
}

function docToTransaction(doc: QueryDocumentSnapshot): Transaction {
  const data = doc.data();
  // Handle different date field names (createdAt vs date)
  const dateObj = data.createdAt || data.date;
  const dateStr = dateObj ? (dateObj as Timestamp).toDate().toISOString() : new Date().toISOString();

  return {
    id: doc.id,
    amount: getNumericField(data, "amount"),
    date: dateStr,
    category: data.category || "Uncategorized",
    paymentMethod: data.paymentMethod || "Unknown",
    notes: data.description || data.notes || "",
  };
}

/**
 * [NEW] Get Dynamic Balances (All Time)
 * Scans all incomes and expenses for the store/currency, groups them by Method,
 * and calculates the running balance (Income - Expense).
 */
async function getDynamicBalances(storeId: string, currency: string, branchId?: string | null): Promise<BalanceItem[]> {
  if (!firestoreAdmin) return [];

  const balances = new Map<string, number>();

  // Helper to process collections
  const processCollection = async (colName: string, isIncome: boolean) => {
    try {
      let q: Query = firestoreAdmin.collection(colName)
        .where("storeId", "==", storeId)
        .where("currency", "==", currency);
        // NO Date Filter: We want All Time "Cash on Hand"
      
      if (branchId && branchId !== "all") {
        q = q.where("branchId", "==", branchId);
      }

      const snap = await q.get();
      snap.forEach(doc => {
        const data = doc.data();
        const method = data.paymentMethod || "Unknown";
        const amount = getNumericField(data, "amount");
        
        const current = balances.get(method) || 0;
        balances.set(method, isIncome ? current + amount : current - amount);
      });
    } catch (e) {
      console.warn(`Error processing balance for ${colName}`, e);
    }
  };

  await Promise.all([
    processCollection("incomes", true),
    processCollection("expenses", false)
  ]);

  // Convert Map to Array and Sort
  return Array.from(balances.entries())
    .map(([method, amount]) => ({ method, amount }))
    .sort((a, b) => b.amount - a.amount); // Highest balance first
}

async function getAggregateSum(
  collectionName: string,
  amountField: string,
  storeId: string,
  currency: string,
  startDate: Date,
  endDate: Date,
  branchId?: string | null
): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    let q: Query = firestoreAdmin.collection(collectionName)
      .where("storeId", "==", storeId)
      .where("currency", "==", currency)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate);

    if (branchId && branchId !== "all") {
      q = q.where("branchId", "==", branchId);
    }

  const snap = await q.get();
        let total = 0;
        snap.forEach((doc) => {
          const data = doc.data();
          // CRITICAL V2 FIX: Prevent double-counting Debt Collections AND Sales Revenue
          if (collectionName === "incomes") {
            const cat = String(data.category || "").trim().toLowerCase();
            if (["debt collection", "debt payment", "sales revenue", "refund reversal"].includes(cat)) return;
          }
          total += getNumericField(data, amountField);
        });
        return total;
      } catch (error) { return 0; }
    }

    // FIX PROBLEM 2: Helper to Get Cost of Goods Sold (COGS) for Finance API
    async function getFinanceCOGS(storeId: string, currency: string, startDate: Date, endDate: Date, branchId?: string | null): Promise<number> {
      if (!firestoreAdmin) return 0;
      try {
        let q: Query = firestoreAdmin.collection("sales")
          .where("storeId", "==", storeId)
          .where("invoiceCurrency", "==", currency)
          .where("createdAt", ">=", startDate)
          .where("createdAt", "<=", endDate)
          .where("paymentStatus", "in", ["paid", "partial"]);
        if (branchId && branchId !== "all") {
          q = q.where("branchId", "==", branchId);
        }
        const snap = await q.get();
        let cogs = 0;
        snap.forEach(doc => {
          (doc.data().items || []).forEach((item: any) => {
             cogs += (item.quantity || 0) * (item.costPrice || 0);
          });
        });
        return cogs;
      } catch (error) { return 0; }
    }

async function getTotalPayables(storeId: string, currency: string, branchId?: string | null): Promise<number> {
  if (!firestoreAdmin) return 0;
  try {
    let q: Query = firestoreAdmin.collection("purchases")
      .where("storeId", "==", storeId)
      .where("currency", "==", currency)
      .where("status", "!=", "paid");

    if (branchId && branchId !== "all") {
      q = q.where("warehouseId", "==", branchId); // Purchases use warehouseId
    }

    const snap = await q.get();
    let total = 0;
    snap.forEach((doc) => total += getNumericField(doc.data(), "remainingAmount"));
    return total;
  } catch (e) { return 0; }
}

async function getIncomeExpenseTrend(
  storeId: string,
  currency: string,
  startDate: Date,
  endDate: Date,
  branchId?: string | null
): Promise<{ date: string; income: number; expense: number }[]> {
  if (!firestoreAdmin) return [];
  
  const getData = async (col: string) => {
    const map = new Map<string, number>();
    let q: Query = firestoreAdmin.collection(col)
      .where("storeId", "==", storeId)
      .where("currency", "==", currency)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate);
      
    if (branchId && branchId !== "all") {
      q = q.where("branchId", "==", branchId);
    }

    const s = await q.get();
    s.forEach(d => {
      const date = dayjs((d.data().createdAt as Timestamp).toDate()).format("YYYY-MM-DD");
      map.set(date, (map.get(date) || 0) + getNumericField(d.data(), "amount"));
    });
    return map;
  };

  const [inc, exp] = await Promise.all([getData("incomes"), getData("expenses")]);
  const diff = dayjs(endDate).diff(dayjs(startDate), "day");
  const res = [];
  
  for (let i = 0; i <= diff; i++) {
    const d = dayjs(startDate).add(i, "day").format("YYYY-MM-DD");
    res.push({
      date: dayjs(d).format("MMM D"),
      income: inc.get(d) || 0,
      expense: exp.get(d) || 0
    });
  }
  return res;
}

// Helpers for other tabs
async function getPaginatedCollection(col: string, storeId: string, currency: string, start: Date, end: Date, limit: number = 20, branchId?: string | null) {
  let q: Query = firestoreAdmin!.collection(col)
    .where("storeId", "==", storeId)
    .where("currency", "==", currency)
    .where("createdAt", ">=", start)
    .where("createdAt", "<=", end);

  if (branchId && branchId !== "all") {
    q = q.where("branchId", "==", branchId);
  }

  const s = await q.orderBy("createdAt", "desc").limit(limit).get();
  return s.docs.map(docToTransaction);
}

async function getBreakdown(col: string, field: string, storeId: string, currency: string, start: Date, end: Date, branchId?: string | null, amountField: string = "amount") {
  const map = new Map<string, number>();
  let q: Query = firestoreAdmin!.collection(col)
    .where("storeId", "==", storeId)
    .where("currency", "==", currency)
    .where("createdAt", ">=", start)
    .where("createdAt", "<=", end);

  if (branchId && branchId !== "all") {
    q = q.where("branchId", "==", branchId);
  }

  const s = await q.get();
  s.forEach(d => {
    const key = d.data()[field] || "Uncategorized";
    map.set(key, (map.get(key) || 0) + getNumericField(d.data(), amountField));
  });
  return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

// -----------------------------------------------------------------------------
// TAB LOGIC (The Expensive Calculation Functions)
// -----------------------------------------------------------------------------

async function getFinanceOverview(storeId: string, currency: string, startDate: Date, endDate: Date, branchId?: string | null): Promise<FinanceOverviewData> {
      const [
        manualIncome, totalExpenses, outstandingInvoices, incomeExpenseTrend, payables, accounts, salesRevenue, totalCOGS
      ] = await Promise.all([
        getAggregateSum("incomes", "amount", storeId, currency, startDate, endDate, branchId),
        getAggregateSum("expenses", "amount", storeId, currency, startDate, endDate, branchId),
        getAggregateSum("debits", "amountDue", storeId, currency, startDate, endDate, branchId),
        getIncomeExpenseTrend(storeId, currency, startDate, endDate, branchId),
        getTotalPayables(storeId, currency, branchId),
        getDynamicBalances(storeId, currency, branchId), 
        
        // Fetch Sales Revenue
        firestoreAdmin.collection("sales").where("storeId", "==", storeId).where("invoiceCurrency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate).where("paymentStatus", "in", ["paid", "partial"]).get().then(snap => { let rev = 0; snap.forEach(doc => { if (branchId && branchId !== "all" && doc.data().branchId !== branchId) return; rev += getNumericField(doc.data(), "totalAmount"); }); return rev; }).catch(() => 0),
        
        // Fetch COGS
        getFinanceCOGS(storeId, currency, startDate, endDate, branchId)
      ]);

      const totalIncome = manualIncome + salesRevenue;
      const grossProfit = salesRevenue - totalCOGS;
      const netProfit = grossProfit + manualIncome - totalExpenses;

      return {
        kpis: {
          totalIncome, totalExpenses, netProfit,
          outstandingInvoices, payables,
          accounts 
        },
        incomeExpenseTrend
      };
    }

async function getPaymentsData(storeId: string, currency: string, startDate: Date, endDate: Date, branchId?: string | null): Promise<FinancePaymentsData> {
  const accounts = await getDynamicBalances(storeId, currency, branchId);
  return {
    accounts
  };
}

// -----------------------------------------------------------------------------
// API ROUTE (With Caching)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Server Error" }, { status: 500 });

  try {
    // 1. Authentication
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const token = authHeader.split("Bearer ")[1];
    const decoded = await authAdmin.verifyIdToken(token);
    const userDoc = await firestoreAdmin.collection("users").doc(decoded.uid).get();
    
    if (!userDoc.exists || !userDoc.data()?.storeId) return NextResponse.json({ error: "No Store" }, { status: 403 });
    const storeId = userDoc.data()!.storeId;

    // 2. Parse Parameters
    const { searchParams } = new URL(request.url);
    const tab = searchParams.get("tab") || "Overview";
    const currency = searchParams.get("currency") || "USD";
    const branchId = searchParams.get("branchId"); // <-- NEW PARAM
    const startDateStr = searchParams.get("startDate");
    const endDateStr = searchParams.get("endDate");
    const forceRefresh = searchParams.get("refresh") === "true"; // Allow manual refresh

    if (!startDateStr || !endDateStr) return NextResponse.json({ error: "Missing Dates" }, { status: 400 });

    const startDate = dayjs(startDateStr).startOf("day").toDate();
    const endDate = dayjs(endDateStr).endOf("day").toDate();

    // -------------------------------------------------------------------------
    // 🛡️ CACHE LOGIC STARTS HERE
    // -------------------------------------------------------------------------

    // Unique Key for this specific view (Store + Tab + Currency + Branch)
    const safeTabName = tab.replace(/\s+/g, '_');
    const cacheDocId = branchId && branchId !== "all" 
      ? `${storeId}_${safeTabName}_${currency}_${branchId}`
      : `${storeId}_${safeTabName}_${currency}`;
    const cacheRef = firestoreAdmin.collection("finance_cache").doc(cacheDocId);

    if (!forceRefresh) {
        const cacheDoc = await cacheRef.get();
        if (cacheDoc.exists) {
            const cacheData = cacheDoc.data();
            const lastUpdate = cacheData?.updatedAt?.toDate();
            const now = new Date();
            const diffMinutes = (now.getTime() - lastUpdate.getTime()) / 60000;

            // Check validity: Freshness AND Date Range Match
            if (
                diffMinutes < CACHE_DURATION_MINUTES && 
                cacheData?.dateRange?.start === startDateStr &&
                cacheData?.dateRange?.end === endDateStr
            ) {
                console.log(`[Finance API] 🟢 CACHE HIT (${tab}) - Saving Reads`);
                return NextResponse.json(cacheData?.data, { status: 200 });
            }
        }
    }

    // -------------------------------------------------------------------------
    // 🔴 CACHE MISS - Perform Expensive Calculation
    // -------------------------------------------------------------------------
    console.log(`[Finance API] 🔴 CACHE MISS (${tab}) - Generating Data`);

    let data;
    switch (tab) {
      case "Overview":
        data = { overview: await getFinanceOverview(storeId, currency, startDate, endDate, branchId) };
        break;
      case "Income": {
        const manualInc = await getAggregateSum("incomes", "amount", storeId, currency, startDate, endDate, branchId);
        const salesRev = await firestoreAdmin.collection("sales")
          .where("storeId", "==", storeId).where("invoiceCurrency", "==", currency)
          .where("createdAt", ">=", startDate).where("createdAt", "<=", endDate)
          .where("paymentStatus", "in", ["paid", "partial"]).get()
          .then(snap => { let rev = 0; snap.forEach(doc => { if (branchId && branchId !== "all" && doc.data().branchId !== branchId) return; rev += getNumericField(doc.data(), "totalAmount"); }); return rev; })
          .catch(() => 0);
        data = {
          income: {
            totalIncome: manualInc + salesRev, // now matches Overview's definition exactly
            incomeByCategory: await getBreakdown("incomes", "category", storeId, currency, startDate, endDate, branchId),
            incomeByMethod: await getBreakdown("incomes", "paymentMethod", storeId, currency, startDate, endDate, branchId),
            recentIncomes: await getPaginatedCollection("incomes", storeId, currency, startDate, endDate, 20, branchId),
          }
        };
        break;
      }
      case "Expenses":
        data = {
          expenses: {
            totalExpenses: await getAggregateSum("expenses", "amount", storeId, currency, startDate, endDate, branchId),
            expensesByCategory: await getBreakdown("expenses", "category", storeId, currency, startDate, endDate, branchId),
            expensesByMethod: await getBreakdown("expenses", "paymentMethod", storeId, currency, startDate, endDate, branchId),
            recentExpenses: await getPaginatedCollection("expenses", storeId, currency, startDate, endDate, 20, branchId),
          }
        };
        break;
      case "Payments & Currencies":
        data = { payments: await getPaymentsData(storeId, currency, startDate, endDate, branchId) };
        break;
      case "Cash Flow":
        const trend = await getIncomeExpenseTrend(storeId, currency, startDate, endDate, branchId);
        data = {
          cashFlow: {
            startingBalance: 0, 
            cashFlowTrend: trend.map(d => ({ ...d, netFlow: d.income - d.expense }))
          }
        };
        break;
    case "Reports":
            const [manInc, exp, cogs, sRev] = await Promise.all([
                 getAggregateSum("incomes", "amount", storeId, currency, startDate, endDate, branchId),
                 getAggregateSum("expenses", "amount", storeId, currency, startDate, endDate, branchId),
                 getFinanceCOGS(storeId, currency, startDate, endDate, branchId),
                 firestoreAdmin.collection("sales").where("storeId", "==", storeId).where("invoiceCurrency", "==", currency).where("createdAt", ">=", startDate).where("createdAt", "<=", endDate).where("paymentStatus", "in", ["paid", "partial"]).get().then(snap => { let rev = 0; snap.forEach(doc => { if (branchId && branchId !== "all" && doc.data().branchId !== branchId) return; rev += getNumericField(doc.data(), "totalAmount"); }); return rev; }).catch(() => 0)
            ]);
            
            const inc = manInc + sRev;
            const gross = sRev - cogs;
            
            data = {
              reports: {
                pnl: { totalIncome: inc, totalExpenses: exp, netProfit: gross + manInc - exp },
            topDebtors: await getBreakdown("debits", "clientName", storeId, currency, startDate, endDate, branchId, "amountDue"),
            topIncomeSources: await getBreakdown("incomes", "category", storeId, currency, startDate, endDate, branchId),
            topExpenseCategories: await getBreakdown("expenses", "category", storeId, currency, startDate, endDate, branchId),
          }
        };
        break;
      default:
        return NextResponse.json({ error: "Invalid Tab" }, { status: 400 });
    }

    // -------------------------------------------------------------------------
    // 💾 SAVE TO CACHE
    // -------------------------------------------------------------------------
   await cacheRef.set({
        data: data,
        storeId,
        updatedAt: FieldValue.serverTimestamp(),
        // We save the date range so we know if the cache is valid for the next request
        dateRange: {
            start: startDateStr,
            end: endDateStr
        }
    });

    return NextResponse.json(data, { status: 200 });

  } catch (error: any) {
    console.error(`[Finance API Error]`, error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}