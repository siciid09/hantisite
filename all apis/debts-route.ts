// File: app/api/debts/route.ts
import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue, Timestamp, Query, AggregateField } from "firebase-admin/firestore";
import dayjs from "dayjs";

// --- HELPERS ---

async function clearReportsCache(storeId: string) {
  try {
    const db = firestoreAdmin;
    const batch = db.batch();
    batch.delete(db.collection("dashboard_cache").doc(storeId));
    batch.delete(db.collection("finance_cache").doc(storeId));
    batch.delete(db.collection("reports_cache").doc(storeId));
    await batch.commit();
  } catch (error) {
    console.warn(`[Cache] Failed to clear cache`, error);
  }
}

async function checkAuth(request: NextRequest, allowedRoles: ('admin' | 'manager' | 'user')[]) {
  if (!authAdmin || !firestoreAdmin) throw new Error("Server Error");
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split("Bearer ")[1];
  if (!token) throw new Error("Unauthorized");
  const decodedToken = await authAdmin.verifyIdToken(token);
  const userDoc = await firestoreAdmin.collection("users").doc(decodedToken.uid).get();
  if (!userDoc.exists) throw new Error("User not found");
  const userData = userDoc.data();
  const storeId = userData?.storeId;
  if (!storeId) throw new Error("User has no store.");
  const role = userData?.role;
  if (!role || !allowedRoles.includes(role)) {
    throw new Error("Forbidden: You do not have permission to perform this action.");
  }
  return { uid: decodedToken.uid, storeId, userName: userData?.name || "System", role };
}

// 🔥 Helper: Robust Number Converter (Fixes the $0.00 String bug)
function getNumericField(data: any, field: string): number {
  const val = Number(data?.[field]);
  return isNaN(val) ? 0 : val;
}

// 🔥 Helper: Top Creditors Logic
function getTopCreditors(docs: any[]) {
  const map = new Map<string, number>();
  docs.forEach(data => {
    const owing = getNumericField(data, "amountDue");
    if (owing > 0) {
      const name = data.clientName || "Unknown";
      map.set(name, (map.get(name) || 0) + owing);
    }
  });
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}

// =============================================================================
// 📊 GET - Fetch Debts (MERGED LOGIC)
// =============================================================================
export async function GET(request: NextRequest) {
  try {
    const { storeId } = await checkAuth(request, ['admin', 'manager', 'user']);
    const { searchParams } = new URL(request.url);
    
    // Filters
   // Filters
    const currency = searchParams.get("currency") || "USD";
    const status = searchParams.get("statusFilter") || "unpaid"; // Default to unpaid for the list if not specified
    const branchId = searchParams.get("branchId"); // <-- NEW PARAM
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 20;
    
    // Dates (Used for List filtering mostly)
    const startDate = dayjs(searchParams.get("startDate") || dayjs().startOf("month")).startOf("day").toDate();
    const endDate = dayjs(searchParams.get("endDate") || dayjs().endOf("month")).endOf("day").toDate();

    // -------------------------------------------------------------------------
    // We do NOT apply the 'status' or 'date' filter here, because KPIs should show the BIG PICTURE.
    let statsQuery: Query = firestoreAdmin.collection("debits")
      .where("storeId", "==", storeId)
      .where("currency", "==", currency);

    // <-- NEW: Filter KPIs by Branch
    if (branchId && branchId !== "all") {
      statsQuery = statsQuery.where("branchId", "==", branchId);
    }

    // Accurate store-wide totals via server-side aggregation — not capped
    // at N docs like the old manual-sum-over-500-reads approach was.
    const aggSnap = await statsQuery.aggregate({
      totalAmountDue: AggregateField.sum('amountDue'),
      totalTotalPaid: AggregateField.sum('totalPaid'),
      count: AggregateField.count()
    }).get();

    const totalUnpaid = aggSnap.data().totalAmountDue || 0;
    const totalPaid = aggSnap.data().totalTotalPaid || 0;
    const debtCount = aggSnap.data().count || 0;

    // Top Creditors is inherently a sampled chart — the 500-doc cap is fine
    // here since it no longer feeds the headline totals above.
    const creditorSampleSnap = await statsQuery.orderBy("createdAt", "desc").limit(500).get();
    const statsDocs = creditorSampleSnap.docs.map(d => ({ id: d.id, ...d.data() } as any));
    const topCreditors = getTopCreditors(statsDocs);
    const paidVsUnpaid = [
       { name: "Unpaid", value: totalUnpaid },
       { name: "Paid", value: totalPaid }
    ];

    const smartAlerts = [];
    if (totalUnpaid > 0) {
      smartAlerts.push({ message: `Total Outstanding: ${totalUnpaid}`, type: 'warning' });
    }

    // -------------------------------------------------------------------------
    // PART 2: THE LIST (Filtered Table)
   // -------------------------------------------------------------------------
    // PART 2: THE LIST (Filtered Table)
    // -------------------------------------------------------------------------
    let listQuery = firestoreAdmin.collection("debits")
      .where("storeId", "==", storeId)
      .where("currency", "==", currency);

    // <-- NEW: Filter List by Branch
    if (branchId && branchId !== "all") {
      listQuery = listQuery.where("branchId", "==", branchId);
    }

    // Apply List Filters
    // Apply List Filters
    if (status === 'paid') {
       // If showing history, verify date range
       listQuery = listQuery.where("createdAt", ">=", startDate).where("createdAt", "<=", endDate);
       listQuery = listQuery.where("status", "==", "paid");
    } else if (status !== 'all') {
       // If showing Unpaid/Partial, show everything (Backlog)
       listQuery = listQuery.where("status", "==", status);
    }
    // If 'all', show everything

    const [listSnap, countSnap] = await Promise.all([
      listQuery.orderBy("createdAt", "desc").limit(limit).offset((page - 1) * limit).get(),
      listQuery.count().get()
    ]);

    const debtRecords = listSnap.docs.map(doc => ({
      id: doc.id, ...doc.data(),
      createdAt: (doc.data().createdAt as Timestamp).toDate().toISOString()
    }));

    // Calculate approximate Total for the current Filter (for the footer)
    // Since we can't sum query results easily without reading them all, 
    // we use the Global Total if the filter matches, otherwise we set it to 0 or N/A
    let totalAmountForFilter = 0;
    if (status === 'unpaid' || status === 'all' || status === 'partial') totalAmountForFilter = totalUnpaid;
    if (status === 'paid') {
      // Sum the actual paid amount for the current DATE-FILTERED list —
      // totalPaid above is all-time and would mismatch a filtered range.
      const paidAggSnap = await listQuery.aggregate({
        totalPaidForRange: AggregateField.sum('totalPaid')
      }).get();
      totalAmountForFilter = paidAggSnap.data().totalPaidForRange || 0;
    }

    // -------------------------------------------------------------------------
    // PART 3: COMBINE & RETURN
    // -------------------------------------------------------------------------
    return NextResponse.json({
      // Dashboard Data
      kpis: {
        totalUnpaid,
        totalPaid,
        count: debtCount
      },
      charts: {
        paidVsUnpaid,
        topCreditors
      },
      smartAlerts,
      
      // List Data
      debtRecords,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(countSnap.data().count / limit),
        totalRecords: countSnap.data().count,
        totalAmountForFilter // Used by frontend footer
      }
    });

 } catch (error: any) {
    // <-- FIX: Force the raw clickable URL to print in your terminal!
    console.error("\n[Firebase Index Error]:", error.message, "\n"); 

    if (error.message.includes("requires an index")) {
        return NextResponse.json({ 
          error: "Index Missing. Please click the link to create it.", 
          fixLink: error.message.match(/https:\/\/[^\s]+/)?.[0] 
        }, { status: 500 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
// =============================================================================
// ➕ POST - Create New Debt
// =============================================================================
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Server Error" }, { status: 500 });

  try {
    const { storeId, uid, userName } = await checkAuth(request, ['admin', 'manager', 'user']);
    const body = await request.json();
    const { branchId, customerId, clientName, clientPhone, amountDue, currency, reason } = body; // <-- Extract branchId

    const amount = parseFloat(amountDue);
    if (!clientName || isNaN(amount) || amount <= 0) return NextResponse.json({ error: "Invalid Data" }, { status: 400 });

    const debtRef = firestoreAdmin.collection("debits").doc();
    let effectiveCustomerId = customerId;

    await firestoreAdmin.runTransaction(async (t) => {
      if (!effectiveCustomerId) {
        const newCustRef = firestoreAdmin.collection("customers").doc();
        effectiveCustomerId = newCustRef.id;
        t.set(newCustRef, { storeId, name: clientName, phone: clientPhone, createdAt: Timestamp.now(), totalSpent: {}, totalOwed: {} });
      }

      const custRef = firestoreAdmin.collection("customers").doc(effectiveCustomerId);
      t.update(custRef, { [`totalOwed.${currency}`]: FieldValue.increment(amount) });

     t.set(debtRef, {
        storeId, branchId: branchId || 'main', customerId: effectiveCustomerId, clientName, clientPhone,
        totalAmount: amount, amountDue: amount, totalPaid: 0,
        currency, reason: reason || "Manual Debt", 
        status: "unpaid", isPaid: false,
        userId: uid, createdAt: Timestamp.now(), updatedAt: Timestamp.now()
      });
    });

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true, id: debtRef.id }, { status: 201 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// 💰 // =============================================================================
// 💰 PUT - Pay Debt (MOVED)
// =============================================================================
// CRITICAL ARCHITECTURE FIX: 
// The PUT method for paying debts has been completely removed from this root file 
// to prevent conflicting logic, orphaned ledgers, and duplicate endpoints.
// 
// All debt payments MUST be routed to the dynamic endpoint: 
// -> app/api/debts/[id]/route.ts 
// 
// That endpoint safely handles the transaction, updates the original Sale status, 
// creates the Income record, and writes to the Activity Logs simultaneously.
// =============================================================================
export async function PUT(request: NextRequest) {
  // Added this to support the "Pay" Modal in your frontend
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Server Error" }, { status: 500 });
  const { pathname } = new URL(request.url);
  const debtId = pathname.split('/').pop(); // Grab ID from URL

  try {
    const { storeId, uid, userName } = await checkAuth(request, ['admin', 'manager', 'user']);
    const body = await request.json();
    const { amountPaid, paymentMethod } = body;
    const paid = parseFloat(amountPaid);

    if (!debtId || isNaN(paid) || paid <= 0) return NextResponse.json({ error: "Invalid Data" }, { status: 400 });

    await firestoreAdmin.runTransaction(async (t) => {
      const debtRef = firestoreAdmin.collection("debits").doc(debtId);
      const debtDoc = await t.get(debtRef);
      if (!debtDoc.exists) throw new Error("Debt not found");
      const debtData = debtDoc.data()!;

      if (debtData.storeId !== storeId) throw new Error("Unauthorized");

      const newPaid = (Number(debtData.totalPaid) || 0) + paid;
      const newDue = (Number(debtData.totalAmount) || 0) - newPaid;
      const status = newDue <= 0.05 ? 'paid' : 'partial';

      // Update Debt
      t.update(debtRef, {
        totalPaid: newPaid,
        amountDue: newDue < 0 ? 0 : newDue,
        status: status,
        isPaid: status === 'paid',
        paymentHistory: FieldValue.arrayUnion({
          amount: paid,
          method: paymentMethod || 'Cash',
          date: Timestamp.now(),
          recordedBy: userName
        }),
        updatedAt: Timestamp.now()
      });

      // Update Customer Total Owed
      if (debtData.customerId) {
        const custRef = firestoreAdmin.collection("customers").doc(debtData.customerId);
        t.update(custRef, { [`totalOwed.${debtData.currency}`]: FieldValue.increment(-paid) });
      }

      // Log Income
    // Log Income
      t.set(firestoreAdmin.collection("incomes").doc(), {
        storeId, branchId: debtData.branchId || 'main', uid, amount: paid, currency: debtData.currency,
        category: "Debt Collection", paymentMethod: paymentMethod || "Cash",
        relatedDebtId: debtId, createdAt: Timestamp.now()
      });
    });

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// 🗑️ DELETE - Remove Debt
// =============================================================================
export async function DELETE(request: NextRequest) {
  // Added to support the "Delete" button in your frontend
  if (!authAdmin || !firestoreAdmin) return NextResponse.json({ error: "Server Error" }, { status: 500 });
  const { pathname } = new URL(request.url);
  const debtId = pathname.split('/').pop();

  try {
    const { storeId } = await checkAuth(request, ['admin', 'manager']);
    if (!debtId) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    await firestoreAdmin.runTransaction(async (t) => {
      const debtRef = firestoreAdmin.collection("debits").doc(debtId);
      const debtDoc = await t.get(debtRef);
      if (!debtDoc.exists) throw new Error("Debt not found");
      const debtData = debtDoc.data()!;

      if (debtData.storeId !== storeId) throw new Error("Unauthorized");

      // Reverse Customer Owed
      if (debtData.customerId && debtData.amountDue > 0) {
        const custRef = firestoreAdmin.collection("customers").doc(debtData.customerId);
        t.update(custRef, { [`totalOwed.${debtData.currency}`]: FieldValue.increment(-debtData.amountDue) });
      }

      t.delete(debtRef);
    });

    await clearReportsCache(storeId);
    return NextResponse.json({ success: true });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
