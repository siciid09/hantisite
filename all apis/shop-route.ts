// File: app/api/shop/route.ts
//
// DESCRIPTION:
// Public-facing API for the Customer E-Commerce App. 
// Fetches the store profile and its available products.
//
// SECURITY: 
// - No Bearer token required (Public Read).
// - Explicitly STRIPS OUT sensitive data like `costPrices` and creator IDs.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";

export async function GET(request: NextRequest) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Server Error: Database not configured." }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get("storeId");
    
    // Pagination & Filtering
    const limit = parseInt(searchParams.get("limit") || "20");
    const category = searchParams.get("category");
    const startAfter = searchParams.get("startAfter"); // Product ID for pagination

    if (!storeId) {
      return NextResponse.json({ error: "Missing required parameter: storeId" }, { status: 400 });
    }

    const db = firestoreAdmin;

    // 1. Fetch Store Profile (The Storefront details)
    const storeDoc = await db.collection("stores").doc(storeId).get();
    
    if (!storeDoc.exists) {
      return NextResponse.json({ error: "Store not found." }, { status: 404 });
    }

    const storeData = storeDoc.data()!;
    
    // 🛡️ SECURITY: Only expose public store info
    const safeStoreProfile = {
      id: storeDoc.id,
      name: storeData.name || storeData.storeName || "Unknown Store",
      description: storeData.description || "",
      address: storeData.address || storeData.storeAddress || "",
      phone: storeData.phone || storeData.storePhone || "",
      currencies: storeData.currencies || ["USD"],
      primaryCurrency: storeData.primaryCurrency || "USD",
      logoUrl: storeData.logoUrl || null,
    };

    // 2. Fetch Public Products
    let productsQuery = db.collection("products")
      .where("storeId", "==", storeId)
      .orderBy("name");

    // Filter by category if requested
    if (category && category !== "All" && category !== "Dhammaan") {
      productsQuery = productsQuery.where("category", "==", category);
    }

    // Pagination: Start after a specific document
    if (startAfter) {
      const lastDoc = await db.collection("products").doc(startAfter).get();
      if (lastDoc.exists) {
        productsQuery = productsQuery.startAfter(lastDoc);
      }
    }

    const productsSnap = await productsQuery.limit(limit).get();

    // 🛡️ SECURITY: Map products to ONLY include safe, public fields
    const publicProducts = productsSnap.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        searchName: data.searchName,
        description: data.description || "",
        category: data.category || "Uncategorized",
        quantity: data.quantity || 0, // Customer app needs this to prevent overselling!
        salePrices: data.salePrices || {}, // Contains dynamic currencies like { USD: 10, EUR: 9 }
        imageUrl: data.imageUrl || null,
        options: data.options || [], // e.g., Sizes, Colors
        // 🚫 NOTICE: costPrices, createdBy, and salesCount are INTENTIONALLY left out!
      };
    });

    const lastDocId = publicProducts.length > 0 ? publicProducts[publicProducts.length - 1].id : null;

    // 3. Return the payload
    return NextResponse.json({
      store: safeStoreProfile,
      products: publicProducts,
      lastDocId, // Use this on the mobile app to fetch the next page
    }, { status: 200 });

  } catch (error: any) {
    console.error("[Public Shop API GET] Error:", error.message);
    return NextResponse.json({ error: "Failed to load shop data." }, { status: 500 });
  }
}