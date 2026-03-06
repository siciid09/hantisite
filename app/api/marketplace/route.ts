// File: app/api/marketplace/route.ts
import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";

export async function GET(request: NextRequest) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "DB not configured" }, { status: 500 });
  }

  try {
    const db = firestoreAdmin;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "40");
    const lastDocId = searchParams.get("lastDocId");

    // 1. Fetch products for the current view
    let productsQuery = db.collection("products").orderBy("createdAt", "desc");
    if (lastDocId) {
      const lastDocSnap = await db.collection("products").doc(lastDocId).get();
      if (lastDocSnap.exists) productsQuery = productsQuery.startAfter(lastDocSnap);
    }
    const productsSnap = await productsQuery.limit(limit).get();

    // 2. Fetch the GLOBAL MAX PRICE (Essential for the slider ceiling)
    // We query the single most expensive item in USD to establish the slider limit
    const maxPriceQuery = await db.collection("products")
      .orderBy("salePrices.USD", "desc")
      .limit(1)
      .get();
    
    let globalMax = 10000; // Default fallback
    if (!maxPriceQuery.empty) {
      const topProduct = maxPriceQuery.docs[0].data();
      globalMax = topProduct.salePrices?.USD || 10000;
    }

    const validRawProducts = [];
    let lastProcessedId = null;

    for (const doc of productsSnap.docs) {
      lastProcessedId = doc.id;
      const data = doc.data() as any;
      if (data.imageUrl && (data.quantity || 0) > 0 && data.salePrices) {
        validRawProducts.push({ id: doc.id, ...data });
      }
    }

    const uniqueStoreIds = [...new Set(validRawProducts.map(p => p.storeId).filter(Boolean))] as string[];
    const storeProfiles: Record<string, any> = {};
    if (uniqueStoreIds.length > 0) {
      const storeDocs = await Promise.all(uniqueStoreIds.map(id => db.collection("stores").doc(id).get()));
      storeDocs.forEach(doc => {
        if (doc.exists) {
          const data = doc.data() as any;
          storeProfiles[doc.id] = {
            name: data?.name || data?.storeName || "Unknown Store",
            currency: data?.primaryCurrency || "USD"
          };
        }
      });
    }

    const marketplaceProducts = validRawProducts.map(product => {
      const storeInfo = storeProfiles[product.storeId] || { name: "Unknown Store", currency: "USD" };
      return {
        id: product.id,
        storeId: product.storeId,
        storeName: storeInfo.name,
        salePrices: product.salePrices || {}, 
        name: product.name,
        category: product.category || "General",
        quantity: product.quantity || 0,
        imageUrl: product.imageUrl,
        createdAt: product.createdAt ? product.createdAt.toDate().toISOString() : null,
      };
    });

    return NextResponse.json({ 
      products: marketplaceProducts,
      maxPriceCeiling: globalMax, // Send the dynamic ceiling to frontend
      nextCursor: productsSnap.docs.length === limit ? lastProcessedId : null 
    }, { 
      status: 200,
      headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' }
    });

  } catch (error: any) {
    console.error("[Marketplace API] Error:", error.message);
    return NextResponse.json({ error: "Failed to load marketplace." }, { status: 500 });
  }
}