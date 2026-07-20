import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

// --- Middleware: Basic Auth Check (For reading tutorials) ---
async function checkBasicAuth(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("401 - Unauthorized: No token provided.");
  }
  const token = authHeader.split("Bearer ")[1];
  const decodedToken = await authAdmin.verifyIdToken(token);
  return { uid: decodedToken.uid };
}

// --- Middleware: Super Admin Auth Check (For modifying tutorials) ---
async function checkSuperAdminAuth(request: NextRequest) {
  const { uid } = await checkBasicAuth(request);
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  
  if (!userDoc.exists || userDoc.data()?.role !== "sadmin") {
    throw new Error("403 - Forbidden: Super Admin access required.");
  }
  return uid;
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
// GET: Fetch all tutorials (Authenticated users)
// ============================================================================
export async function GET(request: NextRequest) {
  try {
    await checkBasicAuth(request);
    
    // Optional: Return a single tutorial if 'id' is passed in query
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      const docSnap = await firestoreAdmin.collection("tutorials").doc(id).get();
      if (!docSnap.exists) throw new Error("404 - Tutorial not found.");
      return NextResponse.json(convertTimestamps({ id: docSnap.id, ...docSnap.data() }));
    }
    
    const tutorialsSnap = await firestoreAdmin.collection("tutorials").orderBy("createdAt", "desc").get();
    const tutorials = tutorialsSnap.docs.map(doc => convertTimestamps({ id: doc.id, ...doc.data() }));

    return NextResponse.json(tutorials);
  } catch (error: any) {
    console.error("[TUTORIALS_API_GET] Error:", error.message);
    const status = error.message.startsWith("40") ? parseInt(error.message.substring(0, 3)) : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}

// ============================================================================
// POST: Create a new tutorial (Super Admin Only)
// ============================================================================
export async function POST(request: NextRequest) {
  try {
    await checkSuperAdminAuth(request);
    const payload = await request.json();

    const newDocRef = firestoreAdmin.collection("tutorials").doc();
    const tutorialData = {
      ...payload,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await newDocRef.set(tutorialData);

    return NextResponse.json({ 
      success: true, 
      id: newDocRef.id, 
      message: "Tutorial created successfully." 
    });
  } catch (error: any) {
    console.error("[TUTORIALS_API_POST] Error:", error.message);
    const status = error.message.startsWith("40") ? parseInt(error.message.substring(0, 3)) : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}

// ============================================================================
// PUT: Update an existing tutorial (Super Admin Only)
// ============================================================================
export async function PUT(request: NextRequest) {
  try {
    await checkSuperAdminAuth(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const payload = await request.json();

    if (!id) {
      throw new Error("400 - Bad Request: Tutorial ID is required.");
    }

    const docRef = firestoreAdmin.collection("tutorials").doc(id);
    await docRef.update({
      ...payload,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, message: "Tutorial updated successfully." });
  } catch (error: any) {
    console.error("[TUTORIALS_API_PUT] Error:", error.message);
    const status = error.message.startsWith("40") ? parseInt(error.message.substring(0, 3)) : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}

// ============================================================================
// DELETE: Remove a tutorial (Super Admin Only)
// ============================================================================
export async function DELETE(request: NextRequest) {
  try {
    await checkSuperAdminAuth(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      throw new Error("400 - Bad Request: Tutorial ID is required.");
    }

    await firestoreAdmin.collection("tutorials").doc(id).delete();

    return NextResponse.json({ success: true, message: "Tutorial deleted successfully." });
  } catch (error: any) {
    console.error("[TUTORIALS_API_DELETE] Error:", error.message);
    const status = error.message.startsWith("40") ? parseInt(error.message.substring(0, 3)) : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}