// -----------------------------------------------------------------------------
// File: app/api/customers/route.ts
//
// --- FINAL OPTIMIZATIONS ---
// 1. (COST) 'List' view defaults to LIMIT 20. Never dumps "All" (Silent Killer Fix).
// 2. (SEARCH) Implements efficient 'startAt' search for Dropdowns.
// 3. (LOGIC) 'Balances' uses correct 'in' query for statuses.
// 4. (SAFETY) All Dates converted to ISO strings.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { Timestamp, FieldValue, AggregateField } from "firebase-admin/firestore";
import dayjs from "dayjs";

// --- Helper: Auth ---
async function checkAuth(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split("Bearer ")[1];
  if (!token) throw new Error("Unauthorized.");
  const decodedToken = await authAdmin.verifyIdToken(token);
  const userDoc = await firestoreAdmin.collection("users").doc(decodedToken.uid).get();
  return { 
    uid: decodedToken.uid, 
    storeId: userDoc.data()?.storeId,
    role: userDoc.data()?.role
  };
}

// -----------------------------------------------------------------------------
// 🚀 GET Handler (Fetch Data for Tabs & Dropdowns)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId } = await checkAuth(request);
    const { searchParams } = new URL(request.url);
    
    const tab = searchParams.get("tab") || "list"; // 'list', 'balances', or 'dashboard'
    const searchQuery = searchParams.get("search"); // User typing in dropdown
    const limit = parseInt(searchParams.get("limit") || "20");
    const page = parseInt(searchParams.get("page") || "1");
    const branchId = searchParams.get("branchId"); // <-- Catch branchId

    let data;

    switch (tab) {
      // --- TAB 1: Customer List / Dropdown Search ---
      case "list": {
        const customersRef = firestoreAdmin.collection("customers");
        
        // 🔴 ENTERPRISE ERP FIX: Customers are company-wide entities.
        // We purposefully DO NOT filter by branchId here, allowing any branch
        // to search, serve, and view any customer across the entire company.
        let query = customersRef.where("storeId", "==", storeId);

        // 🔎 SEARCH LOGIC (Cost Saver)
        if (searchQuery) {
            query = query
                .orderBy("name")
                .startAt(searchQuery)
                .endAt(searchQuery + "\uf8ff");
        } else {
            // If NO search, just show most recent or alphabetical top 20
            query = query.orderBy("createdAt", "desc");
        }

        const snapshot = await query
            .limit(limit)
            .offset((page - 1) * limit)
            .get();

        data = snapshot.docs.map(doc => {
           const d = doc.data();
           return { 
             id: doc.id, 
             ...d,
             createdAt: (d.createdAt as Timestamp)?.toDate().toISOString() || null
           };
        });
        break;
      }

      // --- TAB 2: Customer Balances / Credits ---
      case "balances": {
        // (CRITICAL FIX) Use "in" for multiple statuses
        let debitsQuery = firestoreAdmin.collection("debits")
          .where("storeId", "==", storeId)
          .where("status", "in", ["unpaid", "partial"]);
          
        if (branchId && branchId !== "all") {
          debitsQuery = debitsQuery.where("branchId", "==", branchId);
        }

        const snapshot = await debitsQuery
          .orderBy("createdAt", "desc")
          .get();
          
        data = snapshot.docs.map(doc => {
          const d = doc.data();
          return {
            id: doc.id,
            ...d,
            createdAt: (d.createdAt as Timestamp)?.toDate().toISOString() || null
          };
        });
        break;
      }

      // --- TAB 3: Dashboard Count (Aggregation) ---
      case "dashboard": {
         // Cheap count query (1 read)
         // 🔴 ENTERPRISE ERP FIX: Show total company-wide customers on the dashboard.
         let countQuery = firestoreAdmin.collection("customers").where("storeId", "==", storeId);

         const aggSnap = await countQuery
            .aggregate({ count: AggregateField.count() })
            .get();
         
         return NextResponse.json({ totalCustomers: aggSnap.data().count }, { status: 200 });
      }

      default:
        return NextResponse.json({ error: `Invalid tab: ${tab}` }, { status: 400 });
    }

    return NextResponse.json(data, { status: 200 });

  } catch (error: any) {
    if (error.message.includes("requires an index")) {
        // Firebase gives us the exact URL in the error message. Let's extract it!
        const urlMatch = error.message.match(/(https:\/\/console\.firebase\.google\.com[^\s]+)/);
        const url = urlMatch ? urlMatch[0] : "";
        return NextResponse.json({ 
            error: `Missing Index. Firebase needs you to build an index for this query. ${url}` 
        }, { status: 500 });
    }
    console.error("[Customers API GET] Error:", error.message);
    return NextResponse.json({ error: `Failed to load data. ${error.message}` }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// 🚀 POST Handler (Create New Customers)
// -----------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId, role } = await checkAuth(request);
    if (role === "hr" || role === "user") return NextResponse.json({ error: "Permission Denied: View-only access." }, { status: 403 });
    const body = await request.json();
    
    const { branchId, name, phone, email, address } = body;
    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    
    const docRef = await firestoreAdmin.collection("customers").add({
      name,
      phone: phone || null,
      email: email || null,
      address: address || null,
      storeId,
      registeredAtBranch: branchId || 'main', // <-- Track where customer originated
      createdAt: Timestamp.now(),
      totalSpent: {}, 
      totalOwed: {}, 
    });
    return NextResponse.json({ id: docRef.id, ...body }, { status: 201 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// 🚀 PUT Handler (Update Customers, Pay Balances)
// -----------------------------------------------------------------------------
export async function PUT(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId, uid, role } = await checkAuth(request);
    if (role === "hr" || role === "user") return NextResponse.json({ error: "Permission Denied: View-only access." }, { status: 403 });
    const body = await request.json();
    const type = body.type;

    switch (type) {
      // --- Update a Customer ---
      case "update_customer": {
        const { branchId, id, name, phone, email, address } = body;
        if (!id || !name) return NextResponse.json({ error: "ID and Name required" }, { status: 400 });
        
        const docRef = firestoreAdmin.collection("customers").doc(id);
        const doc = await docRef.get();
        if (!doc.exists || doc.data()?.storeId !== storeId) {
          return NextResponse.json({ error: "Customer not found" }, { status: 404 });
        }

        const updatePayload: any = { name, phone, email, address };
        if (branchId && branchId !== "all") updatePayload.lastVisitedBranch = branchId;

        await docRef.update(updatePayload);
        return NextResponse.json({ success: true }, { status: 200 });
      
      }

      // --- Mark a Debit as Paid ---
      case "pay_balance": {
        const { debitId, paymentMethod } = body;
        if (!debitId) return NextResponse.json({ error: "Debit ID required" }, { status: 400 });

        const docRef = firestoreAdmin.collection("debits").doc(debitId);
        
        // Use Transaction to keep data safe
        await firestoreAdmin.runTransaction(async (transaction) => {
          const doc = await transaction.get(docRef);
          if (!doc.exists || doc.data()?.storeId !== storeId) {
            throw new Error("Debit not found");
          }

          const debtData = doc.data()!;
          
          // 1. Update Debit Status
          transaction.update(docRef, {
            totalPaid: FieldValue.increment(debtData.amountDue),
            isPaid: true,
            status: "paid",
            amountDue: 0,
            paidAt: Timestamp.now(),
            paymentHistory: FieldValue.arrayUnion({
              amount: debtData.amountDue,
              date: Timestamp.now(),
              method: paymentMethod || "Cash",
              recordedBy: uid,
            }),
          });

          // 2. Reduce Customer Owed Amount
          if (debtData.customerId) {
            const customerRef = firestoreAdmin.collection("customers").doc(debtData.customerId);
            const currencyKey = `totalOwed.${debtData.currency}`;
            // Subtract the amount due from their total
            transaction.update(customerRef, {
              [currencyKey]: FieldValue.increment(-debtData.amountDue)
            });

            // Ledger Fix: Record balance retrieval as an explicit cash inflow record
            const incomeRef = firestoreAdmin.collection("incomes").doc();
            transaction.set(incomeRef, {
              storeId,
              branchId: debtData.branchId || 'main',
              customerId: debtData.customerId,
              amount: debtData.amountDue,
              currency: debtData.currency,
              category: "Debt Collection",
              paymentMethod: paymentMethod || "Cash",
              notes: `Debt payoff logged via balance adjustment workflow`,
              ...(debtData.relatedSaleId ? { relatedSaleId: debtData.relatedSaleId } : {}),
              createdAt: Timestamp.now()
            });
          }
        });
        
        await clearReportsCache(storeId);
        return NextResponse.json({ success: true }, { status: 200 });
      }

      default:
        return NextResponse.json({ error: "Invalid PUT type" }, { status: 400 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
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
// -----------------------------------------------------------------------------
// 🚀 DELETE Handler (Delete Customers)
// -----------------------------------------------------------------------------
export async function DELETE(request: NextRequest) {
    if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId, role } = await checkAuth(request);
    if (role !== 'admin') {
      return NextResponse.json({ error: "Access denied. Admin permissions required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    
    const docRef = firestoreAdmin.collection("customers").doc(id);
    const doc = await docRef.get();
    if (!doc.exists || doc.data()?.storeId !== storeId) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    await docRef.delete();
    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}