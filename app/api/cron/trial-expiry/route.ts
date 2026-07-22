// File: app/api/cron/trial-expiry/route.ts
import { NextResponse, NextRequest } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";
import dayjs from "dayjs";
import { FieldValue } from "firebase-admin/firestore";
// Ensure this route can only be hit by your authorized Cron Job runner
const CRON_SECRET = process.env.CRON_SECRET; 

// Mock function for sending WhatsApp messages. 
// Replace the contents with your actual WhatsApp API provider (e.g., Twilio, GreenAPI, UltraMsg)
async function sendWhatsAppMessage(phone: string, message: string) {
  console.log(`[WhatsApp API Mock] Sending to ${phone}: \n${message}`);
  // Example Twilio Implementation:
  // await twilioClient.messages.create({ body: message, from: 'whatsapp:+14155238886', to: `whatsapp:+${phone}` });
  return true; 
}

export async function GET(request: NextRequest) {
  // 1. Security Check: Prevent random people from hitting this endpoint
  const authHeader = request.headers.get("Authorization");
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Firebase Admin not initialized" }, { status: 500 });
  }

  try {
    const today = dayjs().startOf('day');
    const batch = firestoreAdmin.batch();
    
    // 2. Query stores on the "trial" plan that are still marked as "active"
    const expiringStoresSnap = await firestoreAdmin.collection('stores')
      .where('subscriptionType', '==', 'trial')
      .where('status', '==', 'active')
      .get();

    let processedCount = 0;

    for (const doc of expiringStoresSnap.docs) {
      const storeData = doc.data();
      if (!storeData.subscriptionExpiryDate) continue;

      const expiryDate = dayjs(storeData.subscriptionExpiryDate.toDate()).startOf('day');
      
      // 3. Check if the trial expired exactly today or previously
      if (expiryDate.isBefore(today) || expiryDate.isSame(today)) {
        
        // A. Suspend the store in the database
       // A. Suspend the store in the database
        batch.update(doc.ref, { 
          status: 'suspended',
          updatedAt: FieldValue.serverTimestamp()
        });

        // B. Format their phone number (Strip out + or spaces)
        const rawPhone = storeData.contactInfo || "";
        const cleanPhone = rawPhone.replace(/\D/g, '');

        // C. Send the Win-Back WhatsApp Message
        if (cleanPhone) {
          const message = `Salaamu calaykum ${storeData.name}! 👋\n\nWaxaan aragnay in waqtigii tijaabada (Trial) ee HantiKaab.online uu idinka dhacay maanta. 😔\n\nAad baan u jecelnay inaad nala macaamishaan! Si aan idin farxad gelino, waxaan idiin haynaa Qiimo Dhimis 30% ah (30% Discount) si aad dib ugu bilowdaan adeegsiga nidaamka. 🚀\n\nFadlan noo soo jawaab si aan ciwaankaaga dib ugu furno adigoo isticmaalaya qiimo dhimistaan!`;
          
          await sendWhatsAppMessage(cleanPhone, message);
        }

        processedCount++;
      }
    }

    // 4. Commit all database updates at once
    if (processedCount > 0) {
      await batch.commit();
    }

    return NextResponse.json({ 
      success: true, 
      message: `Cron executed successfully. Suspended and notified ${processedCount} expired trial accounts.` 
    }, { status: 200 });

  } catch (error: any) {
    console.error("[CRON - Trial Expiry] Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}