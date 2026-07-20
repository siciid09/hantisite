import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

// --- Middleware: Super Admin Auth Check ---
async function checkSuperAdminAuth(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("401 - Unauthorized: No token provided.");
  }
  const token = authHeader.split("Bearer ")[1];
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  if (!userDoc.exists) throw new Error("401 - Unauthorized: User record not found.");

  const userData = userDoc.data()!;
  if (userData.role !== "sadmin") {
    console.warn(`[SECURITY] Unauthorized usersnon API access attempt by UID: ${uid}`);
    throw new Error("403 - Forbidden: Access denied.");
  }
  
  return { uid, role: userData.role, email: userData.email };
}

// --- Helper: Convert Firestore Timestamps to ISO Strings ---
const convertTimestamps = (data: any) => {
  if (!data) return data;
  const newObj: { [key: string]: any } = {};
  for (const key of Object.keys(data)) {
    const value = data[key];
    if (value && typeof value.toDate === 'function') {
      newObj[key] = value.toDate().toISOString();
    } else {
      newObj[key] = value;
    }
  }
  return newObj;
};

// ============================================================================
// GET: Fetch all users across the platform
// ============================================================================
export async function GET(request: NextRequest) {
  try {
    await checkSuperAdminAuth(request);
    
    const usersSnap = await firestoreAdmin.collection("users").orderBy("createdAt", "desc").get();
    
    const users = usersSnap.docs.map(doc => {
      const data = doc.data();
      return convertTimestamps({
        id: doc.id,
        uid: doc.id, // Usually doc.id and uid are identical in Firebase
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        role: data.role || "staff",
        status: data.status || "active",
        storeId: data.storeId || "",
        createdAt: data.createdAt,
      });
    });

    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    console.error("[USERS_API_GET] Error:", error.message);
    const status = error.message.startsWith("401") ? 401 : error.message.startsWith("403") ? 403 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}

// ============================================================================
// PUT: Update user role or ban/active status
// ============================================================================
export async function PUT(request: NextRequest) {
  try {
    await checkSuperAdminAuth(request);
    const body = await request.json();
    const { action, data } = body;

    if (!action || !data || !data.userId) {
      throw new Error("400 - Bad Request: Missing action or userId.");
    }

    const userRef = firestoreAdmin.collection("users").doc(data.userId);

    if (action === "updateRole") {
      if (!data.role) throw new Error("400 - Role is required.");
      await userRef.update({
        role: data.role,
        updatedAt: FieldValue.serverTimestamp()
      });
      return NextResponse.json({ success: true, message: "Role updated successfully." });
    }

    if (action === "toggleBanStatus") {
      if (!data.status) throw new Error("400 - Status is required.");
      // Can be "approved", "active", "banned", "suspended"
      await userRef.update({
        status: data.status,
        updatedAt: FieldValue.serverTimestamp()
      });
      return NextResponse.json({ success: true, message: "Status updated successfully." });
    }

    throw new Error("400 - Invalid PUT action specified.");
  } catch (error: any) {
    console.error("[USERS_API_PUT] Error:", error.message);
    const status = error.message.startsWith("40") ? parseInt(error.message.substring(0, 3)) : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}

// ============================================================================
// DELETE: Remove a user entirely (Firestore + Auth)
// ============================================================================
export async function DELETE(request: NextRequest) {
  try {
    await checkSuperAdminAuth(request);
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("id");

    if (!userId) {
      throw new Error("400 - Bad Request: User ID is required.");
    }

    // 1. Delete from Firestore Database
    await firestoreAdmin.collection("users").doc(userId).delete();

    // 2. Delete from Firebase Authentication
    try {
      await authAdmin.deleteUser(userId);
    } catch (authError: any) {
      console.warn(`[USERS_API_DELETE] Auth user not found or already deleted: ${userId}`);
      // Non-fatal if the user was already deleted from Auth manually
    }

    return NextResponse.json({ success: true, message: "User deleted successfully." });
  } catch (error: any) {
    console.error("[USERS_API_DELETE] Error:", error.message);
    const status = error.message.startsWith("40") ? parseInt(error.message.substring(0, 3)) : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}