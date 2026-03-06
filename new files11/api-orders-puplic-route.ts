// File: app/api/orders/public/route.ts
//
// DESCRIPTION:
// Public API for the Customer E-Commerce App to submit orders.
// 
// SECURITY & LOGIC:
// 1. PUBLIC: No Admin Token required.
// 2. SERVER-SIDE PRICING: Recalculates the total using real DB prices to prevent tampering.
// 3. STOCK PRE-CHECK: Ensures items aren't out of stock before accepting the order.
// 4. NO DEDUCTION: Sets status to 'pending'. Does NOT deduct inventory yet.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";
import { Timestamp } from "firebase-admin/firestore";

export async function POST(request: NextRequest) {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Server Error: Database not configured." }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { 
      storeId, 
      customer, // { name: "Ali", phone: "063...", address: "Hargeisa..." }
      items,    // Array of { productId, quantity }
      currency, // e.g., "USD"
      notes, 
      paymentMethod // e.g., "Cash on Delivery", "ZAAD"
    } = body;

    // 1. Basic Validation
    if (!storeId || !currency || !items || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields or empty cart." }, { status: 400 });
    }
    if (!customer || !customer.name || !customer.phone) {
      return NextResponse.json({ error: "Customer name and phone are required." }, { status: 400 });
    }

    const db = firestoreAdmin;
    let serverCalculatedTotal = 0;
    const validatedItems = [];

    // 2. Fetch Real Product Data & Verify Stock/Prices
    // We fetch all products in the cart simultaneously for speed
    const productRefs = items.map((item: any) => db.collection("products").doc(item.productId));
    const productDocs = await db.getAll(...productRefs);

    for (let i = 0; i < productDocs.length; i++) {
      const pDoc = productDocs[i];
      const requestedItem = items[i];
      const requestedQty = Number(requestedItem.quantity) || 0;

      if (!pDoc.exists || pDoc.data()?.storeId !== storeId) {
        return NextResponse.json({ error: `Product ID ${requestedItem.productId} is invalid or unavailable.` }, { status: 400 });
      }

      const pData = pDoc.data()!;
      
      // A. Stock Pre-Check (Don't let them order if it's already sold out)
      const availableQty = Number(pData.quantity) || 0;
      if (availableQty < requestedQty) {
        return NextResponse.json({ 
          error: `Insufficient stock for ${pData.name}. Only ${availableQty} left.` 
        }, { status: 400 });
      }

      // B. Price Verification (Fetch real price for the requested currency)
      const realPrice = Number(pData.salePrices?.[currency]) || 0;
      if (realPrice <= 0) {
        return NextResponse.json({ 
          error: `Product ${pData.name} does not have a valid price in ${currency}.` 
        }, { status: 400 });
      }

      // C. Calculate Subtotal safely on the server
      const subtotal = realPrice * requestedQty;
      serverCalculatedTotal += subtotal;

      // D. Push to our safe, validated items array
      validatedItems.push({
        productId: pDoc.id,
        productName: pData.name,
        quantity: requestedQty,
        pricePerUnit: realPrice,
        subtotal: subtotal,
      });
    }

    // 3. Generate a readable Order ID (e.g., ORD-849201)
    const orderIdString = `ORD-${Date.now().toString().slice(-6)}`;

    // 4. Create the Pending Order Document
    const newOrderRef = db.collection("orders").doc();
    
    const orderData = {
      id: newOrderRef.id,
      orderId: orderIdString,
      storeId: storeId,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerAddress: customer.address || "No address provided",
      items: validatedItems,
      currency: currency,
      totalAmount: serverCalculatedTotal,
      paymentMethod: paymentMethod || "Cash on Delivery",
      notes: notes || "",
      
      // --- CRITICAL DATA ---
      status: "pending", // Merchant must approve this in the POS dashboard
      isPaid: false, 
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    await newOrderRef.set(orderData);

    // 5. Return Success to the Customer App
    return NextResponse.json({ 
      success: true, 
      orderId: orderIdString,
      message: "Order placed successfully and is awaiting merchant approval."
    }, { status: 201 });

  } catch (error: any) {
    console.error("[Public Orders API POST] Error:", error.message);
    return NextResponse.json({ error: "Failed to process order." }, { status: 500 });
  }
}