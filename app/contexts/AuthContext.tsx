"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, firestore } from '@/lib/firebaseConfig';
import { usePathname } from 'next/navigation'; // <--- 1. IMPORT THIS

// Define the shape of the custom user object
interface AppUser {
  uid: string;
  email: string | null;
  name?: string;
  storeId?: string;
  role?: 'admin' | 'manager' | 'hr' | 'cashier' | 'user';
  firebaseUser: FirebaseUser;
}

// Define the shape of the context
interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  storeId: string | null;
  subscription: any; 
}

// Create the context
const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  loading: true, 
  storeId: null, 
  subscription: null 
});

// --- Helper Functions ---

async function createSession(idToken: string) {
  try {
    await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    console.log("[AuthContext] Session cookie created.");
  } catch (error) {
    console.error("[AuthContext] FAILED to create session:", error);
  }
}

async function clearSession() {
  try {
    await fetch('/api/auth/session', {
      method: 'DELETE',
    });
    console.log("[AuthContext] Session cookie cleared.");
  } catch (error) {
    console.error("[AuthContext] FAILED to clear session:", error);
  }
}

// --- Provider Component ---

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 2. GET CURRENT PATH
  const pathname = usePathname();

  useEffect(() => {
    console.log("[AuthContext] Setting up onAuthStateChanged listener.");
    setLoading(true);

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("[AuthContext] onAuthStateChanged fired. User:", firebaseUser?.uid || 'null');

      try {
        if (firebaseUser) {
          // --- User is logged in ---
          
          // 1. Create Session Cookie FIRST
          const idToken = await firebaseUser.getIdToken();
          await createSession(idToken);

          // 2. Get the User Document
          const userDocRef = doc(firestore, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);

          // Group all auth pages together so the router has time to handle partial setups
          const isAuthPage = pathname?.includes('/signup') || pathname?.includes('/register') || pathname?.includes('/login');

          if (userDoc.exists() && userDoc.data().storeId) {
            const userData = userDoc.data();
            const userStoreId = userData.storeId;

            // 3. Get the Store Document
            const storeDocRef = doc(firestore, 'stores', userStoreId);
            const storeDoc = await getDoc(storeDocRef);

            if (!storeDoc.exists()) {
              throw new Error(`Store document not found for storeId: ${userStoreId}`);
            }
            
            const storeData = storeDoc.data();

            // 4. Set all state (Only AFTER cookie is set and data is fetched)
            const appUser: AppUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: userData.name,
              storeId: userStoreId,
              role: userData.role,
              firebaseUser: firebaseUser,
            };

            // Batch updates
            setSubscription(storeData);
            setStoreId(userStoreId);
            setUser(appUser); 
            
            console.log("[AuthContext] User, Cookie, and Data all ready.");

          } else {
            // --- 🛡️ SMART SECURITY CHECK (Construction Zone Exception) ---
            console.log("[AuthContext] Setup incomplete or Firestore doc MISSING for UID:", firebaseUser.uid);

            // If they are on Login or Signup, let them stay logged in so the pages can redirect them to finish setup!
            if (isAuthPage) {
               console.log("⚠️ User is in auth flow. Allowing temporary session for setup.");
               // We DO NOT kick them out. 
               // We DO NOT set the full 'user' state (keeping the app secure because user is null).
               // We simply let the Firebase Auth session stay alive so the pages can route them.
            } else {
               // 🚨 SECURITY TRIGGER: If they somehow got to the dashboard without a store, KICK THEM OUT.
               console.error("🚨 Security: User missing profile or storeId. Force Logout.");
               await auth.signOut();
            }
          }
        } else {
          // --- User is signed out ---
          console.log("[AuthContext] User signed out.");
          setUser(null);
          setStoreId(null);
          setSubscription(null);
          await clearSession();
        }
      } catch (error) {
        console.error("[AuthContext] CRITICAL ERROR:", error);
        setUser(null);
        setStoreId(null);
        setSubscription(null);
        await clearSession();
      } finally {
        console.log("[AuthContext] Setting loading=false.");
        setLoading(false);
      }
    });

    return () => {
      console.log("[AuthContext] Unsubscribing.");
      unsubscribe();
    }
    // 3. ADD PATHNAME TO DEPENDENCY ARRAY
    // This ensures the check re-runs if the user navigates (e.g., from signup to dashboard)
  }, [pathname]);

  return (
    <AuthContext.Provider value={{ user, loading, storeId, subscription }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);