// File: app/api/suppliers/route.ts
//
// --- FINAL OPTIMIZATIONS ---
// 1. (DROPDOWN FIX) Defaults to LIMIT 20. Supports 'startAt' search.
// 2. (COST) Uses 'AggregateField.count()' for dashboard view.
// 3. (SPEED) Reads pre-calculated 'totalOwed/Spent' directly from doc.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { Timestamp, AggregateField } from "firebase-admin/firestore";

// --- Helper: Auth ---
async function checkAuth(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split("Bearer ")[1];
  if (!token) throw new Error("Unauthorized.");
  
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  
  if (!userDoc.exists) throw new Error("User not found.");
  const storeId = userDoc.data()?.storeId;
  if (!storeId) throw new Error("User has no store.");
  
  return { storeId, uid };
}

// -----------------------------------------------------------------------------
// 📊 GET - Fetch Suppliers (Optimized for Dropdowns & Lists)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId } = await checkAuth(request);
    const { searchParams } = new URL(request.url);

    const view = searchParams.get("view"); // 'dashboard' or default
    const searchQuery = searchParams.get("search"); // For Dropdown typing
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20"); // Default low limit

    const suppliersRef = firestoreAdmin.collection("suppliers");
    let baseQuery = suppliersRef.where("storeId", "==", storeId);

    // 🚀 DASHBOARD VIEW (Cheap Aggregation)
    // Used to show "Total Suppliers: 150" without downloading them
    if (view === "dashboard") {
       const aggSnap = await baseQuery.aggregate({
         count: AggregateField.count()
       }).get();
       
       return NextResponse.json({ 
         totalSuppliers: aggSnap.data().count || 0 
       });
    }

    // 🔎 SEARCH LOGIC (For Dropdowns)
    if (searchQuery) {
        // Efficient string search (Case sensitive usually, ensure frontend sends correct casing)
        // If you need case-insensitive, you must save a lowercase 'searchName' on the doc.
        baseQuery = baseQuery
            .orderBy("name")
            .startAt(searchQuery)
            .endAt(searchQuery + "\uf8ff");
    } else {
        // Default List Order (Newest first)
        baseQuery = baseQuery.orderBy("createdAt", "desc");
    }

    // 🐢 PAGINATION
    const snapshot = await baseQuery
        .limit(limit)
        .offset((page - 1) * limit)
        .get();

    // Format Data (Read pre-calculated stats)
    const suppliers = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        // Ensure stats exist (default to 0 if cloud function hasn't run yet)
        totalOwed: data.totalOwed || 0,
        totalSpent: data.totalSpent || 0,
        createdAt: (data.createdAt as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
      };
    });

    return NextResponse.json({ suppliers });

  } catch (error: any) {
    console.error("[Suppliers API GET] Error:", error.stack || error.message);
    if (error.message.includes("requires an index")) {
        return NextResponse.json({ error: "Missing Index. Check Firebase Console." }, { status: 500 });
    }
    return NextResponse.json({ error: `Failed to load suppliers. ${error.message}` }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// ➕ POST - Create New Supplier
// -----------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId } = await checkAuth(request);
    const body = await request.json();

    if (!body.name) {
        return NextResponse.json({ error: "Supplier name is required." }, { status: 400 });
    }

    const newSupplier = {
      storeId,
      name: body.name,
      contactPerson: body.contactPerson || null,
      phone: body.phone || null,
      whatsapp: body.whatsapp || null, // Included as requested
      email: body.email || null,
      address: body.address || null,
      createdAt: Timestamp.now(),
      // Initialize stats to 0 (Updated by background Cloud Functions later)
      totalOwed: 0,
      totalSpent: 0,
    };

    const docRef = await firestoreAdmin.collection("suppliers").add(newSupplier);

    return NextResponse.json({ success: true, id: docRef.id, ...newSupplier }, { status: 201 });

  } catch (error: any) {
    console.error("[Suppliers API POST] Error:", error.stack || error.message);
    return NextResponse.json({ error: `Failed to create supplier. ${error.message}` }, { status: 500 });
  }
}
