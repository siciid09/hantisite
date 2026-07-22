// File: app/api/returns/route.ts
//
// --- OPTIMIZATIONS INCLUDED ---
// 1. (COST) Uses 'AggregateField.sum()' for Dashboard KPIs (1 Read).
// 2. (CACHE) Clears reports/finance cache when a refund is created.
// 3. (LOGIC) Logic handles V2 inventory restock and V2 ledger transactions.
// 4. (DEBUG) Returns the Index Link if missing.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue, Timestamp, Query, AggregateField } from "firebase-admin/firestore";
import dayjs from "dayjs";
import { z } from "zod";

// --- Schema for POST validation ---
const ReturnSchema = z.object({
  originalSaleId: z.string().min(1),
  itemsToReturn: z.array(z.object({
    productId: z.string(),
    productName: z.string(),
    quantity: z.number().int().nonnegative(),
    pricePerUnit: z.number().nonnegative(),
  })).min(1),
  reason: z.string().min(3),
  refundAmount: z.number().nonnegative(),
  refundCurrency: z.string().min(1),
  refundMethod: z.string().min(1),
  status: z.enum(['pending', 'approved', 'processed', 'rejected']).optional(),
});

// --- Helper: Clear Reports Cache ---
// Helper: Sanitize field names used in dynamic Firestore paths
function sanitizeStatsKey(key: string): string {
  return String(key).replace(/[.\/\[\]#$]/g, "_");
}

// --- Helper: Clear Reports Cache ---
async function clearReportsCache(storeId: string) {
  try {
    const db = firestoreAdmin;
    const [reportsSnap, financeSnap] = await Promise.all([
      db.collection("reports_cache").where("storeId", "==", storeId).get(),
      db.collection("finance_cache").where("storeId", "==", storeId).get(),
    ]);
    const batch = db.batch();
    reportsSnap.forEach(d => batch.delete(d.ref));
    financeSnap.forEach(d => batch.delete(d.ref));
    await batch.commit();
  } catch (error) {
    console.warn(`[Cache] Failed to clear cache`, error);
  }
}

// --- Helper: checkAuth ---
async function checkAuth(
  request: NextRequest,
  allowedRoles: ('admin' | 'manager' | 'user')[]
) {
  if (!authAdmin) throw new Error("Auth Admin is not initialized.");
  if (!firestoreAdmin) throw new Error("Firestore Admin is not initialized.");

  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split("Bearer ")[1];
  if (!token) throw new Error("Unauthorized: No token provided.");
  
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();

  if (!userDoc.exists) {
    throw new Error("Unauthorized: User data not found.");
  }
  
  const userData = userDoc.data();
  const storeId = userData?.storeId;
  const role = userData?.role; 
  if (!storeId) throw new Error("Unauthorized: User has no store.");
  
  if (!role || !allowedRoles.includes(role)) {
    throw new Error("Forbidden: You do not have permission to perform this action.");
  }
  
  return { 
    uid, 
    storeId, 
    role, 
    userName: userData?.name || "System User" 
  };
}

// =============================================================================
// 🚀 POST - Create New Return
// =============================================================================
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Internal server error: Admin SDK not configured." }, { status: 500 });
  }
  const db = firestoreAdmin;

  try {
    const { uid, storeId, userName } = await checkAuth(request, ['admin', 'manager']);
    const body = await request.json();
    const validation = ReturnSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: "Invalid data.", issues: validation.error.issues }, { status: 400 });
    }
    const { originalSaleId, itemsToReturn, reason, refundAmount, refundCurrency, refundMethod } = validation.data;
    
    const newReturn = await db.runTransaction(async (transaction) => {
      // 1. READ: Sale Data
      const originalSaleRef = db.collection("sales").doc(originalSaleId);
      const saleDoc = await transaction.get(originalSaleRef);
      if (!saleDoc.exists || saleDoc.data()?.storeId !== storeId) {
        throw new Error("Original sale not found or does not belong to your store.");
      }
      const saleData = saleDoc.data() as any;
      if (saleData.status === 'refunded' || saleData.status === 'voided') throw new Error("Already refunded/voided.");
      if (saleData.paymentStatus === 'unpaid') throw new Error("Cannot refund unpaid sale.");
      if (saleData.totalPaid < refundAmount) throw new Error(`Refund amount (${refundAmount}) exceeds total paid.`);
      const saleCurrency = saleData.invoiceCurrency || saleData.currency;
      if (saleCurrency && saleCurrency !== refundCurrency) {
        throw new Error(`Refund currency (${refundCurrency}) does not match sale currency (${saleCurrency}).`);
      }

     // Guard: every returned item must have actually been part of this sale,
      // and cumulative returns (this request + prior ones) can't exceed what was sold.
      const priorReturnsSnap = await transaction.get(
        db.collection("returns").where("originalSaleId", "==", originalSaleId)
      );
      const alreadyReturned: Record<string, number> = {};
      priorReturnsSnap.forEach(doc => {
        (doc.data().itemsReturned || []).forEach((it: any) => {
          alreadyReturned[it.productId] = (alreadyReturned[it.productId] || 0) + (it.quantity || 0);
        });
      });
      for (const it of itemsToReturn) {
        const soldItem = (saleData.items || []).find((s: any) => s.productId === it.productId);
        if (!soldItem) throw new Error(`${it.productName} was not part of this sale.`);
        const soldQty = Number(soldItem.quantity) || 0;
        const priorQty = alreadyReturned[it.productId] || 0;
        if (priorQty + it.quantity > soldQty) {
          throw new Error(`Cannot return ${it.quantity} of ${it.productName}; only ${soldQty - priorQty} eligible.`);
        }
      }

      // 2. READ: Outstanding Debts
      const debitQuery = db.collection("debits").where("relatedSaleId", "==", originalSaleId).where("isPaid", "==", false);
      const debitSnapshot = await transaction.get(debitQuery);
      
      // 3. READ: V2 Local Stock Levels
      const locationId = saleData.branchId || 'main';
      const stockRefsToFetch = [];
      for (const item of itemsToReturn) {
         if (item.productId && !item.productId.startsWith("manual_")) {
           stockRefsToFetch.push({ 
             ref: db.collection("stock_levels").doc(`${storeId}_${locationId}_${item.productId}`), 
             item: item 
           });
         }
      }
      const stockDocs = await Promise.all(stockRefsToFetch.map(s => transaction.get(s.ref)));
      
      // --- WRITE PHASE BEGINS ---
      const createdAt = Timestamp.now();
      const newTotalPaid = saleData.totalPaid - refundAmount;
      // Refunding must reduce the sale's recognized revenue too, otherwise
      // the debt calculation flips sign and looks like the customer still owes.
      const newTotalAmount = (saleData.totalAmount || 0) - refundAmount;
      const newDebtAmount = Math.max(newTotalAmount - newTotalPaid, 0);
      const isFullRefund = newTotalPaid <= 0.01;
      const newReturnRef = db.collection("returns").doc();

      // 4. Update Original Sale — only fully mark 'refunded' on a full refund,
      // so a partial return doesn't permanently block further partial returns.
      transaction.update(originalSaleRef, {
        totalAmount: newTotalAmount,
        totalPaid: newTotalPaid,
        debtAmount: newDebtAmount,
        paymentStatus: isFullRefund ? 'refunded' : 'partially_refunded',
        status: isFullRefund ? 'refunded' : saleData.status,
        lastUpdated: createdAt, relatedReturnIds: FieldValue.arrayUnion(newReturnRef.id),
      });

      // 5. Restock V2 Local Inventory & Write Ledger
      for (let i = 0; i < stockDocs.length; i++) {
        const sDoc = stockDocs[i];
        const { ref, item } = stockRefsToFetch[i];
        const currentQty = sDoc.exists ? (Number((sDoc.data() as any)?.quantity) || 0) : 0;

         // Update branch stock
        transaction.set(ref, { quantity: FieldValue.increment(item.quantity || 0), updatedAt: Timestamp.now() }, { merge: true });
        transaction.update(db.collection("products").doc(item.productId), { quantity: FieldValue.increment(item.quantity || 0) });
        
        // Write to immutable ledger
        const ledgerRef = db.collection("inventory_transactions").doc();
        transaction.set(ledgerRef, {
            storeId, locationId, productId: item.productId, productName: item.productName,
            type: "sale_return", referenceId: newReturnRef.id, referenceDoc: "returns",
            change: item.quantity, oldQuantity: currentQty, newQuantity: currentQty + (item.quantity || 0),
            reason: reason || `Return for Sale ${saleData.invoiceId || originalSaleId}`,
            timestamp: createdAt, userId: uid, userName
        });
      }
      
      // 6. Save the Return Document
      const newReturnData = {
        id: newReturnRef.id, storeId, branchId: saleData.branchId || 'main', uid, processedByUserName: userName, originalSaleId,
        invoiceId: saleData.invoiceId, customerId: saleData.customerId, customerName: saleData.customerName,
        itemsReturned: itemsToReturn, reason, refundAmount, refundCurrency, refundMethod,
        status: validation.data.status || 'processed', createdAt: createdAt,
      };
      transaction.set(newReturnRef, newReturnData);

      // 7. Write Financial Expense (uses 'paymentMethod' to match every other
      // expense record — 'method' was a different key that broke by-method reports)
      if (refundAmount > 0) {
        const expenseRef = db.collection("expenses").doc();
        transaction.set(expenseRef, {
          storeId, branchId: saleData.branchId || 'main', uid, relatedSaleId: originalSaleId, relatedReturnId: newReturnRef.id,
          amount: refundAmount, currency: refundCurrency, paymentMethod: refundMethod,
          description: `Refund for Sale ${saleData.invoiceId || originalSaleId}`, category: "Sales Refund", createdAt: createdAt,
        });

        // Keep store_stats.totalExpenses in sync with this refund
        const statsMonthKey = dayjs(createdAt.toDate()).format("YYYY-MM");
        const statsRef = db.collection("store_stats").doc(`${storeId}_${refundCurrency}_${statsMonthKey}`);
        transaction.set(statsRef, {
          totalExpenses: FieldValue.increment(refundAmount),
          [`expensesByType.${sanitizeStatsKey(refundMethod)}`]: FieldValue.increment(refundAmount),
          [`expensesByCategory.Sales Refund`]: FieldValue.increment(refundAmount),
          storeId, currency: refundCurrency
        }, { merge: true });
      }
      
      // 8. Update / Void Debts — apply the refund across every linked unpaid
      // debt, not just the first match, so multi-debt sales stay accurate.
      let remainingRefundToApply = refundAmount;
      for (const debitDoc of debitSnapshot.docs) {
        if (remainingRefundToApply <= 0) break;
        const currentData = debitDoc.data();
        const currentDue = currentData.amountDue || 0;
        const applied = Math.min(currentDue, remainingRefundToApply);
        const newDue = currentDue - applied;
        transaction.update(debitDoc.ref, {
          amountDue: FieldValue.increment(-applied), status: newDue <= 0.01 ? 'paid' : 'partial',
          isPaid: newDue <= 0.01, lastUpdated: createdAt,
        });
        remainingRefundToApply -= applied;
      }

      // 9. Update Customer Ledger (CRITICAL FIX)
      if (saleData.customerId && saleData.customerId !== "walkin" && saleData.customerId !== "walk-in") {
        const custRef = db.collection("customers").doc(saleData.customerId);
        transaction.set(custRef, {
          [`totalSpent.${saleData.invoiceCurrency || refundCurrency}`]: FieldValue.increment(-refundAmount)
        }, { merge: true });
      }

      return newReturnData;
    }); 

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true, data: newReturn }, { status: 201 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// 📊 GET - Fetch Returns
// =============================================================================
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Internal server error: Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId } = await checkAuth(request, ['admin', 'manager', 'user']);
    const { searchParams } = new URL(request.url);
    const view = searchParams.get("view");
    const currency = searchParams.get("currency") || "USD";
    const startDate = dayjs(searchParams.get("startDate") || dayjs().startOf("month")).startOf("day").toDate();
    const endDate = dayjs(searchParams.get("endDate") || dayjs().endOf("month")).endOf("day").toDate();
    const status = searchParams.get("status");
    const branchId = searchParams.get("branchId"); 
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 10;

    let baseQuery: Query = firestoreAdmin.collection("returns")
      .where("storeId", "==", storeId)
      .where("refundCurrency", "==", currency)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate);

    // <-- NEW: Filter Returns List and Dashboard by Branch
    if (branchId && branchId !== "all") {
      baseQuery = baseQuery.where("branchId", "==", branchId);
    }

    if (status) {
      baseQuery = baseQuery.where("status", "==", status);
    }
    
    // 🚀 DASHBOARD VIEW
    if (view === "returns") {
        const aggSnapshot = await baseQuery.aggregate({
            totalAmount: AggregateField.sum('refundAmount'),
            count: AggregateField.count()
        }).get();

        const data = aggSnapshot.data();

        // Real pending count, scoped to the same store/currency/branch filters
        let pendingQuery: Query = firestoreAdmin.collection("returns")
          .where("storeId", "==", storeId)
          .where("refundCurrency", "==", currency)
          .where("status", "==", "pending");
        if (branchId && branchId !== "all") {
          pendingQuery = pendingQuery.where("branchId", "==", branchId);
        }
        const pendingAgg = await pendingQuery.aggregate({ count: AggregateField.count() }).get();

        const listSnapshot = await baseQuery.orderBy("createdAt", "desc").limit(10).get();
        const returnsList = listSnapshot.docs.map((doc) => ({
            id: doc.id, ...doc.data(), createdAt: doc.data().createdAt.toDate().toISOString(),
        }));

        return NextResponse.json({
            view: "returns",
            kpis: { 
                totalReturns: data.count || 0,
                totalRefunds: { [currency]: data.totalAmount || 0 }, 
                pendingRequests: pendingAgg.data().count || 0, 
            },
            returnsList,
            pagination: { currentPage: 1, hasMore: false, totalPages: 1, totalResults: data.count || 0 }
        });
    }

    // 🐢 LIST VIEW
    const paginatedQuery = baseQuery.orderBy("createdAt", "desc").limit(limit).offset((page - 1) * limit);

    const [listSnapshot, countSnapshot] = await Promise.all([
        paginatedQuery.get(),
        baseQuery.count().get()
    ]);

    const returnsList = listSnapshot.docs.map((doc) => ({
      id: doc.id, ...doc.data(), createdAt: doc.data().createdAt.toDate().toISOString(),
    }));
    
    const totalMatchingReturns = countSnapshot.data().count;

    return NextResponse.json({
      returnsList,
      pagination: {
        currentPage: page,
        hasMore: (page * limit) < totalMatchingReturns,
        totalPages: Math.ceil(totalMatchingReturns / limit),
        totalResults: totalMatchingReturns,
      },
    });

  } catch (error: any) {
    console.error("[Returns API GET] Error:", error.stack || error.message);
    
    // 🔥 THE FIX: EXPOSE THE LINK TO THE FRONTEND
<<<<<<< HEAD
    if (error.message?.includes("requires an index") || error.code === 9) {
        const linkMatch = error.message.match(/(https:\/\/console\.firebase\.google\.com[^\s]+)/);
        const link = linkMatch ? linkMatch[0] : "";
        return NextResponse.json({ error: `Missing Index. Firebase needs you to build an index for this query. ${link}` }, { status: 500 });
=======
    if (error.message.includes("requires an index")) {
        // Extract the link from the error message
        const linkMatch = error.message.match(/https:\/\/console\.firebase\.google\.com[^\s]+/);
        const link = linkMatch ? linkMatch[0] : "Check Console Logs";
        
        return NextResponse.json({ 
            error: "MISSING INDEX", 
            message: "A database index is missing. Click the link to fix it.",
            indexLink: link 
        }, { status: 500 });
>>>>>>> origin/main
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}