// File: app/api/reviews/route.ts
import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";
import { Timestamp } from "firebase-admin/firestore";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  if (!productId) return NextResponse.json({ error: "Product ID required" }, { status: 400 });

  try {
    const db = firestoreAdmin;
    const snap = await db.collection("products_reviews")
      .where("productId", "==", productId)
      .orderBy("createdAt", "desc")
      .get();

    const reviews = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json({ reviews }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, storeId, userName, rating, comment } = body;

    if (!productId || !rating || !userName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = firestoreAdmin;
    const newReview = {
      productId,
      storeId,
      userName,
      rating: Number(rating),
      comment,
      createdAt: Timestamp.now(),
    };

    const docRef = await db.collection("products_reviews").add(newReview);
    return NextResponse.json({ success: true, id: docRef.id }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}