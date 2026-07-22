// -----------------------------------------------------------------------------
// File: app/api/products/[id]/route.ts
// 
// DESCRIPTION:
// Fetches detailed data for a SINGLE product.
// 
// OPTIMIZATIONS:
// 1. (Reads) Limits Sales & Adjustment history to the last 20 items.
// 2. (Query) Uses 'productIds' array-contains for fast lookup.
// 3. (Security) Enforces 'admin' role check.
// 4. (Next.js 16) properly awaits 'params'.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { Timestamp } from "firebase-admin/firestore";

// --- Helper: checkAuth (Secure Role Check) ---
async function checkAuth(request: NextRequest) {
  if (!authAdmin) throw new Error("Auth Admin is not initialized.");
  if (!firestoreAdmin) throw new Error("Firestore Admin is not initialized.");

  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split("Bearer ")[1];
  if (!token) throw new Error("Unauthorized.");
  
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  
  if (!userDoc.exists) throw new Error("User not found.");

  const userData = userDoc.data();
  const storeId = userData?.storeId;
  const userRole = userData?.role;

  if (!storeId) throw new Error("User has no store.");

  // 🛡️ SECURITY: Admin or Manager Access
  if (userRole !== 'admin' && userRole !== 'manager') {
    throw new Error("Access denied. Admin or Manager permissions required.");
  }
  
  return { uid, storeId, userName: userData?.name || "System User" };
}

// =============================================================================
// 📦 GET - Fetch Single Product Details + Recent History
// =============================================================================
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> } // Fix for Next.js 15/16
) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }
  
  try {
    const { storeId } = await checkAuth(request);
    const { id: productId } = await params; 
    const db = firestoreAdmin;

    // 1. Fetch Product Document (Cost: 1 Read)
    const productRef = db.collection("products").doc(productId);
    const productDoc = await productRef.get();

    if (!productDoc.exists || productDoc.data()?.storeId !== storeId) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const productData = productDoc.data();

    // 2. Fetch Sales History (Cost: Max 20 Reads)
    // We use 'productIds' (array) instead of searching inside the 'items' map
    const salesQuery = db.collection("sales")
      .where("storeId", "==", storeId)
      .where("productIds", "array-contains", productId) 
      .orderBy("createdAt", "desc")
      .limit(20); // Limit to save money

    // 3. Fetch Adjustment History (Cost: Max 20 Reads)
    const adjustmentsQuery = db.collection("inventory_transactions") // <-- V2 Ledger
      .where("storeId", "==", storeId)
      .where("productId", "==", productId)
      .orderBy("timestamp", "desc")
      .limit(20); // Limit to save money

    // Execute queries in parallel
    const [salesSnap, adjustmentsSnap] = await Promise.all([
      salesQuery.get(),
      adjustmentsQuery.get()
    ]);

    // 4. Process Sales Data
    let totalUnitsSold = 0;
    let totalRevenue = 0;
    
    const salesHistory = salesSnap.docs.map(doc => {
        const sale = doc.data();
        // Find the specific item line for this product to get Qty/Price
        const saleItem = sale.items.find((item: any) => item.productId === productId);
        
        if (saleItem) {
            const quantity = saleItem.quantity || 0;
            const price = saleItem.pricePerUnit || 0;
            
            totalUnitsSold += quantity;
            // NOTE: no FX conversion available here — this still only sums
            // native-USD sales. If most sales are non-USD, surface a
            // currency-labelled total instead of implying it's complete.
            if (sale.invoiceCurrency === "USD") {
                totalRevenue += (quantity * price);
            }
        }
        
        return { 
            id: doc.id,
            invoiceId: sale.invoiceId,
            createdAt: (sale.createdAt as Timestamp).toDate().toISOString(),
            quantitySold: saleItem?.quantity || 0,
            salePrice: saleItem?.pricePerUnit || 0,
            currency: sale.invoiceCurrency
        };
    });
    
    // 5. Process Adjustment Data
    const adjustmentHistory = adjustmentsSnap.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id,
            reason: data.reason || data.type,
            timestamp: (data.timestamp as Timestamp).toDate().toISOString(),
            change: data.change,
            newQuantity: data.newQuantity || 0,
            warehouseName: data.locationName || data.locationId || "Location", // V2 mapped name
        };
    });

    // 6. Return Data Hub Response
    return NextResponse.json({
      product: {
        id: productDoc.id,
        ...productData,
        // Convert timestamp to string for JSON safety
        createdAt: (productData?.createdAt as Timestamp)?.toDate().toISOString(),
      },
      kpis: {
        totalUnitsSold,
        totalRevenueUsd: totalRevenue, 
        currentStock: productData?.quantity || 0,
      },
      salesHistory,
      adjustmentHistory
    });

  } catch (error: any) {
    console.error("[Product[id] API GET] Error:", error.message);
    
    if (error.message.includes("Access denied")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    
    if (error.message.includes("array-contains")) {
       return NextResponse.json(
           { error: `Query failed. Missing Index. ${error.message}` },
           { status: 500 }
         );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
