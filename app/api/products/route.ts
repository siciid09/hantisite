import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { Timestamp, FieldValue } from "firebase-admin/firestore";

// --- TYPES ---
interface StoreStats {
  totalProducts: number;
  totalValue: Record<string, number>; // e.g. { "USD": 1000, "SLSH": 50000 }
  totalCost: Record<string, number>;
}

// --- HELPER: CHECK AUTH ---
async function checkAuth(request: NextRequest, requireAdmin = false) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized.");
  }
  const token = authHeader.split("Bearer ")[1];
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  if (!userDoc.exists) throw new Error("User not found.");

  const userData = userDoc.data();
  const storeId = userData?.storeId;
  const role = userData?.role || 'user';
  const userName = userData?.name || 'System';

  if (!storeId) throw new Error("User has no store.");
  
  if (requireAdmin && role !== 'admin' && role !== 'manager') {
    throw new Error("Forbidden: Insufficient permissions.");
  }

  return { storeId, uid, role, userName };
}

// --- HELPER: CATEGORY CACHE (LAZY LOADING) ---
// --- HELPER: CATEGORY CACHE (LAZY LOADING) ---
// --- HELPER: CATEGORY CACHE (LAZY LOADING) ---
async function getCategories(storeId: string) {
  const db = firestoreAdmin;
  const catMap = new Map<string, string>(); // Maps name -> id

  // ⚡ FIX: Returning objects so UI keys work correctly!
  const [productsSnap, manualCatsSnap] = await Promise.all([
    db.collection("products").where("storeId", "==", storeId).select("category").get(),
    db.collection("categories").where("storeId", "==", storeId).get()
  ]);

  productsSnap.forEach(doc => {
    const cat = doc.data().category;
    if (cat && cat !== "Uncategorized") catMap.set(cat, cat); // ID is name for auto-categories
  });
  
  manualCatsSnap.forEach(doc => {
    catMap.set(doc.data().name, doc.id); // Real ID for manual categories
  });

  return Array.from(catMap.entries())
    .map(([name, id]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// --- HELPER: UPDATE AGGREGATED STATS (THE MAGIC SAUCE) ---
function getStatsUpdates(
  currencyKeys: string[],
  oldQty: number,
  newQty: number,
  oldPrices: Record<string, number>,
  newPrices: Record<string, number>,
  oldCosts: Record<string, number>,
  newCosts: Record<string, number>
) {
  const updates: any = {};

  // Ensure USD is always considered in the keys loop
  const uniqueKeys = new Set([...currencyKeys, "USD"]);

  // Handle Product Count
  let countChange = 0;
  if (oldQty === -1 && newQty >= 0) countChange = 1; // Created
  else if (oldQty >= 0 && newQty === -1) countChange = -1; // Deleted

  if (countChange !== 0) {
    updates['totalProducts'] = FieldValue.increment(countChange);
  }

  // Handle Sales Value
  uniqueKeys.forEach(currency => {
    const oldVal = (oldQty === -1 || oldQty === 0) ? 0 : (oldQty * (oldPrices[currency] || 0));
    const newVal = (newQty === -1 || newQty === 0) ? 0 : (newQty * (newPrices[currency] || 0));
    const diff = newVal - oldVal;

    if (diff !== 0) {
      updates[`totalValue.${currency}`] = FieldValue.increment(diff);
    }
  });

  // Handle Cost Value
  uniqueKeys.forEach(currency => {
    const oldVal = (oldQty === -1 || oldQty === 0) ? 0 : (oldQty * (oldCosts[currency] || 0));
    const newVal = (newQty === -1 || newQty === 0) ? 0 : (newQty * (newPrices[currency] || 0));
    const diff = newVal - oldVal;

    if (diff !== 0) {
      updates[`totalCost.${currency}`] = FieldValue.increment(diff);
    }
  });

  return updates;
}

// =============================================================================
// 🔎 GET HANDLER (Optimized for Cost)
// =============================================================================
export async function GET(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

 try {
    const { storeId } = await checkAuth(request);
    const { searchParams } = new URL(request.url);
    const tab = searchParams.get("tab");
    const branchId = searchParams.get("branchId"); // <-- NEW: Catch the branch
    const db = firestoreAdmin;

    switch (tab) {
      // --- SUB-CASE: STOCK KPIs (Enhanced with Aggressive Live Math) ---
      case "stock": {
        const productId = searchParams.get("productId");
        
       if (productId) {
          let stockQuery = db.collection("stock_levels")
            .where("storeId", "==", storeId)
            .where("productId", "==", productId);
            
          // <-- NEW: Ensure we only check stock for the active branch
          if (branchId && branchId !== "all") {
            stockQuery = stockQuery.where("warehouseId", "==", branchId);
          }
          
          const stockSnap = await stockQuery.get();
          const stockLevels = stockSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          return NextResponse.json(stockLevels);
        }
        
       const statsRef = db.collection("store_stats").doc(storeId);
        let productsRef: any = db.collection("products").where("storeId", "==", storeId);

        // <-- FIX: Filter products by branch to calculate branch-specific KPIs! -->
        if (branchId && branchId !== "all") {
          productsRef = productsRef.where("branchId", "==", branchId);
        }

        // FIX: Fetch the new 'prolocations' collection instead of touching global warehouses // FIX: Fetch the new 'prolocations' collection instead of touching global warehouses
        const prolocationsSnap = await db.collection("prolocations").where("storeId", "==", storeId).orderBy("name").get();
        const now = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(now.getDate() + 30);

        // Fetch Stats, Products, and other KPIs
        const [statsDoc, productsSnap, outStockSnap, lowStockSnap, expiredSnap, expiringSoonSnap] = await Promise.all([
          statsRef.get(),
          productsRef.get(),
          productsRef.where("quantity", "<=", 0).count().get(),
          productsRef.where("quantity", ">", 0).where("quantity", "<=", 10).count().get(),
          productsRef.where("expiryDate", "<", now).count().get(), 
          productsRef.where("expiryDate", ">", now).where("expiryDate", "<=", thirtyDaysFromNow).count().get(),
        ]);

       const products = productsSnap.docs.map((doc: any) => doc.data());
        const totalCount = productsSnap.size;
        let statsData = statsDoc.exists ? statsDoc.data() as StoreStats : { totalProducts: 0, totalValue: {}, totalCost: {} };
        
        // --- 🔴 FORCE LIVE CALCULATION (AGGRESSIVE FIX) ---
        // We do not trust the statsDoc for totals. We calculate fresh right now.
        let calculatedUsdValue = 0;
        let calculatedUsdCost = 0;

      
         products.forEach((p: any) => {
          const q = Number(p.quantity) || 0;
          // Ensure we grab the USD price, even if stored as string
          const price = Number(p.salePrices?.USD) || 0;
          const cost = Number(p.costPrices?.USD) || 0;
          
          if (q > 0) {
            calculatedUsdValue += (q * price);
            calculatedUsdCost += (q * cost);
          }
        });

        // Update the database with the REAL numbers in the background so other tabs get fixed eventually
        // <-- FIX: ONLY update global stats if we are on the Global View! -->
        if ((!branchId || branchId === "all") && (calculatedUsdValue !== statsData.totalValue?.USD || totalCount !== statsData.totalProducts)) {
           statsRef.set({
            totalProducts: totalCount,
            totalValue: { ...statsData.totalValue, USD: calculatedUsdValue },
            totalCost: { ...statsData.totalCost, USD: calculatedUsdCost }
          }, { merge: true }).catch(err => console.error("Background stats update failed", err));
        }

        return NextResponse.json({ 
          kpis: {
            totalProducts: totalCount,
            outOfStock: outStockSnap.data().count,
            lowStock: lowStockSnap.data().count,
            expired: expiredSnap.data().count, 
            expiringSoon: expiringSoonSnap.data().count,
            // Return the CALCULATED value, not the saved one
           stockValueMap: { ...statsData.totalValue, USD: calculatedUsdValue },
            costValueMap: { ...statsData.totalCost, USD: calculatedUsdCost }
          }, 
          prolocations: prolocationsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        });
      }

    case "products": {
        const limit = parseInt(searchParams.get("limit") || "10");
        const noLimit = searchParams.get("noLimit") === "true";
        const startAfter = searchParams.get("startAfter");
        const category = searchParams.get("category");
        const search = searchParams.get("search");

        let query = db.collection("products").where("storeId", "==", storeId);
        
        // <-- FIX: Securely filter products by branch! -->
        if (branchId && branchId !== "all") {
            query = query.where("branchId", "==", branchId);
        }

        if (search) {
          const searchLower = search.toLowerCase();
          query = query.orderBy("searchName").startAt(searchLower).endAt(searchLower + "\uf8ff");
        } else {
          query = query.orderBy("name");
        }
        
        if (category && category !== "All" && category !== "Dhammaan") {
          query = query.where("category", "==", category);
        }

        if (startAfter) {
          const lastDoc = await db.collection("products").doc(startAfter).get();
          if (lastDoc.exists) query = query.startAfter(lastDoc);
        }
        
        if (!noLimit) {
          query = query.limit(limit);
        }

        const snapshot = await query.get();
        const products = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: (doc.data().createdAt as Timestamp)?.toDate().toISOString(),
        }));
        
        const lastDocId = (!noLimit && products.length > 0) ? products[products.length - 1].id : null;
        return NextResponse.json({ products, lastDocId });
      }
      
      case "categories": {
        const categories = await getCategories(storeId);
        const brandSnap = await db.collection("brands").where("storeId", "==", storeId).orderBy("name").get();
        const brands = brandSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return NextResponse.json({ categories, brands });
      }// Add this inside the switch (tab) { ... } block in route.ts
case "reports": {
  const reportType = searchParams.get("report") || "low_stock";
  const currency = searchParams.get("currency") || "USD";
  let query = db.collection("products").where("storeId", "==", storeId);

  // <-- FIX: Filter reports by branch -->
  if (branchId && branchId !== "all") {
      query = query.where("branchId", "==", branchId);
  }

  if (reportType === "low_stock") {
    // Show items with 10 or fewer units
    query = query.where("quantity", "<=", 10).orderBy("quantity", "asc");
  } else if (reportType === "fast_moving") {
    // Note: This requires you to be storing a 'salesCount' field on your product docs
    query = query.orderBy("salesCount", "desc");
  } else if (reportType === "slow_moving") {
    query = query.orderBy("salesCount", "asc");
  }

  const snapshot = await query.limit(50).get();
  const reportData = snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      name: data.name,
      quantity: data.quantity || 0,
      salesCount: data.salesCount || 0,
      // Map the cost price based on the currency requested
      costPrice: data.costPrices?.[currency] || 0
    };
  });

  return NextResponse.json(reportData);
}
     case "adjustments": {
        let adjQuery = db.collection("inventory_adjustments")
          .where("storeId", "==", storeId);
          
        // <-- NEW: Filter adjustment history by branch
        if (branchId && branchId !== "all") {
          adjQuery = adjQuery.where("warehouseId", "==", branchId);
        }

        const adjSnap = await adjQuery
          .orderBy("timestamp", "desc")
          .limit(50) 
          .get();
          
        const adjustments = adjSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: (doc.data().timestamp as Timestamp).toDate().toISOString(),
        }));
        return NextResponse.json(adjustments);
      }

      case "warehouses": {
        const warehouseSnap = await db.collection("warehouses")
          .where("storeId", "==", storeId)
          .orderBy("name")
          .get();
        const warehouses = warehouseSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return NextResponse.json({ warehouses });
      }
      
      default:
        return NextResponse.json({ error: "Invalid tab parameter." }, { status: 400 });
    }
  } catch (error: any) {
    console.error("[Products API GET] Error:", error.message);
    return NextResponse.json({ error: `Failed to load data. ${error.message}` }, { status: 500 });
  }
}

// =============================================================================
// 💾 POST - Create
// =============================================================================
export async function POST(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId, uid, userName } = await checkAuth(request, true); 
    const body = await request.json();
    const db = firestoreAdmin;
    const batch = db.batch();
    const statsRef = db.collection("store_stats").doc(storeId);

    switch (body.type) {
      case "product": {
        const { 
          name, searchName, description, category, quantity, 
          warehouseId, warehouseName, salePrices, costPrices, 
          imageUrl, options, expiryDate, branchId // <-- Extract branchId
        } = body;
        
        const newProductRef = db.collection("products").doc();
        const productId = newProductRef.id;
        const initialQty = Number(quantity) || 0;
        const prices = salePrices || {};
        const costs = costPrices || { USD: 0 };

       const productData = {
          id: productId,
          storeId,
          branchId: branchId || "all", // <-- FIX: Save the branch ID to the database!
          name,
          searchName: searchName || name.toLowerCase(),
          description: description || "",
          category: category || "Uncategorized",
          quantity: initialQty,
          salesCount: 0, // <--- Add this line to initialize the counter
          expiryDate: expiryDate ? Timestamp.fromDate(new Date(expiryDate)) : null,
          salePrices: prices,
          costPrices: costs,
          imageUrl: imageUrl || null,
          options: options || [],
          createdAt: Timestamp.now(),
          createdBy: uid,
        };

        batch.set(newProductRef, productData);

        const updates = getStatsUpdates(
          Object.keys(prices), 
          -1, 
          initialQty, 
          {}, 
          prices, 
          {}, 
          costs
        );
        batch.set(statsRef, updates, { merge: true });

        if (warehouseId) {
          const stockRef = db.collection("stock_levels").doc(`${storeId}_${warehouseId}_${productId}`);
          batch.set(stockRef, {
            storeId, warehouseId, warehouseName, productId, productName: name,
            quantity: initialQty,
          });
    
          const adjRef = db.collection("inventory_adjustments").doc();
          batch.set(adjRef, {
            storeId, productId, productName: name, warehouseId, warehouseName,
            change: initialQty, newQuantity: initialQty, reason: "Initial Stock",
            timestamp: Timestamp.now(), userId: uid, userName: userName,
          });
        }
        
        // --- ⚡ FIX: GHOST CATEGORY ---
        // Write-through: Ensure category exists in master list & invalidate cache immediately.
        if (category && category !== "Uncategorized") {
           // 1. Check if category exists (to avoid duplicates, though ID is random)
           const catCheck = await db.collection("categories")
             .where("storeId", "==", storeId)
             .where("name", "==", category)
             .limit(1)
             .get();
            
           if (catCheck.empty) {
             const newCatRef = db.collection("categories").doc();
             batch.set(newCatRef, {
               name: category,
               storeId,
               createdAt: Timestamp.now()
             });
           }
           // 2. Invalidate Cache
           batch.delete(db.collection("settings").doc(`${storeId}_categories`));
        }
        // -----------------------------

        await batch.commit();
        
        return NextResponse.json(productData, { status: 201 });
      }
      
      case "adjustment": {
        const { productId, warehouseId, warehouseName, change, reason } = body;
        const changeAmount = Number(change) || 0;
        if (changeAmount === 0) return NextResponse.json({ error: "Change cannot be zero." }, { status: 400 });

        const productRef = db.collection("products").doc(productId);
        const stockRef = db.collection("stock_levels").doc(`${storeId}_${warehouseId}_${productId}`);
        const adjRef = db.collection("inventory_adjustments").doc();
        
        const productDoc = await productRef.get();
        if(!productDoc.exists) throw new Error("Product not found");

        const productData = productDoc.data()!;
        const currentGlobalQty = productData.quantity || 0;
        const prices = productData.salePrices || {};
        const costs = productData.costPrices || {};
        const productName = productData.name;

        const stockDoc = await stockRef.get();
        const currentStockQty = stockDoc.data()?.quantity || 0;
        const newStockQty = currentStockQty + changeAmount;
        
        if (newStockQty < 0) return NextResponse.json({ error: `Insufficient stock.` }, { status: 400 });
        
        batch.update(productRef, { quantity: FieldValue.increment(changeAmount) });
        batch.set(stockRef, {
          storeId, warehouseId, warehouseName, productId, productName,
          quantity: FieldValue.increment(changeAmount)
        }, { merge: true });

        batch.set(adjRef, {
          storeId, productId, productName, warehouseId, warehouseName,
          change: changeAmount, newQuantity: newStockQty, reason: reason || "Adjustment",
          timestamp: Timestamp.now(), userId: uid, userName: userName,
        });

        const updates = getStatsUpdates(Object.keys(prices), currentGlobalQty, currentGlobalQty + changeAmount, prices, prices, costs, costs);
        batch.set(statsRef, updates, { merge: true });

        await batch.commit();
        return NextResponse.json({ success: true, newQuantity: newStockQty }, { status: 201 });
      }

      case "transfer": {
        const { productId, fromWarehouse, toWarehouse, quantity } = body;
        const transferQty = Number(quantity) || 0;

        if (transferQty <= 0) return NextResponse.json({ error: "Invalid quantity." }, { status: 400 });
        if (fromWarehouse.id === toWarehouse.id) return NextResponse.json({ error: "Same warehouse." }, { status: 400 });

        const productDoc = await db.collection("products").doc(productId).get();
        const productName = productDoc.data()?.name || "Unknown Product";

        const fromStockRef = db.collection("stock_levels").doc(`${storeId}_${fromWarehouse.id}_${productId}`);
        const toStockRef = db.collection("stock_levels").doc(`${storeId}_${toWarehouse.id}_${productId}`);
        
        const fromStockDoc = await fromStockRef.get();
        const fromCurrentQty = fromStockDoc.data()?.quantity || 0;

        if (fromCurrentQty < transferQty) return NextResponse.json({ error: `Not enough stock.` }, { status: 400 });

        batch.set(fromStockRef, { quantity: FieldValue.increment(-transferQty) }, { merge: true });
        
        const fromAdjRef = db.collection("inventory_adjustments").doc();
        batch.set(fromAdjRef, {
          storeId, productId, productName, warehouseId: fromWarehouse.id, warehouseName: fromWarehouse.name,
          change: -transferQty, newQuantity: fromCurrentQty - transferQty, reason: `Transfer to ${toWarehouse.name}`,
          timestamp: Timestamp.now(), userId: uid, userName,
        });

        batch.set(toStockRef, {
          storeId, warehouseId: toWarehouse.id, warehouseName: toWarehouse.name, productId, productName,
          quantity: FieldValue.increment(transferQty)
        }, { merge: true });

        const toAdjRef = db.collection("inventory_adjustments").doc();
        batch.set(toAdjRef, {
          storeId, productId, productName, warehouseId: toWarehouse.id, warehouseName: toWarehouse.name,
          change: transferQty, newQuantity: ((await toStockRef.get()).data()?.quantity || 0) + transferQty, 
          reason: `Transfer from ${fromWarehouse.name}`, timestamp: Timestamp.now(), userId: uid, userName,
        });

        await batch.commit();
        return NextResponse.json({ success: true }, { status: 201 });
      }

      case "category":
      case "brand": {
        const collection = body.type === "category" ? "categories" : "brands";
        const docRef = await db.collection(collection).add({ name: body.name, storeId, createdAt: Timestamp.now() });
        // Invalidate cache immediately on category create
        if (body.type === "category") await db.collection("settings").doc(`${storeId}_categories`).delete();
        return NextResponse.json({ id: docRef.id, name: body.name }, { status: 201 });
      }
// 1. Saves Branches
      case "warehouse": { 
        const docRef = await db.collection("warehouses").add({ 
          name: body.name, 
          phone: body.phone || "", 
          address: body.address || "", 
          storeId 
        });
        return NextResponse.json({ id: docRef.id, name: body.name }, { status: 201 });
      }

      // 2. Saves Internal Storage
      case "prolocation": { 
        const docRef = await db.collection("prolocations").add({ 
          name: body.name, 
          phone: body.phone || "", 
          address: body.address || "", 
          storeId 
        });
        return NextResponse.json({ id: docRef.id, name: body.name }, { status: 201 });
      }

      default:
        return NextResponse.json({ error: "Invalid POST type." }, { status: 400 });
    }
  } catch (error: any) {
    console.error("[Products API POST] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// ✏️ PUT - Update Product
// =============================================================================
export async function PUT(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId } = await checkAuth(request, true);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID is required." }, { status: 400 });

    const body = await request.json();
    const db = firestoreAdmin;

    // <-- NEW: Edit Prolocations (Product Warehouses) -->
   // Edit Internal Storage
    if (body.type === "prolocation") {
        await db.collection("prolocations").doc(id).update({
            name: body.name, phone: body.phone || "", address: body.address || "", updatedAt: Timestamp.now()
        });
        return NextResponse.json({ success: true }, { status: 200 });
    }

    // Edit Branches
    if (body.type === "warehouse") {
        await db.collection("warehouses").doc(id).update({
            name: body.name, phone: body.phone || "", address: body.address || "", updatedAt: Timestamp.now()
        });
        return NextResponse.json({ success: true }, { status: 200 });
    }

   const productId = id; // Fallback for product updates below
    const { 
      name, searchName, description, category, 
      salePrices, costPrices, imageUrl, options, expiryDate 
    } = body;

    // FIX: Removed the duplicate 'db' declaration here
    const batch = db.batch();
    const productRef = db.collection("products").doc(productId);
    const productDoc = await productRef.get();

    if (!productDoc.exists || productDoc.data()?.storeId !== storeId) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const oldData = productDoc.data()!;
    const oldPrices = oldData.salePrices || {};
    const oldCosts = oldData.costPrices || {};
    const qty = oldData.quantity || 0;

    const newPrices = salePrices || oldPrices;
    const newCosts = costPrices || oldCosts;

    const updateData = {
      name, searchName: searchName || name.toLowerCase(), description, category,
      salePrices: newPrices, costPrices: newCosts, imageUrl, options: options || [],
      expiryDate: expiryDate ? Timestamp.fromDate(new Date(expiryDate)) : null,
      updatedAt: Timestamp.now(),
    };

    batch.update(productRef, updateData);
    
    if (name !== oldData.name) {
      const stockSnap = await db.collection("stock_levels").where("storeId", "==", storeId).where("productId", "==", productId).get();
      stockSnap.docs.forEach(doc => batch.update(doc.ref, { productName: name }));
    }

    const updates = getStatsUpdates([...Object.keys(oldPrices), ...Object.keys(newPrices)], qty, qty, oldPrices, newPrices, oldCosts, newCosts);
    if (Object.keys(updates).length > 0) {
      const statsRef = db.collection("store_stats").doc(storeId);
      batch.set(statsRef, updates, { merge: true });
    }
    
    // --- ⚡ FIX: GHOST CATEGORY ---
    // If category changed, ensure new one exists & invalidate cache
    if (category && category !== oldData.category && category !== "Uncategorized") {
        const catCheck = await db.collection("categories")
          .where("storeId", "==", storeId)
          .where("name", "==", category)
          .limit(1)
          .get();
        
        if (catCheck.empty) {
          const newCatRef = db.collection("categories").doc();
          batch.set(newCatRef, {
            name: category,
            storeId,
            createdAt: Timestamp.now()
          });
        }
        // Always invalidate cache if category is touched
        batch.delete(db.collection("settings").doc(`${storeId}_categories`));
    } else if (category && category === oldData.category) {
       // Even if not changed, if user "saved" it, it might be a fix attempt. 
       // Optionally invalidate cache here too, but cost-saving usually prefers omitting this.
       // We'll leave it as: Only invalidates if changed or new.
    }
    // -----------------------------
    
    await batch.commit();

    return NextResponse.json({ id: productId, ...updateData }, { status: 200 });
  } catch (error: any) {
    console.error("[Products API PUT] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// =============================================================================
// 🗑️ DELETE - Delete Product
// =============================================================================
export async function DELETE(request: NextRequest) {
  if (!authAdmin || !firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not configured." }, { status: 500 });
  }

  try {
    const { storeId } = await checkAuth(request, true);
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "ID is required." }, { status: 400 });

    const db = firestoreAdmin;
    const batch = db.batch();

   let collectionName = "";
    switch (type) {
      case "product": collectionName = "products"; break;
      case "category": collectionName = "categories"; break;
      case "brand": collectionName = "brands"; break;
      case "warehouse": collectionName = "warehouses"; break;
      case "prolocation": collectionName = "prolocations"; break; // <-- Added this!
      default: return NextResponse.json({ error: "Invalid type." }, { status: 400 });
    }

    const docRef = db.collection(collectionName).doc(id);
    const doc = await docRef.get();

    if (!doc.exists || doc.data()?.storeId !== storeId) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }
    
    if (type === "product") {
      const data = doc.data()!;
      const qty = data.quantity || 0;
      const prices = data.salePrices || {};
      const costs = data.costPrices || {};
      const updates = getStatsUpdates(Object.keys(prices), qty, -1, prices, {}, costs, {});
      const statsRef = db.collection("store_stats").doc(storeId);
      batch.set(statsRef, updates, { merge: true });
    }
    
    batch.delete(docRef);
    if (type === "category") batch.delete(db.collection("settings").doc(`${storeId}_categories`));
    
    await batch.commit();
    return NextResponse.json({ success: true, id: id }, { status: 200 });
  } catch (error: any) {
    console.error("[Products API DELETE] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}