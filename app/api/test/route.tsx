import { NextResponse } from "next/server";
import { firestoreAdmin } from "@/lib/firebaseAdmin";

export async function GET() {
  if (!firestoreAdmin) {
    return NextResponse.json({ error: "Admin SDK not initialized" }, { status: 500 });
  }

  const db = firestoreAdmin;
  const salesRef = db.collection("sales");
  const snapshot = await salesRef.get();
  
  // Firestore has a limit of 500 operations per batch.
  // We must create chunks to avoid crashing.
  const MAX_BATCH_SIZE = 400; 
  let totalFixed = 0;
  let batch = db.batch();
  let operationCount = 0;

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const updates: any = {};
    
    // Convert strings to numbers
    if (typeof data.totalAmount === 'string') {
      updates.totalAmount = parseFloat(data.totalAmount) || 0;
    }
    if (typeof data.debtAmount === 'string') {
      updates.debtAmount = parseFloat(data.debtAmount) || 0;
    }
    if (typeof data.totalPaid === 'string') {
      updates.totalPaid = parseFloat(data.totalPaid) || 0;
    }

    // Only add to batch if there is something to update
    if (Object.keys(updates).length > 0) {
      batch.update(doc.ref, updates);
      operationCount++;
      totalFixed++;
    }

    // If batch is full, commit and start a new one
    if (operationCount >= MAX_BATCH_SIZE) {
      await batch.commit();
      batch = db.batch(); // Reset batch
      operationCount = 0;
    }
  }

  // Commit any remaining operations
  if (operationCount > 0) {
    await batch.commit();
  }

  return NextResponse.json({ 
    success: true, 
    message: `Scanned ${snapshot.size} docs. Fixed ${totalFixed} documents.` 
  });
}
