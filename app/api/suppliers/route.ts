import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { Timestamp } from "firebase-admin/firestore";

// --- Helper: Auth Check ---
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
// 🔎 GET - Fetch Suppliers (with Pagination & Search)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { storeId } = await getAuth(request);
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const searchQuery = searchParams.get("searchQuery")?.toLowerCase() || "";
    const branchId = searchParams.get("branchId"); 
    
    let query = firestoreAdmin.collection("suppliers")
      .where("storeId", "==", storeId);

    // <-- FIX: Filter suppliers securely by active branch -->
    if (branchId && branchId !== "all") {
      query = query.where("registeredAtBranch", "==", branchId);
    }

    query = query.orderBy("createdAt", "desc");
    const snapshot = await query.get();
    
    let suppliers = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      totalOwed: doc.data().totalOwed || 0,
      totalSpent: doc.data().totalSpent || 0,
    }));

    if (searchQuery) {
      suppliers = suppliers.filter((s: any) => 
        s.name.toLowerCase().includes(searchQuery) ||
        s.phone.includes(searchQuery)
      );
    }

    const total = suppliers.length;
    const start = (page - 1) * limit;
    const paginatedSuppliers = suppliers.slice(start, start + limit);

    return NextResponse.json({
      suppliers: paginatedSuppliers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        hasMore: start + limit < total
      }
    });

  } catch (error: any) {
    if (error.message.includes("requires an index")) {
        const urlMatch = error.message.match(/(https:\/\/console\.firebase\.google\.com[^\s]+)/);
        const url = urlMatch ? urlMatch[0] : "";
        return NextResponse.json({ error: `Missing Index. Firebase needs you to build an index for this query. ${url}` }, { status: 500 });
    }
    console.error("[Suppliers GET] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// ➕ POST - Create New Supplier
// -----------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  try {
    const { storeId, uid, role } = await getAuth(request);
    if (role === "hr" || role === "cashier" || role === "user") return NextResponse.json({ error: "Permission Denied" }, { status: 403 });
    const body = await request.json();

    // <-- FIX: Extracted branchId from body
    const { branchId, name, phone, email, address, whatsapp, contactPerson } = body;

    if (!name || !phone) {
      return NextResponse.json({ error: "Name and Phone are required." }, { status: 400 });
    }

    const newSupplier = {
      name,
      phone,
      email: email || "",
      address: address || "",
      whatsapp: whatsapp || "",
      contactPerson: contactPerson || "",
      registeredAtBranch: branchId || 'main',
      totalOwed: 0,
      totalSpent: 0,
      storeId,
      createdBy: uid,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await firestoreAdmin.collection("suppliers").add(newSupplier);
    return NextResponse.json({ success: true, id: docRef.id }, { status: 201 });

  } catch (error: any) {
    console.error("[Suppliers POST] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// ✏️ PUT - Update Existing Supplier
// -----------------------------------------------------------------------------
export async function PUT(request: NextRequest) {
  try {
    const { storeId, role } = await getAuth(request);
    if (role === "hr" || role === "cashier" || role === "user") return NextResponse.json({ error: "Permission Denied" }, { status: 403 });
    const body = await request.json();

    const { id, name, phone, email, address, whatsapp, contactPerson } = body;

    if (!id) {
      return NextResponse.json({ error: "Supplier ID is required for update." }, { status: 400 });
    }

    const supplierRef = firestoreAdmin.collection("suppliers").doc(id);
    const doc = await supplierRef.get();

    if (!doc.exists) {
      return NextResponse.json({ error: "Supplier not found." }, { status: 404 });
    }

    if (doc.data()?.storeId !== storeId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    await supplierRef.update({
      name, phone, email: email || "", address: address || "",
      whatsapp: whatsapp || "", contactPerson: contactPerson || "",
      updatedAt: Timestamp.now(),
    });

    return NextResponse.json({ success: true, message: "Supplier updated." });

  } catch (error: any) {
    console.error("[Suppliers PUT] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}