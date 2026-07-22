// File: /functions_new/src/index.ts
//
// --- ISBEDELADA CUSUB ---
// 1. (FIX) Lagu saxay TS18048 (possibly 'undefined') ee onPurchaseWriteUpdateSupplier.
// 2. (FIX) Lagu saxay TS18048 ee onSaleCreated, onDebitCreated, iyo onDebitUpdated.
// 3. (MERGE) Lagu daray logic-ga 'Store Stats' (Income/Expense/Trends) function-ka onSaleCreated.
// 4. (NEW) Lagu daray onIncomeCreated iyo onExpenseCreated (V2 syntax).
// -----------------------------------------------------------------------------

import { onSchedule } from "firebase-functions/v2/scheduler";
import { onDocumentWritten, onDocumentCreated } from "firebase-functions/v2/firestore"; // Added onDocumentCreated
import * as admin from "firebase-admin";
import dayjs from "dayjs";

admin.initializeApp();
const db = admin.firestore();

// =============================================================================
// PATTERN 1: THE SCHEDULED AGGREGATOR (UNCHANGED)
// =============================================================================
export const generateDailyReports = onSchedule({
  schedule: "every day 03:00",
  timeZone: "Africa/Mogadishu",
}, async (event: any) => { 
  
  console.log("Starting nightly aggregation...");

  const usersSnap = await db.collection("users").get();
  const storeIds = new Set<string>();
  usersSnap.forEach((doc) => {
    if (doc.data()?.storeId) storeIds.add(doc.data().storeId);
  });

  for (const storeId of storeIds) {
    console.log(`Aggregating data for store: ${storeId}`);
    try {
      const defaultStartDate = dayjs().startOf("month").startOf("day").toDate();
      const defaultEndDate = dayjs().endOf("day").toDate();
      
      // --- 2a. Run Supplier KPI aggregation ---
      const supplierStats = await aggregateSupplierStats(storeId);
      const batch = db.batch();
      for (const [id, stats] of supplierStats.entries()) {
        const ref = db.collection("suppliers").doc(id);
        batch.update(ref, { 
          totalOwed: stats.totalOwed,
          totalSpent: stats.totalSpent
        });
      }
      await batch.commit();
      console.log(`Updated supplier stats for store: ${storeId}`);

      // --- 2b. Run Product KPI aggregation ---
      const productKPIs = await aggregateProductKPIs(storeId);
      const kpiRef = db.collection("reports_cache").doc(storeId); 
      await kpiRef.set({ product_kpis: productKPIs }, { merge: true });
      console.log(`Updated product KPIs for store: ${storeId}`);
      
      // --- 2c. Run Full Reports aggregation ---
      const currencies = ["USD", "SLSH", "SOS"];
      const fullReport: any = {
        sales: {},
        finance: {},
        lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        reportRange: {
          start: defaultStartDate,
          end: defaultEndDate,
          label: "This Month",
        },
      };

      for (const currency of currencies) {
        fullReport.sales[currency] = await aggregateSalesTab(storeId, currency, defaultStartDate, defaultEndDate);
        fullReport.finance[currency] = await aggregateFinanceTab(storeId, currency, defaultStartDate, defaultEndDate);
      }
      
      await kpiRef.set(fullReport, { merge: true });
      console.log(`Generated full report for store: ${storeId}`);

    } catch (error: any) {
      console.error(`Failed to aggregate for store ${storeId}:`, error.message);
    }
  }
  console.log("Nightly aggregation complete.");
});

// =============================================================================
// PATTERN 2: THE REAL-TIME TRIGGER FUNCTIONS (EXISTING & FIXED)
// =============================================================================

export const onPurchaseWriteUpdateSupplier = onDocumentWritten("purchases/{purchaseId}", async (event: any) => { 
  const change = event.data; 
  if (!change) {
    console.log("onPurchaseWriteUpdateSupplier: No data change, exiting.");
    return;
  }
  
  const beforeData = change.before.exists ? change.before.data() : undefined;
  const afterData = change.after.exists ? change.after.data() : undefined;

  if (!beforeData && !afterData) {
    console.log("onPurchaseWriteUpdateSupplier: No data before or after, exiting.");
    return;
  }

  const supplierId = afterData?.supplierId || beforeData?.supplierId;
  const storeId = afterData?.storeId || beforeData?.storeId; 
  
  if (!supplierId || !storeId) {
    console.log("Missing supplierId or storeId, exiting.");
    return;
  }

  const purchasesSnap = await db.collection("purchases")
    .where("storeId", "==", storeId) 
    .where("supplierId", "==", supplierId)
    .get();

   let totalOwed = 0;
  let totalSpent = 0;
  purchasesSnap.forEach(doc => {
    const po = doc.data();
    if (po.status === "pending" || po.status === "partially_paid") {
      totalOwed += po.remainingAmount || 0;
    }
    if (po.status === "paid" || po.status === "partially_paid") {
      totalSpent += po.paidAmount || 0;
    }
  });

  const supplierRef = db.collection("suppliers").doc(supplierId);
  return supplierRef.update({ totalOwed, totalSpent });
});

export const onProductWriteUpdateKPIs = onDocumentWritten("products/{productId}", async (event: any) => { 
  console.log("Product written, nightly job will update KPIs.");
  return;
});

// =============================================================================
// CUSTOMER KPIs & STORE STATS (MERGED)
// =============================================================================

export const onSaleCreated = onDocumentWritten("sales/{saleId}", async (event: any) => { 
  // 1. Hubinta Data-da
  if (!event.data) {
    console.log("onSaleCreated: No event data, exiting.");
    return;
  }
  
  // Kaliya shaqee marka document cusub la abuuro (Create Only)
  if (event.data.before.exists || !event.data.after.exists) {
    return;
  }
  
  const saleData = event.data.after.data();
  if (!saleData) return;

  // --- PART A: UPDATE CUSTOMER KPI (TotalSpent) ---
  const customerId = saleData.customerId;
  const totalAmount = saleData.totalAmount || 0; 
  const currency = saleData.invoiceCurrency;

  if (customerId && customerId !== "walkin" && totalAmount > 0 && currency) {
    const customerRef = db.collection("customers").doc(customerId);
    try {
      const fieldToUpdate = `totalSpent.${currency}`;
      await customerRef.update({
        [fieldToUpdate]: admin.firestore.FieldValue.increment(totalAmount),
        'lastActive': admin.firestore.FieldValue.serverTimestamp()
      });
      console.log(`Updated totalSpent for customer ${customerId}`);
    } catch (error) {
      console.error(`Failed to update totalSpent for customer ${customerId}:`, error);
    }
  }

  // --- PART B: UPDATE STORE STATS (Financial Trends) ---
  // (Kani waa qaybtii cusbayd ee aad soo dartay)
  try {
    const promises = (saleData.paymentLines || []).map((line: any) => {
      return updateStoreStats(
        saleData.storeId, 
        saleData.invoiceCurrency, 
        Number(line.valueInInvoiceCurrency || line.amount), 
        'INCOME', 
        line.method, 
        saleData.createdAt
      );
    });
    await Promise.all(promises);
    console.log(`Updated Store Stats for Sale: ${event.params.saleId}`);
  } catch (error) {
    console.error(`Failed to update store stats for Sale ${event.params.saleId}:`, error);
  }
});

export const onDebitCreated = onDocumentWritten("debits/{debitId}", async (event: any) => { 
  if (!event.data) return;
  
  // Create only
  if (event.data.before.exists || !event.data.after.exists) return;

  const debitData = event.data.after.data();
  if (!debitData) return;

  const customerId = debitData.customerId;
  const amountOwed = debitData.amount || 0;
  const currency = debitData.currency;

  if (!customerId || customerId === "walkin" || amountOwed === 0 || !currency) return;

  const customerRef = db.collection("customers").doc(customerId);

  try {
    const fieldToUpdate = `totalOwed.${currency}`;
    await customerRef.update({
      [fieldToUpdate]: admin.firestore.FieldValue.increment(amountOwed)
    });
  } catch (error) {
    console.error(`Failed to update totalOwed for customer ${customerId}:`, error);
  }
});

export const onDebitUpdated = onDocumentWritten("debits/{debitId}", async (event: any) => { 
  if (!event.data || !event.data.before.exists || !event.data.after.exists) return;

  const beforeData = event.data.before.data();
  const afterData = event.data.after.data();

  if (!beforeData || !afterData) return;

  const justPaid = beforeData.status !== 'paid' && afterData.status === 'paid';
  const justVoided = beforeData.status !== 'voided' && afterData.status === 'voided';
  
  if (!justPaid && !justVoided) return;

  const customerId = afterData.customerId;
  const amount = afterData.amount || 0;
  const currency = afterData.currency;
  
  const amountToDecrease = -amount;

  if (!customerId || customerId === "walkin" || amount === 0 || !currency) return;
  
  const customerRef = db.collection("customers").doc(customerId);

  try {
    const fieldToUpdate = `totalOwed.${currency}`;
    await customerRef.update({
      [fieldToUpdate]: admin.firestore.FieldValue.increment(amountToDecrease)
    });
  } catch (error) {
    console.error(`Failed to decrease totalOwed for customer ${customerId}:`, error);
  }
});

// =============================================================================
// *** CUSUB: INCOME & EXPENSE TRIGGERS (V2 SYNTAX) ***
// =============================================================================

export const onIncomeCreated = onDocumentCreated("incomes/{incomeId}", async (event: any) => {
  const income = event.data?.data();
  if (!income) return;
  
  try {
    await updateStoreStats(income.storeId, income.currency, income.amount, 'INCOME', income.paymentMethod, income.createdAt);
    console.log(`Updated Store Stats for Income: ${event.params.incomeId}`);
  } catch (e) {
    console.error("Error updating stats for income", e);
  }
});

export const onExpenseCreated = onDocumentCreated("expenses/{expenseId}", async (event: any) => {
  const expense = event.data?.data();
  if (!expense) return;

  try {
    await updateStoreStats(expense.storeId, expense.currency, expense.amount, 'EXPENSE', expense.paymentMethod, expense.createdAt);
    console.log(`Updated Store Stats for Expense: ${event.params.expenseId}`);
  } catch (e) {
    console.error("Error updating stats for expense", e);
  }
});


// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

// *** CUSUB: HELPER FOR FINANCIAL STATS ***
async function updateStoreStats(storeId: string, currency: string, amount: number, type: 'INCOME' | 'EXPENSE', paymentMethod: string, timestamp: any) {
  // Hubi in timestamp uu jiro, haddii kale isticmaal 'now'
  const date = timestamp ? timestamp.toDate() : new Date();
  const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const dayKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
   
  const statsRef = db.collection("store_stats").doc(`${storeId}_${currency}_${monthKey}`);

  return db.runTransaction(async (transaction) => {
    const doc = await transaction.get(statsRef);
    const data = doc.exists ? doc.data() : { balances: {}, trends: [] };

    // 1. Update Payment Method Balances
    const method = (paymentMethod || "OTHER").toUpperCase().replace(/[-\s]/g, "");
    // Use optional chaining carefully inside transaction reads
    const currentBalances = data?.balances || {};
    const currentMethodBalance = currentBalances[method] || 0;
    const newBalance = type === 'INCOME' ? currentMethodBalance + amount : currentMethodBalance - amount;

    // 2. Update Daily Trends
    let trends = data?.trends || [];
    let dayEntryIndex = trends.findIndex((t: any) => t.date === dayKey);
    
    // Haddii maalinku aanu jirin, samee mid cusub
    if (dayEntryIndex === -1) {
      trends.push({ date: dayKey, income: 0, expense: 0 });
      dayEntryIndex = trends.length - 1;
    }

    if (type === 'INCOME') trends[dayEntryIndex].income += amount;
    else trends[dayEntryIndex].expense += amount;

    // Sort trends by date
    trends.sort((a: any, b: any) => a.date.localeCompare(b.date));

    transaction.set(statsRef, {
      balances: { ...currentBalances, [method]: newBalance },
      trends: trends,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  });
}

// (Helpers-kii hore way sii jirayaan)
async function aggregateSupplierStats(storeId: string) {
  const purchasesSnap = await db.collection("purchases")
    .where("storeId", "==", storeId).get();
  
  const statsMap = new Map<string, { totalOwed: number, totalSpent: number }>();

  purchasesSnap.forEach(doc => {
    const po = doc.data();
    if (!po.supplierId) return;
    const stats = statsMap.get(po.supplierId) || { totalOwed: 0, totalSpent: 0 };
    if (po.status === "pending" || po.status === "partially_paid") {
      stats.totalOwed += po.remainingAmount || 0;
    }
    if (po.status === "paid" || po.status === "partially_paid") {
      stats.totalSpent += po.paidAmount || 0;
    }
    statsMap.set(po.supplierId, stats);
  });
  return statsMap;
}
async function aggregateProductKPIs(storeId: string) {
  const productsSnap = await db.collection("products")
    .where("storeId", "==", storeId).get();

  const kpis = {
    totalProducts: 0,
    lowStock: 0,
    outOfStock: 0,
    stockValueMap: new Map<string, number>(),
  };

  productsSnap.forEach(doc => {
    const product = doc.data();
    kpis.totalProducts++;
    const qty = product.quantity || 0;
    if (qty <= 0) kpis.outOfStock++;
  else if (qty <= (product.lowStockThreshold || 5)) kpis.lowStock++;
    const costPrices = product.costPrices || {};
    for (const currency in costPrices) {
      const cost = costPrices[currency] || 0;
      const value = cost * qty;
      kpis.stockValueMap.set(currency, (kpis.stockValueMap.get(currency) || 0) + value);
 }
  });

  return {
    ...kpis,
    stockValueMap: Object.fromEntries(kpis.stockValueMap), 
  };
}
async function aggregateSalesTab(storeId: string, currency: string, startDate: Date, endDate: Date) {
  return {
    kpis: [{ title: "Total Sales", value: 0, format: "currency" }],
    charts: { salesTrend: [] },
    tables: { topProducts: [] },
  };
}
async function aggregateFinanceTab(storeId: string, currency: string, startDate: Date, endDate: Date) {
  return {
    kpis: [{ title: "Total Revenue", value: 0, format: "currency" }],
    charts: {},
    tables: {},
  };
}