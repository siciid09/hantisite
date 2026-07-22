import { NextResponse } from "next/server";
import { authAdmin, firestoreAdmin } from "@/lib/firebaseAdmin";

export async function GET(request: Request) {
  try {
    console.log("☢️ STARTING NUCLEAR USER DELETION...");
    
    // --- PHASE 1: DELETE FROM FIREBASE AUTH ---
    let nextPageToken;
    const allUids: string[] = [];

    // Loop to get ALL users (Firebase fetches 1000 at a time)
    do {
      const listUsersResult = await authAdmin.listUsers(1000, nextPageToken);
      listUsersResult.users.forEach((userRecord) => {
        allUids.push(userRecord.uid);
      });
      nextPageToken = listUsersResult.pageToken;
    } while (nextPageToken);

    if (allUids.length > 0) {
      // Delete them in batches
      await authAdmin.deleteUsers(allUids);
      console.log(`✅ Deleted ${allUids.length} users from Authentication.`);
    } else {
      console.log("ℹ️ No users found in Authentication.");
    }

    // --- PHASE 2: DELETE FROM FIRESTORE (users collection) ---
    const usersCollection = firestoreAdmin.collection("users");
    const snapshot = await usersCollection.get();
    
    if (snapshot.size === 0) {
      console.log("ℹ️ No user documents found in Firestore.");
      return NextResponse.json({ message: "System Clean. No users existed." });
    }

    // Firestore Batches can only handle 500 ops at a time
    const batchSize = 500;
    let batch = firestoreAdmin.batch();
    let count = 0;
    let totalDeleted = 0;

    for (const doc of snapshot.docs) {
      batch.delete(doc.ref);
      count++;

      if (count >= batchSize) {
        await batch.commit();
        console.log(`🔥 Burnt batch of ${count} user docs.`);
        batch = firestoreAdmin.batch(); // Start new batch
        totalDeleted += count;
        count = 0;
      }
    }

    // Commit any remaining
    if (count > 0) {
      await batch.commit();
      totalDeleted += count;
    }

    console.log(`✅ Deleted ${totalDeleted} user profiles from Firestore.`);

    return NextResponse.json({ 
      success: true, 
      message: "☢️ NUCLEAR WIPE COMPLETE", 
      authUsersDeleted: allUids.length,
      firestoreProfilesDeleted: totalDeleted
    });

  } catch (error: any) {
    console.error("❌ Nuke Failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
