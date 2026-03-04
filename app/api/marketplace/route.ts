// File: app/api/marketplace/route.ts
// DESCRIPTION: Future-Proof Global Marketplace API.
// FEATURES: Cursor Pagination, Server-Side Filtering, Cross-Origin Mobile Support.

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";

export async function GET(request: NextRequest) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "DB not configured" }, { status: 500 });
  }

  try {
    const db = firestoreAdmin;
    const { searchParams } = new URL(request.url);
    
    // Pagination parameters
    const limit = parseInt(searchParams.get("limit") || "40");
    const lastDocId = searchParams.get("lastDocId");

    // 1. Build the Firestore Query
    let productsQuery = db.collection("products")
      .orderBy("createdAt", "desc");

    // If we have a cursor, start AFTER that document for infinite scrolling
    if (lastDocId) {
      const lastDocSnap = await db.collection("products").doc(lastDocId).get();
      if (lastDocSnap.exists) {
        productsQuery = productsQuery.startAfter(lastDocSnap);
      }
    }

    // Fetch the batch
    const productsSnap = await productsQuery.limit(limit).get();

    // 2. SERVER-SIDE FILTERING (Saves Bandwidth & Processing Power)
    const validRawProducts = [];
    let lastProcessedId = null;

    for (const doc of productsSnap.docs) {
      lastProcessedId = doc.id; // Keep track of the last ID for the next page
      const data = doc.data() as any;

      // STRICT RULES: Only process items that actually have images and are in stock
      const hasImage = data.imageUrl && data.imageUrl.trim() !== "";
      const inStock = (data.quantity || 0) > 0;
      const hasPrices = data.salePrices && Object.keys(data.salePrices).length > 0;

      if (hasImage && inStock && hasPrices) {
        validRawProducts.push({ id: doc.id, ...data });
      }
    }

    // 3. Extract unique store IDs
    const uniqueStoreIds = [...new Set(validRawProducts.map(p => p.storeId).filter(Boolean))] as string[];

    // 4. Fetch Store Profiles (Batch fetching for speed)
    const storeProfiles: Record<string, any> = {};
    if (uniqueStoreIds.length > 0) {
      const storePromises = uniqueStoreIds.map(id => db.collection("stores").doc(id).get());
      const storeDocs = await Promise.all(storePromises);
      
      storeDocs.forEach(doc => {
        if (doc.exists) {
          const data = doc.data() as any;
          storeProfiles[doc.id] = {
            name: data?.name || data?.storeName || "Unknown Store",
            currency: data?.primaryCurrency || "USD",
            logoUrl: data?.logoUrl || null
          };
        }
      });
    }

    // 5. Combine & Format the Final Payload
    const marketplaceProducts = validRawProducts.map(product => {
      const storeInfo = storeProfiles[product.storeId] || { name: "Unknown Store", currency: "USD" };
      
      return {
        id: product.id,
        storeId: product.storeId,
        storeName: storeInfo.name,
        // Send the full pricing object so the frontend can filter by ANY currency dynamically
        salePrices: product.salePrices || {}, 
        name: product.name,
        category: product.category || "General",
        quantity: product.quantity || 0,
        imageUrl: product.imageUrl,
        createdAt: product.createdAt ? product.createdAt.toDate().toISOString() : null,
      };
    });

    // 6. Return Data + Pagination Cursor
    return NextResponse.json({ 
      products: marketplaceProducts,
      nextCursor: productsSnap.docs.length === limit ? lastProcessedId : null // If we hit the limit, there's a next page
    }, { 
      status: 200,
      // Future-proofing: Allow your Flutter Mobile App to fetch from this API later
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
      }
    });

  } catch (error: any) {
    console.error("[Marketplace API] Error:", error.message);
    return NextResponse.json({ error: "Failed to load marketplace." }, { status: 500 });
  }
}