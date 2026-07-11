// File: app/api/system-config/route.ts
// Description: API for managing global system configurations (e.g., Master Currency List).
// 
// - GET is public so the Signup Page can read the default currencies.
// - PUT is protected so only Super Admins can update the master list.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

// The absolute fallback just in case the database document is ever accidentally deleted
const FALLBACK_CURRENCIES = ["USD", "SLSH", "SOS", "KES", "BIRR"];

// -----------------------------------------------------------------------------
// 🌍 GET - Fetch Global System Configuration (Public)
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    if (!firestoreAdmin) {
      throw new Error("Firestore Admin not initialized.");
    }

    const configRef = firestoreAdmin.collection("system").doc("config");
    const configDoc = await configRef.get();

    if (!configDoc.exists) {
      // If the doc doesn't exist yet, return the fallback and create it in the background
      configRef.set({
        defaultCurrencies: FALLBACK_CURRENCIES,
        updatedAt: FieldValue.serverTimestamp()
      }).catch(console.error);

      return NextResponse.json({ defaultCurrencies: FALLBACK_CURRENCIES });
    }

    const data = configDoc.data();
    
    return NextResponse.json({
      defaultCurrencies: data?.defaultCurrencies || FALLBACK_CURRENCIES,
      // You can add other global settings here in the future (e.g., systemMaintenanceMode: false)
    });

  } catch (error: any) {
    console.error("[SYSTEM CONFIG API GET] Error:", error.message);
    // Always return a safe fallback so the signup page never crashes
    return NextResponse.json({ defaultCurrencies: FALLBACK_CURRENCIES });
  }
}

// -----------------------------------------------------------------------------
// 🔐 PUT - Update Global System Configuration (Super Admin Only)
// -----------------------------------------------------------------------------
export async function PUT(request: NextRequest) {
  try {
    if (!authAdmin || !firestoreAdmin) {
      return NextResponse.json({ error: "Server Configuration Error." }, { status: 500 });
    }

    // 1. Verify Authentication
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const token = authHeader.split("Bearer ")[1];
    const decodedToken = await authAdmin.verifyIdToken(token);
    
    // 2. Verify Super Admin Status 
    // (Ensure the user making this request is an actual Super Admin)
    const userDoc = await firestoreAdmin.collection("users").doc(decodedToken.uid).get();
    if (!userDoc.exists || userDoc.data()?.role !== "sadmin") {
       return NextResponse.json({ error: "Permission Denied: Super Admin only." }, { status: 403 });
    }

    // 3. Process the Payload
    const body = await request.json();
    const { defaultCurrencies } = body;

    const updateData: any = {
      updatedAt: FieldValue.serverTimestamp()
    };

    // 4. Sanitize the new master list if provided
    if (defaultCurrencies !== undefined) {
      if (Array.isArray(defaultCurrencies)) {
        // Clean: Uppercase, trim spaces, limit to 5 chars, remove empty strings
        const cleanCurrencies = [...new Set(defaultCurrencies
          .map(c => String(c).trim().toUpperCase().slice(0, 5))
          .filter(c => c.length > 0)
        )];
        
        if (cleanCurrencies.length === 0) {
          return NextResponse.json({ error: "Currency list cannot be empty." }, { status: 400 });
        }
        updateData.defaultCurrencies = cleanCurrencies;
      } else {
        return NextResponse.json({ error: "defaultCurrencies must be an array." }, { status: 400 });
      }
    }

    // 5. Save to Database
    const configRef = firestoreAdmin.collection("system").doc("config");
    await configRef.set(updateData, { merge: true });

    return NextResponse.json({ 
      success: true, 
      message: "System configuration updated successfully.",
      data: updateData 
    });

  } catch (error: any) {
    console.error("[SYSTEM CONFIG API PUT] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}