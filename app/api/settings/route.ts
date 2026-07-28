// File: app/api/settings/route.ts
// Description: API for managing ALL settings (GET, PUT) and deletion (DELETE).
//
// --- LATEST FIXES ---
// 1. (FIX) PDF Template Disconnect: Now syncs 'invoiceTemplate' and 'currencies' 
//    to the 'stores' collection. This ensures the PDF generator (which reads 'stores') 
//    and the frontend (which reads 'settings') are always in sync.
// 2. (FIX) Custom Currencies: Added deep sanitization (uppercase, trim, length limit) 
//    to ensure bad data doesn't break charts or the dashboard.
// -----------------------------------------------------------------------------

import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin, authAdmin } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

// Helper function
async function getAuth(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized.");
  }
  const token = authHeader.split("Bearer ")[1];
  const decodedToken = await authAdmin.verifyIdToken(token);
  const uid = decodedToken.uid;
  const userDoc = await firestoreAdmin.collection("users").doc(uid).get();
  if (!userDoc.exists) throw new Error("User not found.");

  const userData = userDoc.data()!;
  const storeId = userData.storeId;
  
  // --- BULLETPROOF ROLE CHECK ---
  // Grabs role from DB or Auth token, stringifies, lowercases, and removes hidden spaces
  const rawRole = userData.role || decodedToken.role || "";
  const role = String(rawRole).toLowerCase().trim();
  if (!storeId) throw new Error("User has no store.");
  if (!role) throw new Error("Permission Denied.");

  return { storeId, uid, email: userData.email, role };
}

// Helper to get or create the settings doc
async function getSettingsRef(storeId: string) {
    const settingsQuery = firestoreAdmin.collection('settings').where('storeId', '==', storeId).limit(1);
    const settingsSnap = await settingsQuery.get();
    
    if (!settingsSnap.empty) {
        return settingsSnap.docs[0].ref;
    } else {
        // If settings doc doesn't exist, create it from the main store doc
        const storeDoc = await firestoreAdmin.collection('stores').doc(storeId).get();
        const storeData = storeDoc.data();
        
        const newSettingsRef = firestoreAdmin.collection('settings').doc();
        await newSettingsRef.set({
            storeId: storeId,
            storeName: storeData?.storeName || storeData?.name || "My Store",
            storePhone: storeData?.storePhone || "",
            storeAddress: storeData?.storeAddress || "",
            currencies: storeData?.currencies || ["USD"], 
            invoiceTemplate: "default",
            createdAt: FieldValue.serverTimestamp(),
        });
        return newSettingsRef;
    }
}

// -----------------------------------------------------------------------------
// 📋 GET - Get Store Settings
// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// 📋 GET - Get Store Settings
// -----------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    const { storeId } = await getAuth(request);

   // This is correct, it gets the settings doc
    const settingsRef = await getSettingsRef(storeId);
    const settingsDoc = await settingsRef.get();
    const settings = settingsDoc.data();
    
    // <-- NEW: Fetch the master store document to get the saved business type -->
    const storeDoc = await firestoreAdmin.collection('stores').doc(storeId).get();
    const currentStoreType = storeDoc.data()?.type || storeDoc.data()?.category || storeDoc.data()?.businessType || "";

   // Fetch global master currencies from DB
    const currenciesSnap = await firestoreAdmin.collection('currencies').get();
    const globalCurrencies = currenciesSnap.docs.map(doc => doc.data().code || doc.id);
    
    // <-- FIX: Fetch business types securely on the backend -->
    const typesSnap = await firestoreAdmin.collection('nam5').get();
    const businessTypes = typesSnap.docs.map(doc => doc.data().name?.en || doc.data().name?.so || doc.id).sort();
    
    return NextResponse.json({ ...settings, globalCurrencies, businessTypes });

  } catch (error: any) {
    console.error("[SETTINGS API GET] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
}

// -----------------------------------------------------------------------------
// ✏️ PUT - Update Store OR Profile Settings
// -----------------------------------------------------------------------------
export async function PUT(request: NextRequest) {
  try {
    const { storeId, uid, role } = await getAuth(request);
    const body = await request.json();

    // --- Part 1: Handle Profile Update (name, phone) ---
    if (body.name !== undefined || body.phone !== undefined) {
      const { name, phone } = body;
      const userRef = firestoreAdmin.collection("users").doc(uid);
      
      const profileUpdate: any = {};
      if (name !== undefined) profileUpdate.name = name;
      if (phone !== undefined) profileUpdate.phone = phone;
      if (body.whatsapp !== undefined) profileUpdate.whatsapp = body.whatsapp;

      await userRef.update(profileUpdate);
      
      if (name) {
        await authAdmin.updateUser(uid, { displayName: name });
      }
      return NextResponse.json({ success: true, ...profileUpdate });
    }

   // --- Part 2: Handle Store/Business Settings ---
    if (role !== "admin") {
      return NextResponse.json({ error: "Permission Denied: Admin role required to update settings." }, { status: 403 });
    }

    // <-- FIX: Add storeType to the extracted body variables -->
    const { storeName, storePhone, storeAddress, currencies, invoiceTemplate, storeType } = body;
    const settingsRef = await getSettingsRef(storeId);
    
    // Update the 'settings' collection
    const settingsUpdate: any = { updatedAt: FieldValue.serverTimestamp() };
    if (storeName !== undefined) settingsUpdate.storeName = storeName;
    if (storePhone !== undefined) settingsUpdate.storePhone = storePhone;
    if (storeAddress !== undefined) settingsUpdate.storeAddress = storeAddress;
    
    // --- 🛡️ ROBUST CURRENCY SANITIZATION ---
    if (currencies !== undefined) {
        if (Array.isArray(currencies)) {
            // Clean the input: Force uppercase, trim spaces, limit to 5 characters, remove empties
            const cleanCurrencies = [...new Set(currencies
                .map(c => String(c).trim().toUpperCase().slice(0, 5))
                .filter(c => c.length > 0)
            )];
            
            settingsUpdate.currencies = cleanCurrencies.length > 0 ? cleanCurrencies : ["USD"];
        } else {
            settingsUpdate.currencies = ["USD"];
        }
    }
    // ----------------------------------------

    if (invoiceTemplate !== undefined) settingsUpdate.invoiceTemplate = invoiceTemplate;
    
    // Only update settings doc if there are changes for it
    if (Object.keys(settingsUpdate).length > 1) { // > 1 because of updatedAt
       await settingsRef.update(settingsUpdate);
    }
    
    // *** // *** (FIX) Update the main 'stores' doc with the REAL fields ***
    const storeUpdate: any = {};
    if (storeName !== undefined) storeUpdate.storeName = storeName;     
    if (storePhone !== undefined) storeUpdate.storePhone = storePhone;   
    if (storeAddress !== undefined) storeUpdate.storeAddress = storeAddress; 
    
    // Also update 'name' for compatibility with SAdmin
    if (storeName !== undefined) storeUpdate.name = storeName; 

    // <-- NEW: Save dynamic business type -->
    if (storeType !== undefined) {
        storeUpdate.type = storeType;
        storeUpdate.category = storeType;
    }
    // FIX: Sync currencies to store doc (Critical for PDF generator)
    if (settingsUpdate.currencies) storeUpdate.currencies = settingsUpdate.currencies;
    
    // FIX: Sync invoiceTemplate to store doc (Critical for PDF generator)
    if (invoiceTemplate !== undefined) storeUpdate.invoiceTemplate = invoiceTemplate;
    
    if (Object.keys(storeUpdate).length > 0) {
        await firestoreAdmin.collection('stores').doc(storeId).update(storeUpdate);
    }
    
    return NextResponse.json({ success: true, ...settingsUpdate });

  } catch (error: any) {
    console.error("[SETTINGS API PUT] Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// 🗑️ DELETE - Delete Store
// -----------------------------------------------------------------------------
export async function DELETE(request: NextRequest) {
  try {
    const { storeId, uid, role } = await getAuth(request);

    if (role !== "admin") {
      return NextResponse.json({ error: "Permission Denied: Only the store admin can delete the store." }, { status: 403 });
    }

    const { password } = await request.json();
    if (!password) {
      return NextResponse.json({ error: "Password is required." }, { status: 400 });
    }

    // We trust the client's re-authentication.

    const batch = firestoreAdmin.batch();
    
    // Delete all users in the store
    const usersSnap = await firestoreAdmin.collection('users').where('storeId', '==', storeId).get();
    const userIds = usersSnap.docs.map(doc => doc.id);
    
    for (const userId of userIds) {
      batch.delete(firestoreAdmin.collection('users').doc(userId));
      await authAdmin.deleteUser(userId); 
    }
    
    // (TODO): This MUST be handled by a Firebase Cloud Function for sub-collections.
    
    const settingsRef = await getSettingsRef(storeId);
    batch.delete(settingsRef);
    batch.delete(firestoreAdmin.collection('stores').doc(storeId));
    
    await batch.commit();

    const response = NextResponse.json({ success: true, message: "Store deleted." });
    response.cookies.set('session', '', { maxAge: -1 }); // Delete cookie
    return response;

  } catch (error: any)
    {
    console.error("[SETTINGS API DELETE] Error:", error.message);
    return NextResponse.json({ error: "Incorrect password or server error." }, { status: 500 });
  }
}