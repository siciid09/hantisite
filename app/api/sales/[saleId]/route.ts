// File: app/api/sales/[saleId]/route.ts
//
// --- SOLVED ---
// 1. (CRITICAL FIX) 'DELETE' function: The transaction is rebuilt.
//    - It now performs a "Read Phase" (getting the sale,
//      all related products, and the associated debit).
//    - THEN it performs a "Write Phase" (voiding the sale,
//      restocking products, creating an expense, and voiding the debit).
//    - This fixes the "reads must be before writes" error.
// 2. (FIX) Includes Zod and TS '?' fixes from your original file.
// 3. (FIX) Applied Next.js 16 `await params` fix to GET, PUT, and DELETE.
// --- (NEW MODIFICATION) ---
// 4. (NEW) 'DELETE' function permissions changed from ['admin', 'manager'] to ['admin'] only.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import dayjs from "dayjs";

const UpdateSaleSchema = z.object({
  notes: z.string().optional(),
  // Add any other fields you allow to be updated via PUT
});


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
    console.warn(`[Auth] User ${uid} (Role: ${role}) tried to access a resource restricted to roles: [${allowedRoles.join(', ')}]`);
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
// 📦 GET - Get a single sale by ID
// =============================================================================
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ saleId: string }> } // <-- FIX 1
) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }
  
  try {
    // All users can VIEW a sale
    const { storeId } = await checkAuth(request, ['admin', 'manager', 'user']);
    const { saleId } = await params; // <-- FIX 2

    const docRef = firestoreAdmin.collection("sales").doc(saleId);
    const doc = await docRef.get();

    if (!doc.exists || doc.data()?.storeId !== storeId) {
      return NextResponse.json({ error: "Sale not found." }, { status: 404 });
    }

    const data = doc.data();
    return NextResponse.json({
      id: doc.id,
      ...data,
      createdAt: data?.createdAt.toDate().toISOString(),
    });

  } catch (error: any) {
    console.error("[SaleId API GET] Error:", error.message);
    if (error.message.startsWith("Forbidden")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    if (error.message.startsWith("Unauthorized")) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// 📝 PUT - Update a sale (e.g., add notes)
// =============================================================================
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ saleId: string }> } // <-- FIX 1
) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }
  
  try {
    // Only 'admin' and 'manager' can UPDATE a sale
    const { storeId } = await checkAuth(request, ['admin', 'manager']);
    const { saleId } = await params; // <-- FIX 2
    
    // Validate body
    const body = await request.json();
    const validation = UpdateSaleSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: "Invalid data.", issues: validation.error.issues }, { status: 400 });
    }

    const docRef = firestoreAdmin.collection("sales").doc(saleId);
    const doc = await docRef.get();

    if (!doc.exists || doc.data()?.storeId !== storeId) {
      return NextResponse.json({ error: "Sale not found." }, { status: 404 });
    }

    await docRef.update(validation.data);

    return NextResponse.json({ success: true, id: saleId, ...validation.data });

  } catch (error: any) {
    console.error("[SaleId API PUT] Error:", error.message);
    if (error.message.startsWith("Forbidden")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    if (error.message.startsWith("Unauthorized")) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// ❌ DELETE - Void a sale (SOLVED & MODIFIED)
// =============================================================================
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ saleId: string }> } // <-- FIX 1
) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }
  
  try {
    // --- (MODIFIED) Only 'admin' can DELETE (void) a sale ---
    const { storeId, uid, userName } = await checkAuth(request, ['admin']);
    const { saleId } = await params; // <-- FIX 2

    const saleRef = firestoreAdmin.collection("sales").doc(saleId);

    await firestoreAdmin.runTransaction(async (transaction) => {
      
      // --- 1. READ PHASE ---
      // Get the sale, all products, and the debit doc first.

      // a. Get the Sale
      const saleDoc = await transaction.get(saleRef);
      if (!saleDoc.exists || saleDoc.data()?.storeId !== storeId) {
        throw new Error("Sale not found.");
      }
      const saleData = saleDoc.data();
      
      if (
        saleData?.paymentStatus === 'voided' ||
        saleData?.paymentStatus === 'refunded' ||
        saleData?.paymentStatus === 'partially_refunded'
      ) {
        throw new Error("Sale has already been voided, refunded, or returned.");
      }

      const locationId = saleData?.branchId || 'main';

      // b. Get Local Stock Refs
      const stockRefsToFetch = [];
      for (const item of saleData?.items || []) {
        if (!item.productId.startsWith("manual_")) {
          stockRefsToFetch.push({
            ref: firestoreAdmin.collection("stock_levels").doc(`${storeId}_${locationId}_${item.productId}`),
            item: item
          });
        }
      }
      // Read all stock docs
      const stockDocs = await Promise.all(
        stockRefsToFetch.map(p => transaction.get(p.ref))
      );

      // c. Find the outstanding Debit
      const debitQuery = firestoreAdmin.collection("debits")
          .where("relatedSaleId", "==", saleId)
          .where("isPaid", "==", false);
      const debitSnapshot = await transaction.get(debitQuery);

      // --- 2. WRITE PHASE ---
      // All reads are done. Now we can write.

      // a. Mark sale as 'voided'
      transaction.update(saleRef, {
        status: "voided",
        paymentStatus: "voided", // --- ADDED THIS LINE for the filter fix ---
        voidedAt: FieldValue.serverTimestamp(),
        voidedBy: uid,
      });

      // b. Restock V2 Local Items & Write Ledger
      for (let i = 0; i < stockDocs.length; i++) {
        const sDoc = stockDocs[i];
        const { ref, item } = stockRefsToFetch[i];
        const currentQty = sDoc.exists ? (Number(sDoc.data()?.quantity) || 0) : 0;
        
        transaction.set(ref, { quantity: FieldValue.increment(item.quantity || 0), updatedAt: Timestamp.now() }, { merge: true });

        // Keep the product's global quantity field in sync with the restock
        const productRef = firestoreAdmin.collection("products").doc(item.productId);
        transaction.update(productRef, { quantity: FieldValue.increment(item.quantity || 0) });

        const ledgerRef = firestoreAdmin.collection("inventory_transactions").doc();
        transaction.set(ledgerRef, {
            storeId, locationId, productId: item.productId, productName: item.productName,
            type: "sale_void", referenceId: saleId, referenceDoc: "sales",
            change: item.quantity, oldQuantity: currentQty, newQuantity: currentQty + item.quantity,
            reason: `Voided Invoice ${saleData?.invoiceId || saleId}`,
            timestamp: Timestamp.now(), userId: uid, userName
        });
      }

      // c. Reverse income (create a negative income/expense) & keep store_stats in sync
      for (const payment of saleData?.paymentLines || []) {
        if (payment.amount > 0) {
          const expenseRef = firestoreAdmin.collection("expenses").doc();
          transaction.set(expenseRef, {
            amount: payment.amount, // The actual amount received
            currency: payment.currency, // The actual currency received
            description: `Voided Sale ${saleData?.invoiceId}`,
            category: "Voided Sale",
            createdAt: FieldValue.serverTimestamp(),
            storeId: storeId,
            userId: uid,
            relatedSaleId: saleId,
            paymentMethod: payment.method, // renamed from 'method' to match every other expense record
          });

          const voidStatsMonthKey = saleData?.createdAt
            ? dayjs((saleData.createdAt as Timestamp).toDate()).format("YYYY-MM")
            : dayjs().format("YYYY-MM");
          const voidStatsRef = firestoreAdmin.collection("store_stats").doc(`${storeId}_${payment.currency}_${voidStatsMonthKey}`);
          transaction.set(voidStatsRef, {
            totalExpenses: FieldValue.increment(payment.amount),
            totalSales: FieldValue.increment(-payment.amount),
            totalRevenue: FieldValue.increment(-payment.amount),
            [`expensesByType.${String(payment.method || 'CASH').replace(/[.\/\[\]#$]/g, "_")}`]: FieldValue.increment(payment.amount),
            [`expensesByCategory.Voided Sale`]: FieldValue.increment(payment.amount),
            storeId, currency: payment.currency
          }, { merge: true });
        }
      }
      
     // d. Cancel any outstanding debit
      debitSnapshot.docs.forEach(doc => {
        console.log(`[Void Sale] Voiding debit doc ${doc.id}`);
        transaction.update(doc.ref, { 
          isPaid: true, // Mark as paid to remove from totals
          status: "voided" // Set status to voided
        });
      });

      // e. Reverse Customer's Total Spent (CRITICAL FIX)
      const customerId = saleData?.customerId;
      if (customerId && customerId !== "walkin" && customerId !== "walk-in") {
        const custRef = firestoreAdmin.collection("customers").doc(customerId);
        transaction.set(custRef, { 
          [`totalSpent.${saleData?.invoiceCurrency || 'USD'}`]: FieldValue.increment(-(saleData?.totalAmount || 0)) 
        }, { merge: true });
      }
    }); // End of Transaction
    return NextResponse.json({ success: true, id: saleId, status: "voided" });

  } catch (error: any) {
    console.error("[SaleId API DELETE] Error:", error.message);
    if (error.message.startsWith("Forbidden")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    if (error.message.startsWith("Unauthorized")) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}