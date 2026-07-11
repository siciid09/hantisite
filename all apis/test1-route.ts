import { NextResponse } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";

export async function GET() {
  const db = firestoreAdmin;
  const storeId = "TEST_STORE"; // Dummy ID to trigger the check
  const links = [];

  // 1. TRIGGER "RETURNS" ERROR (With Status Filter)
  // Your app likely filters by status (e.g. pending) automatically.
  try {
    await db.collection("returns")
      .where("storeId", "==", storeId)
      .where("status", "==", "pending") // <--- This is likely the missing piece
      .orderBy("createdAt", "desc")
      .get();
  } catch (e: any) {
    if (e.message.includes("https://")) links.push("RETURNS FIX: " + e.message.match(/https:\/\/[^\s]+/)[0]);
  }

  // 2. TRIGGER "RETURNS" ERROR (Date Range Only)
  try {
    await db.collection("returns")
      .where("storeId", "==", storeId)
      .where("createdAt", ">=", new Date()) // <--- Range filter
      .orderBy("createdAt", "desc")
      .get();
  } catch (e: any) {
    if (e.message.includes("https://")) links.push("RETURNS DATE FIX: " + e.message.match(/https:\/\/[^\s]+/)[0]);
  }

  // 3. TRIGGER "DEBTS" ERROR (With Status)
  try {
    await db.collection("debits")
      .where("storeId", "==", storeId)
      .where("currency", "==", "USD")
      .where("isPaid", "==", false) // <--- This boolean is often the missing index field
      .orderBy("createdAt", "desc")
      .get();
  } catch (e: any) {
    if (e.message.includes("https://")) links.push("DEBTS FIX: " + e.message.match(/https:\/\/[^\s]+/)[0]);
  }

  return NextResponse.json({ 
    message: "CHECK YOUR TERMINAL (VS CODE) FOR BLUE LINKS", 
    links 
  });
}