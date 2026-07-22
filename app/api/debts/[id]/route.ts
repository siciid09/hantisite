// File: app/api/debts/[id]/route.ts
//
// --- LATEST FIX (TypeScript) ---
// 1. (NEW FIX) Changed signature to accept `params: Promise<{ id: string }>`
//    and added `const params = await context.params;` to handle the
//    unusual type requirement from Next.js 16 (Turbopack).
// 2. (KEPT) All previous fixes.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue, Timestamp, DocumentData } from "firebase-admin/firestore";
import dayjs from "dayjs";

// Helper: Sanitize field names used in dynamic Firestore paths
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
    console.warn(`[Cache] Failed to clear cache for ${storeId}`);
  }
}

function sanitizeStatsKey(key: string): string {
  return String(key).replace(/[.\/\[\]#$]/g, "_");
}

// Helper function to get the user's storeId (and optionally enforce a role)
async function getAuth(request: NextRequest, allowedRoles?: ('admin' | 'manager' | 'user')[]) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized.");
  }
  const token = authHeader.split("Bearer ")[1];
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  if (!userDoc.exists) throw new Error("User not found.");

  const userData = userDoc.data()!;
  const storeId = userData.storeId;
  if (!storeId) throw new Error("User has no store.");
  const role = userData.role;

  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    throw new Error("Forbidden: You do not have permission to perform this action.");
  }

  return { storeId, uid, userName: userData.name || "System", role };
}

// Helper to format currency
const formatCurrency = (amount: number, currency: string): string => {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  }
  return `${currency} ${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
};

// -----------------------------------------------------------------------------
// 💰 PUT - Record a Payment
// -----------------------------------------------------------------------------
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // <-- (NEW FIX) Accept Promise
) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json(
      { error: "Admin SDK not configured." },
      { status: 500 }
    );
  }

  try {
    const { storeId, uid, userName } = await getAuth(request, ['admin', 'manager', 'user']);

    const params = await context.params; // <-- (NEW FIX) Await params
    let debtId = params.id; // <-- (NEW FIX) Use resolved params

    if (!debtId) {
      console.warn("Params.id failed, trying URL parsing...");
      const url = new URL(request.url);
      const pathSegments = url.pathname.split('/');
      debtId = pathSegments[pathSegments.length - 1];
    }

    const body = await request.json();
    const { amountPaid, paymentMethod } = body;
    const paidAmount = parseFloat(amountPaid);

    if (!debtId || debtId === "[id]") {
      return NextResponse.json({ error: "Debt ID missing from URL." }, { status: 400 });
    }
    if (isNaN(paidAmount) || paidAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount." }, { status: 400 });
    }

    const debtRef = firestoreAdmin.collection("debits").doc(debtId);
    let newStatus = "partial"; // Default

    // --- Use a Transaction with all READS before all WRITES ---
    await firestoreAdmin.runTransaction(async (transaction) => {
      // --- START OF READS ---
      const debtDoc = await transaction.get(debtRef); // READ 1: The Debt

      if (!debtDoc.exists) {
        throw new Error("Debt not found.");
      }

      const debtData = debtDoc.data(); // This is DocumentData | undefined
      if (!debtData || debtData.storeId !== storeId) { // Check debtData exists
        throw new Error("Access denied or debt data missing.");
      }

      // READ 2: The related Sale (if any)
      const relatedSaleId = debtData.relatedSaleId;
      let saleRef: FirebaseFirestore.DocumentReference | null = null;
      let saleDoc: FirebaseFirestore.DocumentSnapshot | null = null;
      if (relatedSaleId) {
        saleRef = firestoreAdmin.collection("sales").doc(relatedSaleId);
        saleDoc = await transaction.get(saleRef);
      }

      // READ 3: The related Customer (if any)
      const customerId = debtData.customerId;
      let customerRef: FirebaseFirestore.DocumentReference | null = null;
      if (customerId) {
        customerRef = firestoreAdmin.collection("customers").doc(customerId);
        await transaction.get(customerRef); // Add customer to the "read" list
      }

      // READ 4: Store Stats bucket for this payment's month/currency
      const statsMonthKey = dayjs().format("YYYY-MM");
      const statsRef = firestoreAdmin.collection("store_stats").doc(`${storeId}_${debtData.currency}_${statsMonthKey}`);
      const statsDoc = await transaction.get(statsRef);
      // --- END OF READS ---


      // --- START OF CALCULATIONS ---
      const newTotalPaid = (debtData.totalPaid || 0) + paidAmount;
      const newAmountDue = debtData.totalAmount - newTotalPaid;
      newStatus = newAmountDue <= 0.01 ? "paid" : "partial";

      if (newAmountDue < -0.01) {
        throw new Error("Payment exceeds amount due.");
      }
      // --- END OF CALCULATIONS ---


      // --- START OF WRITES ---
      // WRITE 1: Update the debt document
      transaction.update(debtRef, {
        totalPaid: newTotalPaid,
        amountDue: newAmountDue,
        status: newStatus,
        isPaid: newStatus === "paid",
        paymentHistory: FieldValue.arrayUnion({
          amount: paidAmount,
          date: Timestamp.now(),
          method: paymentMethod || "Cash",
          recordedBy: uid,
        }),
        updatedAt: Timestamp.now(),
      });

      // WRITE 2: Create an income record for this payment
      const incomeRef = firestoreAdmin.collection("incomes").doc();
      transaction.set(incomeRef, {
        amount: paidAmount,
        category: "Debt Payment",
        description: `Payment for debt from ${debtData.clientName} (Debt ID: ${debtId})`,
        currency: debtData.currency,
        paymentMethod: paymentMethod || "Cash",
        storeId,
        branchId: debtData.branchId || 'main',
        userId: uid,
        createdAt: Timestamp.now(),
        notes: `Payment method: ${paymentMethod || "Cash"}`,
        relatedDebtId: debtId,
      });

      // WRITE 3: Create activity log
      const logRef = firestoreAdmin.collection("activity_logs").doc();
      transaction.set(logRef, {
        storeId,
        userId: uid,
        userName,
        timestamp: Timestamp.now(),
        actionType: "UPDATE",
        collectionAffected: "debits",
        details: `Recorded payment of ${formatCurrency(
          paidAmount,
          debtData.currency
        )} for ${debtData.clientName}. New status: ${newStatus.toUpperCase()}`,
      });

      // WRITE 4: Update the related Sale document (if any)
      if (relatedSaleId && saleRef && saleDoc && saleDoc.exists) {
        const saleData = saleDoc.data(); // This is DocumentData | undefined
        if (saleData) { // Check if saleData exists
          // CRITICAL FIX: Standardized to 'totalPaid' instead of 'amountPaid'
          const newSaleAmountPaid = (saleData.totalPaid || 0) + paidAmount;
          const newSaleDebtAmount = saleData.totalAmount - newSaleAmountPaid;
          const newSaleStatus = newSaleDebtAmount <= 0.01 ? "paid" : "partial";

          transaction.update(saleRef, {
            totalPaid: newSaleAmountPaid, // Use totalPaid to match Sales API
            amountPaid: newSaleAmountPaid, // Fallback for any legacy frontend components
            debtAmount: newSaleDebtAmount,
            status: newSaleStatus,
            paymentStatus: newSaleStatus, // Standardize payment status
            updatedAt: Timestamp.now(),
          });
        }
      }

      // WRITE 5: Update the Customer's balance
      if (customerRef) {
        const currencyKey = `totalOwed.${debtData.currency}`;
        transaction.update(customerRef, {
          [currencyKey]: FieldValue.increment(-paidAmount) // Subtract the payment
        });
      }

      // WRITE 6: Keep store_stats.totalIncome in sync with this debt payment
      if (!statsDoc.exists) {
        transaction.set(statsRef, {
          totalIncome: paidAmount,
          incomeByMethod: { [sanitizeStatsKey(paymentMethod || 'Cash')]: paidAmount },
          incomeByCategory: { "Debt Payment": paidAmount },
          totalExpenses: 0,
          expensesByType: {},
          expensesByCategory: {},
          trends: [],
          breakdown: [],
          balances: {},
          storeId,
          currency: debtData.currency
        });
      } else {
        transaction.update(statsRef, {
          totalIncome: FieldValue.increment(paidAmount),
          [`incomeByMethod.${sanitizeStatsKey(paymentMethod || 'Cash')}`]: FieldValue.increment(paidAmount),
          [`incomeByCategory.Debt Payment`]: FieldValue.increment(paidAmount)
        });
      }
      // --- END OF WRITES ---
    }); // --- End of Transaction ---

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true, status: newStatus });

  } catch (error: any) {
    console.error("[Debts API PUT] Error:", error.stack || error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// ❌ DELETE - Delete a Debt
// -----------------------------------------------------------------------------
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // <-- (NEW FIX) Accept Promise
) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json(
      { error: "Admin SDK not configured." },
      { status: 500 }
    );
  }

  try {
    const { storeId, uid, userName } = await getAuth(request, ['admin', 'manager']);

    const params = await context.params; // <-- (NEW FIX) Await params
    let debtId = params.id; // <-- (NEW FIX) Use resolved params

    if (!debtId) {
      console.warn("Params.id failed, trying URL parsing...");
      const url = new URL(request.url);
      const pathSegments = url.pathname.split('/');
      debtId = pathSegments[pathSegments.length - 1];
    }

    if (!debtId || debtId === "[id]") {
      return NextResponse.json({ error: "Debt ID missing from URL." }, { status: 400 });
    }

    const debtRef = firestoreAdmin.collection("debits").doc(debtId);

    // --- Deleting a debt must also be a transaction ---
    await firestoreAdmin.runTransaction(async (transaction) => {
      // --- READ PHASE ---
      // READ 1: The Debt
      const debtDoc = await transaction.get(debtRef);

      if (!debtDoc.exists) {
        throw new Error("Debt not found.");
      }

      // --- (CRITICAL FIX) Check debtData exists right after getting it ---
      const debtData: DocumentData | undefined = debtDoc.data();
      if (!debtData || debtData.storeId !== storeId) {
        throw new Error("Access denied or debt data missing.");
      }
      // --- END FIX ---

      // READ 2: The related Sale (if any)
      const relatedSaleId = debtData.relatedSaleId;
      let saleRef: FirebaseFirestore.DocumentReference | null = null;
      let saleDoc: FirebaseFirestore.DocumentSnapshot | null = null;
      if (relatedSaleId) {
        saleRef = firestoreAdmin.collection("sales").doc(relatedSaleId);
        saleDoc = await transaction.get(saleRef);
      }

      // READ 3: The related Customer (if any)
      const customerId = debtData.customerId;
      let customerRef: FirebaseFirestore.DocumentReference | null = null;
      if (customerId) {
        customerRef = firestoreAdmin.collection("customers").doc(customerId);
        await transaction.get(customerRef);
      }
      // --- END OF READS ---


      // --- WRITE PHASE ---
      // WRITE 1: Delete the debt
      transaction.delete(debtRef);

      // WRITE 2: Create activity log
      const logRef = firestoreAdmin.collection("activity_logs").doc();
      transaction.set(logRef, {
        storeId,
        userId: uid,
        userName,
        timestamp: Timestamp.now(),
        actionType: "DELETE",
        collectionAffected: "debits",
        details: `Deleted debt for ${
          debtData.clientName
        } (${formatCurrency(debtData.totalAmount, debtData.currency)})`,
      });

      // WRITE 3: Re-calculate the related Sale
      // Deleting a debt must NOT erase the sale's recorded revenue
      // (totalAmount / amountPaid). It only removes the OUTSTANDING, unpaid
      // portion — whatever was already paid and synced onto the sale stays
      // as revenue instead of vanishing from the books.
      if (saleRef && saleDoc && saleDoc.exists) {
        const saleData = saleDoc.data(); // This is DocumentData | undefined
        if (saleData) { // Check if saleData exists
          const outstandingAmount = Math.max((debtData.totalAmount || 0) - (debtData.totalPaid || 0), 0);
          const newDebtAmount = Math.max((saleData.debtAmount || 0) - outstandingAmount, 0);
          const newStatus = newDebtAmount <= 0.01 ? "paid" : "partial";

          transaction.update(saleRef, {
            debtAmount: newDebtAmount,
            status: newStatus,
            notes: FieldValue.arrayUnion(`[System] Debt ${debtId} (unpaid balance ${outstandingAmount}) deleted/written off by ${userName}`),
          });
        }
      }

      // WRITE 4: Update the Customer's balance
      // (FIX) The 'debtData' check is now implicit because we checked it at the top
      if (customerRef) {
        const currencyKey = `totalOwed.${debtData.currency}`;
        transaction.update(customerRef, {
          [currencyKey]: FieldValue.increment(-debtData.amountDue) // Subtract the outstanding debt
        });
      }
      // --- END OF WRITES ---
    }); // --- End of Transaction ---

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[Debts API DELETE] Error:", error.stack || error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}