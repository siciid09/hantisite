"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from "next/image";
import { auth } from '@/lib/firebaseConfig';
import { 
  getFirestore, collection, getDocs, getDoc, query, orderBy, 
  doc, runTransaction, writeBatch, serverTimestamp, Timestamp 
} from 'firebase/firestore';
import { 
  GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, 
  updateProfile, sendEmailVerification, signOut, reload, onAuthStateChanged, User as FirebaseUser
} from 'firebase/auth';
import { 
  Phone, Lock, User, Store, MapPin, Briefcase, 
  CheckCircle2, Loader2, ChevronDown, ArrowLeft, Coins, Rocket, Gift,
  Mail, AlertCircle, RefreshCw, Send, LogOut
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';

// --- TYPES & CONSTANTS ---
const db = getFirestore();

interface CountryConfig {
  name: string;
  dial_code: string;
  flag: string;
  flag_url?: string;
}

const DEFAULT_COUNTRY: CountryConfig = {
  name: "Somalia", dial_code: "252", flag: "🇸🇴"
};

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false); 

  // Country State for Phone Input
  const [countries, setCountries] = useState<CountryConfig[]>([DEFAULT_COUNTRY]);
  const [selectedCountry, setSelectedCountry] = useState<CountryConfig>(DEFAULT_COUNTRY);
  const [manualDialCode, setManualDialCode] = useState(DEFAULT_COUNTRY.dial_code);

  // Auth State (Step 0)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [unverifiedUser, setUnverifiedUser] = useState<FirebaseUser | null>(null);
  const [verifiedUser, setVerifiedUser] = useState<FirebaseUser | null>(null);
  const [authMethod, setAuthMethod] = useState<'email' | 'google' | null>(null);
  
  // Verification State (Step 1)
  const [isResending, setIsResending] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState<string | null>(null);
  
  // Registration Form State (Step 2)
  const [phone, setPhone] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    address: 'Hargeisa',
    businessType: '',
  });
  
  // --- DYNAMIC DATA STATES ---
  const [businessTypes, setBusinessTypes] = useState<string[]>([]);
  const [masterCurrencies, setMasterCurrencies] = useState<string[]>(["USD"]);
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>(["USD", "SLSH"]);
  const [customCurrency, setCustomCurrency] = useState("");

  // --- DYNAMIC POLLING FOR VERIFICATION ---
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (unverifiedUser) {
      interval = setInterval(async () => {
        try {
          await reload(unverifiedUser);
          if (unverifiedUser.emailVerified) {
            clearInterval(interval);
            setVerifiedUser(unverifiedUser);
            setUnverifiedUser(null);
            goToBusinessInfo(); 
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 3000);
    }
    
    return () => clearInterval(interval);
  }, [unverifiedUser]);

  // --- DYNAMIC URL HELPERS ---
  const goToBusinessInfo = () => {
    setStep(2);
    window.history.pushState(null, '', '/signup/register');
  };

  const goBackToAuth = () => {
    setStep(0);
    window.history.pushState(null, '', '/signup');
  };

  // --- AUTO-RESUME REGISTRATION ---
  // If a user gets redirected here from Login because they didn't finish store setup
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && currentUser.emailVerified) {
        try {
          const docSnap = await getDoc(doc(db, 'users', currentUser.uid));
          // If they don't have a store document, jump them straight to Step 2
          if (!docSnap.exists() || !docSnap.data().storeId) {
            setVerifiedUser(currentUser);
            setAuthMethod(currentUser.providerData[0]?.providerId === 'password' ? 'email' : 'google');
            setFormData(prev => ({ ...prev, name: currentUser.displayName || '' }));
            goToBusinessInfo();
          } else {
            // If they somehow got here but DO have a store, send them to dashboard
            router.push('/dashboard');
          }
        } catch (err) {
          console.error("Error resuming auth:", err);
        }
      }
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const docRef = doc(db, 'wadano', 'country_list');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().all_countries) {
          const loaded = docSnap.data().all_countries;
          setCountries(loaded);
          const defaultC = loaded.find((c: CountryConfig) => c.dial_code === "252");
          if (defaultC) {
             setSelectedCountry(defaultC);
             setManualDialCode(defaultC.dial_code);
          }
        }
      } catch (err) { console.error("Error fetching countries:", err); }
    };

    const fetchCurrencies = async () => {
      try {
        const res = await fetch('/api/system-config');
        if (res.ok) {
          const data = await res.json();
          if (data.defaultCurrencies && data.defaultCurrencies.length > 0) {
            setMasterCurrencies(data.defaultCurrencies);
            setSelectedCurrencies([data.defaultCurrencies[0], data.defaultCurrencies[1] || ""].filter(Boolean));
          }
        }
      } catch (error) { console.error("Failed to load currencies", error); }
    };

    const fetchBusinessTypes = async () => {
      try {
        const snap = await getDocs(collection(db, 'nam5')); 
        const types = snap.docs.map(doc => {
           const data = doc.data();
           return data.name?.en || data.name?.so || doc.id; 
        });
        setBusinessTypes(types.sort());
      } catch (error) { console.error("Failed to load business types", error); }
    };

    fetchCountries();
    fetchCurrencies();
    fetchBusinessTypes();
  }, []);

  // --- ID GENERATOR ---
  const generateNextReadableId = async (): Promise<string> => {
    const counterRef = doc(db, 'counters', 'storeCounter');
    try {
      return await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(counterRef);
        let newNumber = 1;
        if (snapshot.exists()) {
          newNumber = (snapshot.data().currentNumber || 0) + 1;
          transaction.update(counterRef, { currentNumber: newNumber });
        } else {
          transaction.set(counterRef, { currentNumber: 1 });
        }
        return `STR-${newNumber.toString().padStart(4, '0')}`;
      });
    } catch (e) {
      return `STR-${Math.floor(1000 + Math.random() * 9000)}`;
    }
  };

  // --- AUTH METHODS ---
  const handleGoogleSignup = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      if (!result.user.emailVerified) {
         setUnverifiedUser(result.user);
         setAuthMethod('google');
         setStep(1);
         return;
      }
      
      setVerifiedUser(result.user);
      setAuthMethod('google');
      setFormData(prev => ({ ...prev, name: result.user.displayName || '' }));
      goToBusinessInfo(); // Dynamic URL Update
    } catch (err: any) {
      setError(err.message || "Google Sign-In failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!email || !email.includes('@')) {
      return setError("Please enter a valid email address.");
    }
    if (password.length < 6) {
      return setError("Your password must be at least 6 characters long.");
    }

    setIsLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(cred.user);
      setUnverifiedUser(cred.user);
      setAuthMethod('email');
      setStep(1);
    } catch (err: any) {
      setError(err.message || "Failed to create account. Email may already be in use.");
    } finally {
      setIsLoading(false);
    }
  };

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
    goBackToAuth();
    setError(null);
  };

  // --- COMPLETE SETUP ---
  const handleCompleteSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Strict Validation
    if (!formData.name.trim()) return setError("You need to enter your full name.");
    if (!formData.businessName.trim()) return setError("You need to enter a business name.");
    if (!formData.businessType) return setError("You need to select a business type.");
    
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 9 || cleanPhone.length > 10) {
      return setError("You need to type complete 9 or 10 numbers for your phone.");
    }
    
    if (selectedCurrencies.length === 0) return setError("Please select at least one currency.");

    setIsLoading(true);

    try {
      let user = verifiedUser;
      
      // Update profile with name since account was already created in Step 0
      if (authMethod === 'email' && user) {
        await updateProfile(user, { displayName: formData.name });
      }

      if (!user) throw new Error("Authentication failed. Please try again.");

      const fullPhone = `+${manualDialCode}${cleanPhone}`;
      const storeId = user.uid; 
      const readableId = await generateNextReadableId();
      
      const trialExpiryDate = new Date();
      trialExpiryDate.setDate(trialExpiryDate.getDate() + 2); 

      const batch = writeBatch(db);

      // A. USER
      const userRef = doc(db, 'users', user.uid);
      batch.set(userRef, {
        name: formData.name,
        email: user.email || email,
        phone: fullPhone,
        role: 'admin',
        storeId: storeId,
        status: 'approved',
        createdAt: serverTimestamp(),
      });

      // B. STORE
      const storeRef = doc(db, 'stores', storeId);
      batch.set(storeRef, {
        storeId: storeId,
        readableId: readableId,
        name: formData.businessName,
        storeName: formData.businessName,
        type: formData.businessType,
        category: formData.businessType,
        currencies: selectedCurrencies,
        primaryCurrency: selectedCurrencies[0],
        ownerId: user.uid,
        phone: fullPhone,
        storePhone: fullPhone,
        address: formData.address,
        storeAddress: formData.address,
        createdAt: serverTimestamp(),
        subscriptionType: 'trial',
        status: 'trial',
        subscriptionExpiryDate: Timestamp.fromDate(trialExpiryDate),
      });

      // C. SETTINGS
      const settingsRef = doc(collection(db, 'settings'));
      batch.set(settingsRef, {
        storeId: storeId,
        storeName: formData.businessName,
        name: formData.businessName,
        storePhone: fullPhone,
        storeAddress: formData.address,
        currencies: selectedCurrencies,
        language: 'en',
        isDarkMode: false,
        invoiceTemplate: 'default',
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setIsSuccess(true); 

    } catch (err: any) {
      console.error("Registration Error:", err);
      setError(err.message || "Account creation failed. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCurrency = (curr: string) => {
    setSelectedCurrencies(prev => {
      if (prev.includes(curr)) {
        if (prev.length === 1) return prev;
        return prev.filter(c => c !== curr);
      } else return [...prev, curr];
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col lg:flex-row">
      
    {/* LEFT SIDEBAR (Premium Blue Animated Branding) */}
      <div 
        className="hidden lg:flex flex-col justify-between lg:w-3/5 p-12 relative overflow-hidden bg-gradient-to-br from-blue-800 via-blue-600 to-indigo-900 text-white"
        style={{ 
          WebkitMaskImage: 'linear-gradient(to right, black 80%, transparent 100%)', 
          maskImage: 'linear-gradient(to right, black 80%, transparent 100%)' 
        }}
      >  <div>
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md p-2">
              <Image src="/logo1.png" alt="HantiKaab Logo" width={36} height={36} className="object-contain" priority />
            </div>
            <span className="text-3xl font-bold tracking-tight">
              HantiKaab
            </span>
          </div>
          
          <div className="mt-16 space-y-6 max-w-md">
            <h1 className="text-4xl font-bold leading-tight">
              Manage your business with confidence.
            </h1>
            <p className="text-lg text-blue-100 font-medium leading-relaxed">
              Join thousands of store owners using HantiKaab to track sales, manage inventory, and grow their revenue in one unified platform.
            </p>
          </div>
        </div>
        
       <div className="relative z-10 text-sm text-blue-200 font-medium">
          © {new Date().getFullYear()} HantiKaab. All rights reserved.
        </div>
        
        {/* Seamless Morphing Edge (Fades into the dark right side) */}
        <div className="absolute top-0 right-0 w-24 lg:w-40 h-full bg-gradient-to-r from-transparent to-gray-900 pointer-events-none z-20" />
      </div>

      {/* RIGHT FORM SIDE */}
      <div className="w-full lg:w-2/5 flex flex-col items-center p-6 lg:py-12 relative min-h-screen lg:h-screen overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        
        {isSuccess ? (
          <div className="w-full max-w-md text-center space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-700 my-auto flex-shrink-0">
             <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm border border-green-200">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
             </div>
             <h2 className="text-3xl font-bold text-white">Account Created!</h2>
             
             <div className="space-y-1">
               <p className="text-gray-400">You have successfully set up</p>
               <h3 className="text-2xl font-bold text-blue-600">
                 {formData.businessName}
               </h3>
             </div>

             <div className="bg-gray-900 border border-gray-700 p-6 rounded-2xl mt-8">
                <div className="flex items-center justify-center mb-3">
                  <Gift className="w-5 h-5 text-blue-500 mr-2" />
                  <span className="text-sm font-bold uppercase tracking-wider text-blue-400">Trial Activated</span>
                </div>
                <p className="text-lg text-white font-semibold">
                   Enjoy your 2-Day Free Trial
                </p>
                <p className="text-sm text-gray-600 mt-2">
                   You now have full access to all inventory, sales, and reporting tools.
                </p>
             </div>

             <button onClick={() => router.push('/dashboard')} className="w-full flex justify-center items-center py-3.5 px-4 text-lg font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm mt-6">
               <Rocket className="w-5 h-5 mr-2" /> Go to Dashboard
             </button>
          </div>
        ) : (
          
         <div className="w-full max-w-[1270px] bg-gray-800 p-8 sm:p-10 rounded-2xl shadow-2xl border border-gray-700 my-auto flex-shrink-0"> 
            <div className="text-center space-y-2 mb-8">
              <h2 className="text-2xl font-bold text-white">
                {step === 0 && "Create your account"}
                {step === 1 && "Check your email"}
                {step === 2 && "Business Information"}
              </h2>
              <p className="text-sm text-gray-500">
                {step === 0 && "Sign up to start your 2-day free trial."}
                {step === 1 && `We sent a verification code to ${email}`}
                {step === 2 && "Tell us a bit about your store."}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="flex justify-center space-x-2 mb-8">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`h-1.5 w-10 rounded-full transition-all duration-300 ${step >= i ? 'bg-blue-600' : 'bg-gray-100'}`} />
              ))}
            </div>

            {/* Strict Error Box */}
            {error && (
               <div className="flex items-start space-x-3 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-6 animate-in fade-in zoom-in-95 duration-200">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* STEP 0: EMAIL & PASSWORD OR GOOGLE */}
            {step === 0 && (
              <div className="space-y-6">
                <button 
                  onClick={handleGoogleSignup}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center py-3 px-4 rounded-xl text-white bg-gray-900 border border-gray-700 hover:bg-gray-700 transition-colors shadow-sm font-medium"
                >
                  <FcGoogle className="w-5 h-5 mr-3" />
                  Sign up with Google
                </button>
                
                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-gray-200"></div>
                  <span className="flex-shrink-0 mx-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Or continue with email</span>
                  <div className="flex-grow border-t border-gray-200"></div>
                </div>

                <form onSubmit={handleEmailSignup} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-3.5 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                      <input type="email" required placeholder="you@company.com" 
                        className="w-full pl-11 pr-4 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all"
                        value={email} onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-3.5 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                      <input type="password" required placeholder="Create a password (min. 6 characters)" 
                        className="w-full pl-11 pr-4 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all"
                        value={password} onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <button disabled={isLoading} className="w-full flex justify-center py-3 px-4 rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors font-semibold disabled:opacity-50 mt-2">
                    {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Create Account'}
                  </button>
                </form>
              </div>
            )}

            {/* STEP 1: VERIFICATION WAITING SCREEN */}
            {step === 1 && unverifiedUser && (
              <div className="space-y-6 text-center animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="mx-auto w-20 h-20 bg-blue-900/20 border border-blue-800 rounded-full flex items-center justify-center mb-4 relative">
                   <Mail className="w-8 h-8 text-blue-400" />
                   <span className="absolute top-0 right-0 flex h-4 w-4">
                     <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                     <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500"></span>
                   </span>
                </div>
                
                <h3 className="text-xl font-bold text-white">Verify your email</h3>
                <p className="text-gray-400 font-medium">
                  We're waiting for you to click the link sent to <br/>
                  <span className="text-white font-bold">{unverifiedUser.email}</span>
                </p>

                {verificationMessage && (
                  <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> {verificationMessage}
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 text-sm text-blue-400 font-semibold mb-2">
                  <RefreshCw className="w-4 h-4 animate-spin" /> Checking verification status...
                </div>

                <div className="space-y-3 mt-6">
                  <button 
                    onClick={handleResendVerification} 
                    disabled={isResending}
                    className="w-full flex items-center justify-center py-3 px-4 rounded-xl text-gray-200 bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-colors font-semibold shadow-sm"
                  >
                    {isResending ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                    Resend Email
                  </button>

                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center py-3 px-4 rounded-xl text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-colors font-semibold"
                  >
                    <LogOut className="w-4 h-4 mr-2" /> Cancel & Logout
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: BUSINESS DETAILS */}
            {step === 2 && (
              <form onSubmit={handleCompleteSetup} className="space-y-4">
                
                {/* Full Name */}
                <div className="relative group">
                  <User className="absolute left-3.5 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input required placeholder="Your Full Name" 
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
                  />
                </div>

                {/* Business Name */}
                <div className="relative group">
                  <Store className="absolute left-3.5 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input required placeholder="Store / Business Name" 
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all"
                    value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} 
                  />
                </div>

                {/* Phone Input with Editable Country Code & Flags */}
                <div className={`flex bg-gray-900 border rounded-xl overflow-hidden focus-within:bg-gray-800 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all ${
                    (phone.length > 0 && (phone.length < 9 || phone.length > 10)) ? 'border-red-500' : 'border-gray-700'
                  }`}>
                  <div className="relative flex items-center bg-gray-800 border-r border-gray-700 px-3 min-w-[120px]">
                    
                    {/* Group Flag, Arrow, and Hidden Select together */}
                    <div className="relative flex items-center cursor-pointer">
                      {selectedCountry.flag_url ? (
                        <img src={selectedCountry.flag_url} alt="flag" className="w-6 h-4 object-cover rounded-sm shadow-sm" />
                      ) : (
                        <span className="text-lg">{selectedCountry.flag}</span>
                      )}
                      
                      <ChevronDown className="w-4 h-4 text-gray-400 ml-1 pointer-events-none" />
                      
                      <select
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        value={selectedCountry.dial_code}
                        onChange={(e) => {
                          const found = countries.find(c => c.dial_code === e.target.value);
                          if (found) {
                            setSelectedCountry(found);
                            setManualDialCode(found.dial_code);
                          }
                        }}
                      >
                        {countries.map((c) => (
                          <option key={c.dial_code} value={c.dial_code} className="bg-gray-900 text-white">
                            {c.name} (+{c.dial_code})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <span className="text-gray-400 ml-2 font-medium">+</span>
                    <input 
                      type="text"
                      maxLength={4}
                      className="bg-transparent w-12 text-white font-medium outline-none ml-0.5"
                      value={manualDialCode}
                      onChange={(e) => {
                        const newCode = e.target.value.replace(/\D/g, '');
                        setManualDialCode(newCode);
                        
                        // Dynamically scan memory list to change flag as user types
                        const foundCountry = countries.find(c => c.dial_code === newCode);
                        if (foundCountry) {
                          setSelectedCountry(foundCountry);
                        }
                      }}
                    />
                  </div>
                  
                  <input
                    type="tel" required placeholder="63 4444444"
                    className="w-full px-4 py-2.5 bg-transparent text-white placeholder-gray-500 outline-none"
                    value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Location */}
                  <div className="relative group">
                     <MapPin className="absolute left-3.5 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                     <input required placeholder="City" 
                      className="w-full pl-11 pr-4 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all"
                      value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} 
                    />
                  </div>

                  {/* Business Type */}
                  <div className="relative group">
                    <Briefcase className="absolute left-3.5 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <select required 
                      className="w-full pl-11 pr-8 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-white appearance-none focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all"
                      value={formData.businessType} onChange={e => setFormData({...formData, businessType: e.target.value})}>
                      <option value="" className="text-gray-500">Sector</option>
                      {businessTypes.map(t => <option key={t} value={t} className="bg-gray-900 text-white">{t}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Currencies */}
                <div className="pt-3 border-t border-gray-100">
                  <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                    <Coins className="w-4 h-4 mr-1.5 text-gray-400" /> Accepted Currencies
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {[...new Set([...masterCurrencies, ...selectedCurrencies])].filter(Boolean).map(curr => {
                      const isSelected = selectedCurrencies.includes(curr);
                      return (
                        <button
                          key={curr} type="button" onClick={() => toggleCurrency(curr)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            isSelected 
                              ? "bg-blue-600/20 text-blue-400 border border-blue-500" 
                              : "bg-gray-900 text-gray-400 border border-gray-700 hover:bg-gray-700"
                          }`}
                        >
                          {curr}
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" maxLength={5} placeholder="Custom (e.g. GBP)" 
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:bg-gray-800 uppercase text-sm"
                      value={customCurrency} onChange={e => setCustomCurrency(e.target.value.toUpperCase().replace(/\s/g, ''))} 
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (customCurrency && !selectedCurrencies.includes(customCurrency)) {
                           setSelectedCurrencies([...selectedCurrencies, customCurrency]);
                           setCustomCurrency(""); 
                        }
                      }}
                      className="px-4 py-2 bg-gray-900 hover:bg-gray-700 border border-gray-700 text-gray-300 hover:text-white font-medium rounded-lg transition-colors text-sm"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <button disabled={isLoading} className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors font-semibold disabled:opacity-50 mt-4">
                  {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Complete Setup'}
                </button>
              </form>
            )}

            <div className="mt-8 text-center pt-6 border-t border-gray-100">
              <p className="text-sm text-gray-600">
                Already have an account? {' '}
                <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                  Log in
                </Link>
              </p>
              <div className="flex justify-center mt-4">
                <a href="https://wa.me/252653227084" target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                  <FaWhatsapp className="w-4 h-4 mr-2 text-green-500" />
                  Contact Support
                </a>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}