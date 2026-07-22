import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";

const CURRENCY_LIST = [
  { name: "AED", sign: "AED" },
  { name: "BIRR", sign: "BIRR" },
  { name: "EURO", sign: "EUR" },
  { name: "FRANC", sign: "FRANC" },
  { name: "KES", sign: "KES" },
  { name: "NGN", sign: "NGN" },
  { name: "Pound", sign: "GBP" },
  { name: "SLSH", sign: "SLSH" },
  { name: "SOS", sign: "SOS" },
  { name: "ZAR", sign: "ZAR" },
  { name: "DOLLAR", sign: "USD" }
];

export async function POST(req: NextRequest) {
  try {
    // This creates a collection called "currency", 
    // and puts ONE document inside it called "global_list"
    await firestoreAdmin.collection("currency").doc("global_list").set({
      active_currencies: CURRENCY_LIST
    });
    
    return NextResponse.json({ message: "Currencies added successfully!" }, { status: 200 });
  } catch (error) {
    console.error("Error seeding currencies:", error);
    return NextResponse.json({ error: "Failed to add currencies" }, { status: 500 });
  }
}