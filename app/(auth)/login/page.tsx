// File: app/(auth)/login/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation'; 
import { auth } from '@/lib/firebaseConfig'; 
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  signOut,
  reload,
  User as FirebaseUser
} from 'firebase/auth'; 
import { Mail, Lock, Loader2, AlertCircle, ArrowLeft, RefreshCw, Send, LogOut, CheckCircle2 } from 'lucide-react'; 
import { FaWhatsapp } from 'react-icons/fa'; 
import { FcGoogle } from 'react-icons/fc';
import Image from "next/image"; 
import { useAuth } from '@/app/contexts/AuthContext'; 
import Link from 'next/link';

const db = getFirestore();

// --- PREMIUM ANIMATED BACKGROUND COMPONENT ---
const AnimatedLeftSidebar = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <style>{`
        @keyframes slowPan {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes floatUp {
          0% { transform: translateY(120vh) scale(0.5); opacity: 0; }
          20% { opacity: 0.15; }
          80% { opacity: 0.1; }
          100% { transform: translateY(-20vh) scale(1.5); opacity: 0; }
        }
        .premium-gradient-bg {
          background: linear-gradient(-45deg, #0f172a, #1e3a8a, #312e81, #0f172a);
          background-size: 400% 400%;
          animation: slowPan 20s ease infinite;
        }
        .glass-orb {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.05));
          box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.2);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          animation: floatUp 15s infinite linear;
        }
      `}</style>

      {/* Moving Gradient Base */}
      <div className="absolute inset-0 premium-gradient-bg" />

      {/* Floating Glassmorphism Orbs */}
      {[...Array(12)].map((_, i) => {
        const size = Math.random() * 120 + 40; 
        const left = Math.random() * 100; 
        const duration = Math.random() * 15 + 15; 
        const delay = Math.random() * -30; 

        return (
          <div
            key={i}
            className="glass-orb"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${left}%`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}

      {/* Dark overlay mesh for extra depth */}
      <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px]" />
    </div>
  );
};

const Logo = () => (
  <div className="flex items-center space-x-3">
    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg p-1">
      <Image
        src="/logo1.png"        
        alt="Hantikaab Logo"
        width={40}
        height={40}
        className="object-contain"
        priority
      />
    </div>
    <span className="text-3xl font-bold text-white tracking-tight">HantiKaab BizPOS</span>
  </div>
);

const LoginPage = () => {
  const { user: contextUser } = useAuth(); 
  const router = useRouter(); 

  // Form State
  const [email, setEmail] = useState(''); 
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  
  // Verification State
  const [unverifiedUser, setUnverifiedUser] = useState<FirebaseUser | null>(null);
  const [verificationMessage, setVerificationMessage] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const enforceRegistration = async () => {
      if (contextUser && auth.currentUser?.emailVerified && !unverifiedUser) {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        const userSnap = await getDoc(userDocRef);
        
        // Check if they actually finished creating their store
        if (userSnap.exists() && userSnap.data().storeId) {
          router.push('/dashboard');
        } else {
          // Authenticated but no store info -> Force them to complete setup
          router.push('/signup');
        }
      }
    };
    enforceRegistration();
  }, [contextUser, unverifiedUser, router]);

  // --- DYNAMIC POLLING FOR VERIFICATION ---
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (unverifiedUser) {
      interval = setInterval(async () => {
        try {
          await reload(unverifiedUser);
          if (unverifiedUser.emailVerified) {
            clearInterval(interval);
            
            const userDocRef = doc(db, 'users', unverifiedUser.uid);
            const userSnap = await getDoc(userDocRef);
            
            if (userSnap.exists() && userSnap.data().storeId) {
              // Repair the DB flag silently and go to dashboard
              await setDoc(userDocRef, { emailVerified: true }, { merge: true });
              router.push('/dashboard');
            } else {
              // They verified email but haven't created a store yet
              router.push('/signup');
            }
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 3000); // Checks every 3 seconds dynamically
    }
    
    return () => clearInterval(interval);
  }, [unverifiedUser, router]);

  // --- AUTH METHODS ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResetSent(false);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const currentUser = userCredential.user;

      if (!currentUser.emailVerified) {
        setUnverifiedUser(currentUser);
        setIsLoading(false);
        return; // Stop flow and show Verification UI
      }

      // Check if store registration is complete before allowing access
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userDocRef);
      
      if (userSnap.exists() && userSnap.data().storeId) {
        router.push('/dashboard');
      } else {
        router.push('/signup');
      }
    } catch (err: any) {
      setIsLoading(false); 
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Invalid email or password.');
      } else {
        setError(err.message || 'An unexpected error occurred.');
      }
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);
      const currentUser = result.user;
      
      if (!currentUser.emailVerified) {
         setUnverifiedUser(currentUser);
         setIsLoading(false);
         return;
      }

      // Check if store registration is complete before allowing access
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userDocRef);
      
      if (userSnap.exists() && userSnap.data().storeId) {
        router.push('/dashboard');
      } else {
        router.push('/signup');
      }
    } catch (err: any) {
      setIsLoading(false);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Failed to log in with Google.');
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Enter your email to reset password.');
      return;
    }
    setError(null);
    setIsLoading(true); 

    try {
      await sendPasswordResetEmail(auth, email); 
      setResetSent(true);
    } catch (err: any) {
      setError('Failed to send reset link.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- VERIFICATION ACTIONS ---
  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    setIsResending(true);
    setError(null);
    try {
      await sendEmailVerification(unverifiedUser);
      setVerificationMessage("Verification link resent! Please check your inbox.");
      setTimeout(() => setVerificationMessage(null), 5000);
    } catch (err: any) {
      if (err.code === 'auth/too-many-requests') {
        setError("Too many requests. Please wait a minute before resending.");
      } else {
        setError("Failed to resend. Please try again later.");
      }
    } finally {
      setIsResending(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUnverifiedUser(null);
    setEmail('');
    setPassword('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 grid md:grid-cols-2">
      
      {/* LEFT BRANDING SIDE */}
      <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-blue-800 via-blue-600 to-indigo-900 text-white relative overflow-hidden">
        <div className="relative z-10"><Logo /></div>
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight mb-6">Welcome Back to HantiKaab</h1>
          <p className="text-lg text-blue-100 font-medium">The all-in-one Business Management Platform designed to scale your operations effortlessly.</p>
        </div>
        <div className="relative z-10 text-sm text-blue-200 font-medium">© {new Date().getFullYear()} Hantikaab. All rights reserved.</div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-r from-transparent to-black/20 pointer-events-none z-0" />
      </div>

      {/* RIGHT FORM SIDE */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white dark:bg-gray-900 relative overflow-y-auto">
        <div className="max-w-[420px] w-full space-y-8 my-auto">
          
          {/* ============================================================== */}
          {/* VERIFICATION WAITING SCREEN (Shown if user is unverified)      */}
          {/* ============================================================== */}
          {unverifiedUser ? (
            <div className="animate-in fade-in slide-in-from-bottom-5 duration-500 text-center">
              <div className="mx-auto w-24 h-24 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-full flex items-center justify-center mb-6 relative">
                 <Mail className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                 <span className="absolute top-0 right-0 flex h-4 w-4">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500"></span>
                 </span>
              </div>
              
              <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3">Verify your email</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8 font-medium">
                We're waiting for you to click the link sent to <br/>
                <span className="text-gray-900 dark:text-white font-bold">{unverifiedUser.email}</span>
              </p>

              {verificationMessage && (
                <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-400 px-4 py-3 rounded-xl text-sm font-medium mb-6 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> {verificationMessage}
                </div>
              )}

              {error && (
                <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl text-sm font-medium mb-6 flex items-start gap-2 text-left">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" /> <span>{error}</span>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-semibold mb-6">
                  <RefreshCw className="w-4 h-4 animate-spin" /> Checking verification status...
                </div>

                <button 
                  onClick={handleResendVerification} 
                  disabled={isResending}
                  className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-transparent dark:border-gray-700 transition-colors font-semibold shadow-sm"
                >
                  {isResending ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                  Resend Email
                </button>

                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 border border-red-100 dark:border-red-500/20 transition-colors font-semibold"
                >
                  <LogOut className="w-4 h-4 mr-2" /> Cancel & Logout
                </button>
              </div>
            </div>
          ) : (
            
          /* ============================================================== */
          /* STANDARD LOGIN FORM                                            */
          /* ============================================================== */
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">Welcome back</h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">Log in to manage your business</p>
              </div>

              {error && (
                <div className="flex items-start gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl text-sm mb-6">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span className="font-medium">{error}</span>
                </div>
              )}
              
              {resetSent && (
                <div className="flex items-center justify-center gap-2 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-400 px-4 py-3 rounded-xl text-sm font-medium mb-6">
                  <CheckCircle2 className="w-5 h-5" /> Password reset link sent!
                </div>
              )}

              <button 
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-gray-700 dark:text-white bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm font-semibold mb-6"
              >
                <FcGoogle className="w-5 h-5 mr-3" /> Continue with Google
              </button>

              <div className="relative flex items-center py-2 mb-6">
                <div className="flex-grow border-t border-gray-200 dark:border-gray-800"></div>
                <span className="flex-shrink-0 mx-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Or continue with email</span>
                <div className="flex-grow border-t border-gray-200 dark:border-gray-800"></div>
              </div>

              <form className="space-y-5" onSubmit={handleLogin}>
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                      type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">Password</label>
                    <button type="button" onClick={handleForgotPassword} className="text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors">
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                      type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-[0_0_20px_rgba(37,99,235,0.2)] hover:shadow-[0_0_25px_rgba(37,99,235,0.4)] transition-all font-bold disabled:opacity-70 mt-2 active:scale-[0.98]"
                >
                  {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Sign In'}
                </button>
              </form>

              <div className="mt-8 text-center border-t border-gray-100 dark:border-gray-800 pt-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  Don't have an account?{' '}
                  <Link href="/signup" className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors hover:underline">
                    Create an account
                  </Link>
                </p>
              </div>

              <div className="text-center mt-6">
                <a href="https://wa.me/252653227084" target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
                  <FaWhatsapp className="w-5 h-5 mr-2 text-green-500" />
                  Contact Support
                </a>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default LoginPage;