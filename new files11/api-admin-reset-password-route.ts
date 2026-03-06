// File: app/api/admin/reset-password/route.ts

import { NextResponse, NextRequest } from "next/server";
import { authAdmin, firestoreAdmin } from "@/lib/firebaseAdmin";

// --- 1. Helper to Check Admin Permission ---
async function checkAdmin(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) throw new Error("Unauthorized");
  
  const token = authHeader.split("Bearer ")[1];
  const decoded = await authAdmin.verifyIdToken(token);
  
  // Optional: Check if the requester is actually an admin in Firestore
  const userDoc = await firestoreAdmin.collection("users").doc(decoded.uid).get();
  const role = userDoc.data()?.role;
  
  if (role !== 'hh' && role !== 'sadmin' && role !== 'nh') {
    throw new Error("Permission Denied: Only Admins can reset passwords.");
  }
  return true;
}

// --- 2. Helper to Replicate App Phone Logic ---
// This MUST match lib/app/utils/phone_utils.dart exactly
function normalizePhoneToEmail(input: string): string {
  // Remove spaces, dashes, parens
  let cleaned = input.replace(/[\s\-\(\)]/g, '');
  
  // Remove prefixes
  if (cleaned.startsWith('00')) cleaned = cleaned.substring(2);
  if (cleaned.startsWith('+')) cleaned = cleaned.substring(1);
  if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
  
  // Add 252 if missing
  if (cleaned.length > 0 && !cleaned.startsWith('252')) {
    cleaned = '252' + cleaned;
  }
  
  // The app uses "[cleanNumber]@hantikaab.app"
  return `${cleaned}@hantikaab.app`;
}

// --- 3. The API Handler ---
export async function POST(request: NextRequest) {
  try {
    // A. Security Check
    await checkAdmin(request);

    // B. Get Input
    const { phone, newPassword } = await request.json();
    
    if (!phone || !newPassword) {
      return NextResponse.json({ error: "Phone and New Password are required." }, { status: 400 });
    }
    
    if (newPassword.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    // C. Convert Phone to Email (The "Login" Logic)
    const targetEmail = normalizePhoneToEmail(phone);
    console.log(`[Admin Reset] Attempting to reset for: ${targetEmail}`);

    // D. Find User by Email
    let userRecord;
    try {
      userRecord = await authAdmin.getUserByEmail(targetEmail);
    } catch (e) {
      return NextResponse.json({ error: `User not found for phone: ${phone} (Email: ${targetEmail})` }, { status: 404 });
    }

    // E. Force Update Password
    await authAdmin.updateUser(userRecord.uid, {
      password: newPassword,
    });

    return NextResponse.json({ 
      success: true, 
      message: `Password updated successfully for ${userRecord.displayName || phone}` 
    });

  } catch (error: any) {
    console.error("[Reset Password Error]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
