import { NextResponse } from 'next/server';
import { authAdmin, firestoreAdmin } from '@/lib/firebaseAdmin';

const FAKE_DOMAIN = "hantikaab.app";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.split("Bearer ")[1];
    if (!token) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const decoded = await authAdmin.verifyIdToken(token);

    const body = await req.json();
    // 1. ADD 'currencies' TO THE EXTRACTED VARIABLES
    const { phone, password, name, businessName, address, businessType, uid, currencies } = body;

    if (decoded.uid !== uid) {
      return NextResponse.json({ error: "You can only complete registration for your own account." }, { status: 403 });
    }

    // 2. SANITIZE THE CURRENCIES (Fallback to USD if empty or invalid)
    let selectedCurrencies = ['USD'];
    if (Array.isArray(currencies) && currencies.length > 0) {
        // Clean: Uppercase, trim spaces, limit to 5 characters, remove empties and duplicates
        const cleaned = [...new Set(currencies
            .map(c => String(c).trim().toUpperCase().slice(0, 5))
            .filter(c => c.length > 0)
        )];
        if (cleaned.length > 0) {
            selectedCurrencies = cleaned;
        }
    }

    // 1. Generate Synthetic Email (Matches Flutter PhoneUtils.makeEmail)
    const syntheticEmail = `${phone}@${FAKE_DOMAIN}`;

    // 2. Update the Firebase Auth User with the synthetic email and password
    // (In step 1, the user was created via phone, now we add the email/password bridge)
    await authAdmin.updateUser(uid, {
      email: syntheticEmail,
      password: password,
      displayName: name,
    });

    const db = firestoreAdmin;
    const batch = db.batch();
    const storeId = uid; // Using UID as storeId as per your Flutter logic

    // Generate Default Branch ID first
    const defaultBranchRef = db.collection('warehouses').doc();
    const branchId = defaultBranchRef.id;

    // 3. Create User Document
    const userRef = db.collection('users').doc(uid);
    batch.set(userRef, {
      name: name,
      email: syntheticEmail,
      phone: phone,
      role: 'admin',
      storeId: storeId,
      assignedBranchId: branchId,
      status: 'approved',
      createdAt: new Date(),
    });

    // 4. Create Store Document (With 2-day Free Trial)
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 2); // 2-day trial

    const storeRef = db.collection('stores').doc(storeId);
    batch.set(storeRef, {
      storeId: storeId,
      name: businessName,
      storeName: businessName,
      type: businessType,
      category: businessType,
      currencies: selectedCurrencies, // <-- DYNAMIC CURRENCIES INJECTED HERE
      primaryCurrency: selectedCurrencies[0], // <-- DYNAMIC PRIMARY CURRENCY
      ownerId: uid,
      phone: phone,
      address: address,
      createdAt: new Date(),
      subscriptionType: 'trial',
      status: 'trial',
      subscriptionExpiryDate: expiryDate,
    });

    // 5. Create Settings Document (To prevent infinite loading)
    const settingsRef = db.collection('settings').doc();
    batch.set(settingsRef, {
      storeId: storeId,
      storeName: businessName,
      storePhone: phone,
      storeAddress: address,
      currencies: selectedCurrencies, // <-- DYNAMIC CURRENCIES INJECTED HERE
      language: 'en',
     isDarkMode: false,
      updatedAt: new Date(),
    });

 // 6. Create Default Branch (Warehouse) for the new store
    batch.set(defaultBranchRef, {
      storeId: storeId,
      name: 'Main Branch',
      address: address || '',
      createdAt: new Date(),
    });

    await batch.commit();

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("Registration Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}