// File: app/api/orders/public/route.ts
import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";
import { Timestamp } from "firebase-admin/firestore";

export async function POST(request: NextRequest) {
  // 1. Database Configuration Guard
  if (!firestoreAdmin) {
    return NextResponse.json(
      { error: "Internal Server Error: Database not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { 
      storeId,
      branchId, // <-- CRITICAL FIX: Accept branch selection from storefront
      customer, 
      items, 
      currency, 
      notes, 
      paymentMethod 
    } = body;

    // 2. Strict Input Validation
    if (!storeId || !currency || !items || items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty or data is missing." }, { status: 400 });
    }
    if (!customer || !customer.name || !customer.phone || !customer.address) {
      return NextResponse.json({ error: "Please provide complete delivery details." }, { status: 400 });
    }

    const db = firestoreAdmin;
    const batch = db.batch();
    
    let serverTotal = 0;
    const validatedItems = [];

    // 3. Server-Side Price & Stock Verification
    // Fetch all products in the order at once for speed
    const productRefs = items.map((item: any) => db.collection("products").doc(item.productId));
    const productDocs = await db.getAll(...productRefs);

    for (let i = 0; i < productDocs.length; i++) {
      const pDoc = productDocs[i];
      const requestedItem = items[i];
      const requestedQty = Math.max(1, Number(requestedItem.quantity) || 1);

      if (!pDoc.exists) {
        return NextResponse.json({ error: `Product not found.` }, { status: 404 });
      }

      const pData = pDoc.data()!;

      // Verify product belongs to the correct store
      if (pData.storeId !== storeId) {
        return NextResponse.json({ error: "Invalid store alignment." }, { status: 400 });
      }

      // Check Stock
      const stockAvailable = Number(pData.quantity) || 0;
      if (stockAvailable < requestedQty) {
        return NextResponse.json({ 
          error: `Insufficient stock for ${pData.name}. Only ${stockAvailable} remaining.` 
        }, { status: 400 });
      }

      // Get Real Price (Server-side truth)
      const realPrice = Number(pData.salePrices?.[currency]) || 0;
      if (realPrice <= 0) {
        return NextResponse.json({ error: `Pricing error for ${pData.name} in ${currency}.` }, { status: 400 });
      }

      const itemSubtotal = realPrice * requestedQty;
      serverTotal += itemSubtotal;

      // CRITICAL FIX: Capture COGS right now so it flows into the merchant approval
      const cost = Number(pData.costPrice) || Number(pData.costPrices?.[currency]) || 0;

      validatedItems.push({
        productId: pDoc.id,
        productName: pData.name,
        quantity: requestedQty,
        pricePerUnit: realPrice,
        subtotal: itemSubtotal,
        costPrice: cost, // Protects your Net Profit calculations
      });
    }

    // 4. Generate Order Reference
    // Format: ORD - 6 Random Digits
    const orderRefId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    // 5. Build the Order Object
    const newOrderRef = db.collection("orders").doc();
    const orderPayload = {
      id: newOrderRef.id,
      orderId: orderRefId,
      storeId: storeId,
      branchId: branchId || 'main', // CRITICAL FIX: Tells merchant API which V2 inventory to deduct
      customerName: customer.name,
      customerPhone: customer.phone,
      customerAddress: customer.address,
      items: validatedItems,
      currency: currency,
      totalAmount: serverTotal,
      paymentMethod: paymentMethod || "Cash on Delivery",
      notes: notes || "",
      status: "pending", // Default status for merchant review
      isPaid: false,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    // 6. Execute Transactional Write
    batch.set(newOrderRef, orderPayload);
    
    // Note: We don't deduct stock here. 
    // Usually, stock is deducted once the merchant confirms/approves the order.
    
    await batch.commit();

    // 7. Success Response
    return NextResponse.json({ 
      success: true, 
      orderId: orderRefId,
      message: "Order secured successfully."
    }, { status: 201 });

  } catch (error: any) {
    console.error("[ORDERS_API_ERROR]:", error.message);
    return NextResponse.json(
      { error: "We encountered an error processing your order. Please try again." }, 
      { status: 500 }
    );
  }
}