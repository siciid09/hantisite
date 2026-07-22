import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";

export async function GET(request: NextRequest) {
  try {
    // 1. Auth Check
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.split("Bearer ")[1];
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const decodedToken = await authAdmin.verifyIdToken(token);
    const userDoc = await firestoreAdmin.collection("users").doc(decodedToken.uid).get();
    const storeId = userDoc.data()?.storeId;

    if (!storeId) return NextResponse.json({ error: "No store ID" }, { status: 400 });

    // 2. Fetch Branches (Warehouses)
    // Based on your api-products-route.ts, warehouses are stored as a subcollection under the store
    const branchesSnap = await firestoreAdmin
      .collection("stores")
      .doc(storeId)
      .collection("warehouses")
      .get();

    const branches = branchesSnap.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name,
      address: doc.data().address || "",
    }));

    return NextResponse.json({ branches });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}