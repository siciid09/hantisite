// File: app/api/returns/route.ts
//
// --- OPTIMIZATIONS INCLUDED ---
// 1. (COST) Uses 'AggregateField.sum()' for Dashboard KPIs (1 Read).
// 2. (CACHE) Clears reports/finance cache when a refund is created.
// 3. (LOGIC) Logic handles inventory restock and debt reduction correctly.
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
async function clearReportsCache(storeId: string) {
  try {
    const db = firestoreAdmin;
    const batch = db.batch();
    batch.delete(db.collection("reports_cache").doc(storeId));
    batch.delete(db.collection("dashboard_cache").doc(storeId));
    batch.delete(db.collection("finance_cache").doc(storeId));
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
      const originalSaleRef = db.collection("sales").doc(originalSaleId);
      const saleDoc = await transaction.get(originalSaleRef);
      if (!saleDoc.exists || saleDoc.data()?.storeId !== storeId) {
        throw new Error("Original sale not found or does not belong to your store.");
      }
      const saleData = saleDoc.data() as any;
      if (saleData.status === 'refunded' || saleData.status === 'voided') throw new Error("Already refunded/voided.");
      if (saleData.paymentStatus === 'unpaid') throw new Error("Cannot refund unpaid sale.");
      if (saleData.totalPaid < refundAmount) throw new Error(`Refund amount (${refundAmount}) exceeds total paid.`);

      const debitQuery = db.collection("debits").where("relatedSaleId", "==", originalSaleId).where("isPaid", "==", false);
      const debitSnapshot = await transaction.get(debitQuery);
      
      const productRefsToFetch = [];
      for (const item of itemsToReturn) {
         if (item.productId && !item.productId.startsWith("manual_")) {
           productRefsToFetch.push({ ref: db.collection("products").doc(item.productId), item: item });
         }
      }
      
      const createdAt = Timestamp.now();
      const newTotalPaid = saleData.totalPaid - refundAmount;
      const newDebtAmount = saleData.totalAmount - newTotalPaid;
      const newReturnRef = db.collection("returns").doc();

      transaction.update(originalSaleRef, {
        totalPaid: newTotalPaid, debtAmount: newDebtAmount, paymentStatus: 'refunded', status: 'refunded',
        lastUpdated: createdAt, relatedReturnIds: FieldValue.arrayUnion(newReturnRef.id),
      });

      for (const { ref, item } of productRefsToFetch) {
        // 1. Restock Global Inventory
        transaction.update(ref, { quantity: FieldValue.increment(item.quantity || 0) });
        
        // 2. Restock Specific Branch Inventory
        if (saleData.branchId && saleData.branchId !== "all" && saleData.branchId !== "main") {
          const stockRef = db.collection("stock_levels").doc(`${item.productId}_${saleData.branchId}`);
          transaction.set(stockRef, { quantity: FieldValue.increment(item.quantity || 0) }, { merge: true });
        }
      }
      
      const newReturnData = {
        id: newReturnRef.id, storeId, branchId: saleData.branchId || 'main', uid, processedByUserName: userName, originalSaleId,
        invoiceId: saleData.invoiceId, customerId: saleData.customerId, customerName: saleData.customerName,
        itemsReturned: itemsToReturn, reason, refundAmount, refundCurrency, refundMethod,
        status: validation.data.status || 'processed', createdAt: createdAt,
      };
      transaction.set(newReturnRef, newReturnData);

      if (refundAmount > 0) {
        const expenseRef = db.collection("expenses").doc();
        transaction.set(expenseRef, {
          storeId, branchId: saleData.branchId || 'main', uid, relatedSaleId: originalSaleId, relatedReturnId: newReturnRef.id,
          amount: refundAmount, currency: refundCurrency, method: refundMethod,
          description: `Refund for Sale ${saleData.invoiceId || originalSaleId}`, category: "Sales Refund", createdAt: createdAt,
        });
      }
      
      if (debitSnapshot.docs.length > 0) {
        const debitDoc = debitSnapshot.docs[0];
        const currentData = debitDoc.data();
        const newDue = (currentData.amountDue || 0) - refundAmount;
        transaction.update(debitDoc.ref, {
          amountDue: FieldValue.increment(-refundAmount), status: newDue <= 0.01 ? 'paid' : 'partial',
          isPaid: newDue <= 0.01, lastUpdated: createdAt,
        });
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
    const startDate = dayjs(searchParams.get("startDate") || dayjs().startOf("month")).startOf("day").toDate();
   const endDate = dayjs(searchParams.get("endDate") || dayjs().endOf("month")).endOf("day").toDate();
    const status = searchParams.get("status");
    const branchId = searchParams.get("branchId"); // <-- NEW PARAM
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 10;

    let baseQuery: Query = firestoreAdmin.collection("returns")
      .where("storeId", "==", storeId)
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
        const listSnapshot = await baseQuery.orderBy("createdAt", "desc").limit(10).get();
        const returnsList = listSnapshot.docs.map((doc) => ({
            id: doc.id, ...doc.data(), createdAt: doc.data().createdAt.toDate().toISOString(),
        }));

        return NextResponse.json({
            view: "returns",
            kpis: { 
                totalReturns: data.count || 0,
                totalRefunds: { USD: data.totalAmount || 0 }, 
                pendingRequests: 0, 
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
    if (error.message.includes("requires an index")) {
        // Extract the link from the error message
        const linkMatch = error.message.match(/https:\/\/console\.firebase\.google\.com[^\s]+/);
        const link = linkMatch ? linkMatch[0] : "Check Console Logs";
        
        return NextResponse.json({ 
            error: "MISSING INDEX", 
            message: "A database index is missing. Click the link to fix it.",
            indexLink: link 
        }, { status: 500 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
