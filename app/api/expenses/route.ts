// File: app/api/expenses/route.ts
//
// --- OPTIMIZATIONS APPLIED ---
// 1. (COST) GET: Uses 'AggregateField.sum()' for totals (1 Read vs 1000s).
// 2. (CACHE) POST: Clears dashboard/finance caches when new expense is added.
// 3. (UPDATE) GET: Now supports filtering by 'category'.
// 4. (NEW) DELETE: Removes expense and adjusts store_stats totals.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { Timestamp, AggregateField, FieldValue } from "firebase-admin/firestore";
import dayjs from "dayjs";

// --- Helper: Clear Reports Cache ---
// Forces the Dashboard & Finance tabs to refresh data next time they load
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

// Helper: Sanitize field names used in dynamic Firestore paths (prevents dot-path injection)
function sanitizeKey(key: string): string {
  return String(key).replace(/[.\/\[\]#$]/g, "_");
}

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

  const userData = userDoc.data()!;
  const storeId = userData.storeId;
  if (!storeId) throw new Error("User has no store.");

  return { storeId, uid, userName: userData.name || "System", role: userData.role };
}

// -----------------------------------------------------------------------------
// 🔎 GET - Fetch Expenses (Cost Optimized & Category Filtered)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }

  try {
    const { storeId, role } = await getAuth(request);
    if (role !== "admin" && role !== "manager") return NextResponse.json({ error: "Permission Denied" }, { status: 403 });
    const { searchParams } = new URL(request.url);
    
    // Params
    const view = searchParams.get("view"); // 'dashboard' or 'list'
    const currency = searchParams.get("currency") || "USD";
    const startDate = dayjs(searchParams.get("startDate") || dayjs().startOf("month")).toDate();
    const endDate = dayjs(searchParams.get("endDate") || dayjs().endOf("month")).toDate();
    const branchId = searchParams.get("branchId");
    const parsedLimit = parseInt(searchParams.get("limit") || "20");
    const limit = Number.isNaN(parsedLimit) || parsedLimit <= 0 ? 20 : Math.min(parsedLimit, 200);
    const category = searchParams.get("category"); // <--- NEW PARAM
// Base Query
    const expensesRef = firestoreAdmin.collection("expenses");
    let baseQuery = expensesRef
    
      .where("storeId", "==", storeId)
      .where("currency", "==", currency)
      .where("createdAt", ">=", startDate)
      .where("createdAt", "<=", endDate);

    // <-- NEW: Filter by Branch
    if (branchId && branchId !== "all") {
      baseQuery = baseQuery.where("branchId", "==", branchId);
    }

    // [UPDATE] Filter by Category if provided
    // [UPDATE] Filter by Category if provided
    if (category) {
      baseQuery = baseQuery.where("category", "==", category);
    }

    // 1. Fetch List (Always needed, but paginated)
    // We only fetch 'limit' docs (e.g., 20) to save reads
    const listSnap = await baseQuery
        .orderBy("createdAt", "desc")
        .limit(limit)
        .get();

    const expensesList = listSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp).toDate().toISOString()
    }));

    // 2. Fetch Totals (OPTIMIZED FOR DASHBOARD)
    // If view is 'dashboard', we need the total sum. 
    // Instead of reading ALL docs, we ask Firestore to sum it for us (1 Read).
    if (view === "dashboard") {
       const aggSnap = await baseQuery.aggregate({
         totalAmount: AggregateField.sum('amount')
       }).get();
       
       return NextResponse.json({
         totalExpenses: aggSnap.data().totalAmount || 0,
         expensesList
       });
    }

    // Standard List View
    return NextResponse.json({ expensesList });

  } catch (error: any) {
    console.error("[Expenses API GET] Error:", error.message);
    if (error.message.includes("requires an index")) {
      const linkMatch = error.message.match(/https:\/\/[^\s]+/);
      return NextResponse.json({
        error: "MISSING INDEX",
        message: "A database index is missing. Click the link to fix it.",
        indexLink: linkMatch ? linkMatch[0] : "Check server logs"
      }, { status: 500 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// ➕ POST - Create New Expense
// -----------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json(
      { error: "Admin SDK not configured." },
      { status: 500 }
    );
  }

  try {
    const { storeId, uid, userName, role } = await getAuth(request);
    if (role !== "admin" && role !== "manager") return NextResponse.json({ error: "Permission Denied" }, { status: 403 });
    const body = await request.json();

    const {
      amount,
      currency,
      description,
      category,
      branchId, // <-- Extract branchId
      date,
      paymentMethod,
    } = body;

    if (!amount || !currency || !category || !date) {
      return NextResponse.json(
        { error: "Missing required fields: amount, currency, category, or date." },
        { status: 400 }
      );
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json(
        { error: "Invalid amount." },
        { status: 400 }
      );
    }

    const newExpense = {
      amount: parsedAmount,
      currency,
      category,
      description: description || `Quick Add Expense on ${date}`,
      paymentMethod: paymentMethod || "CASH",
      createdAt: Timestamp.fromDate(dayjs(date).toDate()),
      storeId,
      branchId: branchId || 'main', // <-- Saves the branch to the database
      userId: uid,
      userName,
    };

    const expenseRef = await firestoreAdmin.collection("expenses").add(newExpense);

    // Update Store Stats
    const statsDate = dayjs(date).format("YYYY-MM");
    const statsRef = firestoreAdmin.collection("store_stats").doc(`${storeId}_${currency}_${statsDate}`);

    await firestoreAdmin.runTransaction(async (t) => {
      const doc = await t.get(statsRef);
      
      if (!doc.exists) {
        t.set(statsRef, {
          totalExpenses: parsedAmount,
          [`expensesByType.${sanitizeKey(paymentMethod || 'CASH')}`]: parsedAmount,
          [`expensesByCategory.${sanitizeKey(category)}`]: parsedAmount,
          trends: [], 
          breakdown: [],
          balances: {},
          storeId,
          currency
        });
      } else {
        t.update(statsRef, {
          totalExpenses: FieldValue.increment(parsedAmount),
          [`expensesByType.${sanitizeKey(paymentMethod || 'CASH')}`]: FieldValue.increment(parsedAmount),
          [`expensesByCategory.${sanitizeKey(category)}`]: FieldValue.increment(parsedAmount)
        });
      }
    });

    await clearReportsCache(storeId);

    return NextResponse.json(
      { success: true, id: expenseRef.id },
      { status: 201 }
    );

  } catch (error: any) {
    console.error("[Expenses API POST] Error:", error.stack || error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// 🗑️ DELETE - Remove Expense & Adjust Stats
// -----------------------------------------------------------------------------
export async function DELETE(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }

  try {
    const { storeId, role } = await getAuth(request);
    if (role !== "admin" && role !== "manager") {
      return NextResponse.json({ error: "Forbidden: admin or manager role required." }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing ID" }, { status: 400 });
    }

    const expenseRef = firestoreAdmin.collection("expenses").doc(id);

    await firestoreAdmin.runTransaction(async (t) => {
      // 1. Get the document first to know what to subtract
      const doc = await t.get(expenseRef);
      
      if (!doc.exists) {
        throw new Error("Expense not found.");
      }

      const data = doc.data();
      if (!data || data.storeId !== storeId) {
        throw new Error("Unauthorized or not found.");
      }

      const { amount, currency, category, paymentMethod, createdAt } = data;
      
      // 2. Identify the correct stats bucket to decrement
      // NOTE: We assume 'createdAt' is a Timestamp. We format it to YYYY-MM.
      const dateObj = (createdAt as Timestamp).toDate();
      const statsDate = dayjs(dateObj).format("YYYY-MM");
      const statsRef = firestoreAdmin.collection("store_stats").doc(`${storeId}_${currency}_${statsDate}`);

      // 3. Decrement from Store Stats
      // Use negative increment to subtract
      const decrementAmount = -Math.abs(amount);

      t.set(statsRef, {
        totalExpenses: FieldValue.increment(decrementAmount),
        [`expensesByType.${sanitizeKey(paymentMethod || 'CASH')}`]: FieldValue.increment(decrementAmount),
        [`expensesByCategory.${sanitizeKey(category)}`]: FieldValue.increment(decrementAmount)
      }, { merge: true });

      // 4. Delete the expense
      t.delete(expenseRef);
    });

    // 5. Clear Cache
    await clearReportsCache(storeId);

    return NextResponse.json({ success: true, message: "Expense deleted." });

  } catch (error: any) {
    console.error("[Expenses API DELETE] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}