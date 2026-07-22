'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { applyActionCode } from 'firebase/auth';
import { getFirestore, doc, updateDoc, getDoc } from 'firebase/firestore';
import { auth } from '@/lib/firebaseConfig';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const verifyEmail = async () => {
      const oobCode = searchParams.get('oobCode');

      if (!oobCode) {
        setStatus('error');
        return;
      }

      try {
        // 1. Verify the code with Firebase Auth
        await applyActionCode(auth, oobCode);

        // 2. Update Firestore user document if it exists
        const user = auth.currentUser;
        if (user) {
          const db = getFirestore();
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userRef);
          
          // If the user has already completed Step 2 of signup, update their document
          if (userSnap.exists()) {
            await updateDoc(userRef, { emailVerified: true });
          }
        }

        setStatus('success');

        // 3. Automatically redirect to login after 4 seconds
        setTimeout(() => {
          router.push('/login');
        }, 4000);

      } catch (error) {
        console.error('Verification error:', error);
        setStatus('error');
      }
    };

    verifyEmail();
  }, [searchParams, router]);

  return (
    <div className="text-center animate-in fade-in zoom-in-95 duration-500">
      {status === 'loading' && (
        <>
          <div className="mx-auto w-20 h-20 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-full flex items-center justify-center mb-6">
             <Loader2 className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-spin" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3">Verifying email...</h2>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Please wait a moment while we confirm your secure link.</p>
        </>
      )}

      {status === 'success' && (
        <>
          <div className="mx-auto w-20 h-20 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 rounded-full flex items-center justify-center mb-6 shadow-sm">
             <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3">Email Verified!</h2>
          <p className="text-gray-600 dark:text-gray-400 font-medium mb-6">
            Your email has been successfully verified. If you are completing registration on your computer, you can close this mobile tab now.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-semibold">
            <Loader2 className="w-4 h-4 animate-spin" /> Redirecting to login...
          </div>
        </>
      )}

      {status === 'error' && (
        <>
          <div className="mx-auto w-20 h-20 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-full flex items-center justify-center mb-6 shadow-sm">
             <AlertCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3">Link Expired or Invalid</h2>
          <p className="text-gray-600 dark:text-gray-400 font-medium mb-8">
            This link is invalid or has already been used. Please request a new verification email from your store portal.
          </p>
          <button 
            onClick={() => router.push('/login')}
            className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all font-bold active:scale-[0.98]"
          >
            Return to Login
          </button>
        </>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Premium Ambient Background Orbs Matching Hantikaab Signin/Signup */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-[420px] bg-gray-800 p-8 sm:p-10 rounded-2xl shadow-2xl border border-gray-700 z-10 animate-in fade-in zoom-in-95 duration-300">
        
        <div className="flex justify-center mb-8">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg p-1">
            <Image src="/logo1.png" alt="Hantikaab Logo" width={40} height={40} className="object-contain" priority />
          </div>
        </div>

        <Suspense fallback={
          <div className="text-center py-6">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-400 font-medium text-sm">Loading verification secure token...</p>
          </div>
        }>
          <VerifyContent />
        </Suspense>
      </div>
    </div>
  );
}