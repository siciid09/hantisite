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
  RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, 
  EmailAuthProvider, linkWithCredential, updateProfile, User as FirebaseUser
} from 'firebase/auth';
import { 
  Phone, Lock, User, Store, MapPin, Briefcase, 
  CheckCircle2, Loader2, ChevronDown, ArrowLeft, Coins, Rocket, Gift
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';

// --- TYPES & CONSTANTS ---
const db = getFirestore();

// Removed static BUSINESS_TYPES - Now fetching dynamically from Firebase

interface CountryConfig {
  name: string;
  dial_code: string;
  flag: string;
  flag_url?: string;
  digits?: number;
}

const DEFAULT_COUNTRY: CountryConfig = {
  name: "Somalia", dial_code: "252", flag: "🇸🇴"
};

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}

// --- COMPONENTS ---
const Logo = () => (
  <div className="flex items-center space-x-2">
    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-md p-1">
      <Image src="/logo1.png" alt="Logo" width={40} height={40} className="object-contain" priority />
    </div>
    <span className="text-3xl font-bold text-white">HantiKaab</span>
  </div>
);

const SignupPage = () => {
  const router = useRouter();
  const [step, setStep] = useState(0); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false); // <--- NEW SUCCESS STATE

  // Country State
  const [countries, setCountries] = useState<CountryConfig[]>([DEFAULT_COUNTRY]);
  const [selectedCountry, setSelectedCountry] = useState<CountryConfig>(DEFAULT_COUNTRY);

  // Auth State
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  // Local state to hold user object immediately after verification
  const [verifiedUser, setVerifiedUser] = useState<FirebaseUser | null>(null);
  
  // Registration Form State
 const [formData, setFormData] = useState({
    name: '',
    password: '',
    businessName: '',
    address: 'Hargeisa',
    businessType: '',
  });
  
  // --- DYNAMIC BUSINESS TYPES STATE ---
  const [businessTypes, setBusinessTypes] = useState<string[]>([]);

  // --- DYNAMIC CURRENCY STATES ---
  // --- DYNAMIC CURRENCY STATES ---
  const [masterCurrencies, setMasterCurrencies] = useState<string[]>(["USD"]); // Fallback
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>(["USD", "SLSH"]);
  const [customCurrency, setCustomCurrency] = useState("");

  // 1. Fetch Countries, Currencies & Listen for Auth State
  useEffect(() => {
   const fetchCountries = async () => {
      try {
        const docRef = doc(db, 'wadano', 'country_list');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && docSnap.data().all_countries) {
          const loaded = docSnap.data().all_countries;
          setCountries(loaded);
          
          const defaultC = loaded.find((c: CountryConfig) => c.dial_code === "252");
          if (defaultC) setSelectedCountry(defaultC);
        }
      } catch (err) { 
        console.error("Error fetching countries:", err); 
      }
    };

    // --- FETCH MASTER CURRENCIES ---
   const fetchCurrencies = async () => {
      try {
        const res = await fetch('/api/system-config');
        if (res.ok) {
          const data = await res.json();
          if (data.defaultCurrencies && data.defaultCurrencies.length > 0) {
            setMasterCurrencies(data.defaultCurrencies);
            // Set initial selection to the first two defaults if available
            setSelectedCurrencies([data.defaultCurrencies[0], data.defaultCurrencies[1] || ""].filter(Boolean));
          }
        }
      } catch (error) {
        console.error("Failed to load currencies", error);
      }
    };

    // --- FETCH DYNAMIC BUSINESS TYPES ---
    const fetchBusinessTypes = async () => {
      try {
        // Change 'business_types' to your actual collection name! (e.g. 'cate')
        const snap = await getDocs(collection(db, 'nam5')); 
        const types = snap.docs.map(doc => {
           const data = doc.data();
           // Extracts the English name, Somali name, or falls back to the document ID
           return data.name?.en || data.name?.so || doc.id; 
        });
        setBusinessTypes(types.sort());
      } catch (error) {
        console.error("Failed to load business types", error);
      }
    };

    fetchCountries();
    fetchCurrencies();
    fetchBusinessTypes();

    // Listener to ensure we catch the user if the page refreshes
    const unsubscribe = auth.onAuthStateChanged((u) => {
      if (u) {
        setVerifiedUser(u);
      }
    });
    return () => unsubscribe();
  }, []);

  // --- HELPER: GENERATE READABLE ID (STR-0001) ---
  const generateNextReadableId = async (): Promise<string> => {
    const counterRef = doc(db, 'counters', 'storeCounter');
    
    try {
      return await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(counterRef);
        let newNumber = 1;
        
        if (snapshot.exists()) {
          const data = snapshot.data();
          newNumber = (data.currentNumber || 0) + 1;
          transaction.update(counterRef, { currentNumber: newNumber });
        } else {
          transaction.set(counterRef, { currentNumber: 1 });
        }
        
        const formatted = newNumber.toString().padStart(4, '0');
        return `STR-${formatted}`;
      });
    } catch (e) {
      console.error("ID Generation Failed", e);
      return `STR-${Math.floor(1000 + Math.random() * 9000)}`;
    }
  };

  // --- STEP 0: SEND OTP ---
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const cleanPhone = phone.replace(/\D/g, '').replace(/^0+/, ''); 
    if (cleanPhone.length < 6) {
      setError("Please enter a valid phone number.");
      setIsLoading(false);
      return;
    }

    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
        });
      }

      const fullPhone = `+${selectedCountry.dial_code}${cleanPhone}`;
      const result = await signInWithPhoneNumber(auth, fullPhone, window.recaptchaVerifier);
      setConfirmationResult(result);
      setStep(1); 
    } catch (err: any) {
      console.error("OTP Error:", err);
      setError(err.message || "Failed to send code.");
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = undefined;
      }
    } finally { 
      setIsLoading(false); 
    }
  };

  // --- STEP 1: VERIFY OTP ---
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // 1. Confirm OTP
      const result = await confirmationResult?.confirm(otp);
      
      // 2. CHECK & STORE USER IMMEDIATELY
      if (result && result.user) {
        setVerifiedUser(result.user); // Save to local state
        setStep(2); 
      } else {
        throw new Error("Verification failed: No user returned.");
      }
    } catch (err) { 
      console.error(err);
      setError("Invalid code. Please try again."); 
    } finally { 
      setIsLoading(false); 
    }
  };

  // --- STEP 2: COMPLETE SETUP ---
  const handleCompleteSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (selectedCurrencies.length === 0) {
      setError("Please select at least one currency.");
      return;
    }

    setIsLoading(true);

    try {
      // Use either global auth OR the user we just saved
      const user = auth.currentUser || verifiedUser;
      
      if (!user) {
        throw new Error("Authentication lost. Please refresh and try verifying again.");
      }

      const cleanPhone = phone.replace(/\D/g, '').replace(/^0+/, '');
      const fullPhone = `+${selectedCountry.dial_code}${cleanPhone}`;
      
      // 1. Link Credential (Fake Email for Password Login)
      const fakeEmail = `${cleanPhone}@hantikaab.local`; 
      const credential = EmailAuthProvider.credential(fakeEmail, formData.password);
      
      try {
        await linkWithCredential(user, credential);
      } catch (linkError: any) {
        // Ignore "credential-already-linked" errors
        console.log("Link warning (safe to ignore):", linkError.code);
      }

      // 2. Update Profile
      await updateProfile(user, { displayName: formData.name });

      // 3. Prepare Data
      const storeId = user.uid; 
      const readableId = await generateNextReadableId();
      const trialExpiryDate = new Date();
      trialExpiryDate.setDate(trialExpiryDate.getDate() + 2); 

      // 4. Batch Write
      const batch = writeBatch(db);

      // A. USER
      const userRef = doc(db, 'users', user.uid);
      batch.set(userRef, {
        name: formData.name,
        email: fakeEmail,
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

      // Show Success Screen instead of redirecting immediately
      setIsSuccess(true); 

    } catch (err: any) {
      console.error("Registration Error:", err);
      setError(err.message || "Setup failed. Please check connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCurrency = (curr: string) => {
    setSelectedCurrencies(prev => {
      if (prev.includes(curr)) {
        if (prev.length === 1) return prev;
        return prev.filter(c => c !== curr);
      } else {
        return [...prev, curr];
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 grid md:grid-cols-2">
      
      {/* LEFT SIDEBAR */}
      <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-blue-600 to-indigo-800 text-white h-full">
        <div><Logo /></div>
        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">Start Your Journey</h1>
          <p className="text-lg text-blue-100">Join thousands of businesses managing sales, inventory, and staff with HantiKaab.</p>
        </div>
        <div className="text-sm text-blue-200">© {new Date().getFullYear()} Hantikaab.</div>
      </div>

      {/* RIGHT FORM SIDE */}
      <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-gray-900 relative overflow-y-auto h-screen">
        
        <div id="recaptcha-container"></div>

        {/* --- SUCCESS SCREEN --- */}
        {isSuccess ? (
          <div className="max-w-md w-full text-center space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-700">
             
             {/* Success Icon */}
             <div className="mx-auto w-24 h-24 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-green-200 dark:shadow-none">
                <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
             </div>

             <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
               Congratulations!
             </h2>
             
             <div className="space-y-2">
               <p className="text-lg text-gray-600 dark:text-gray-300">
                 You have successfully registered
               </p>
               {/* --- BOLD AND BLUE STORE NAME --- */}
               <h3 className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                 {formData.businessName}
               </h3>
             </div>

             {/* Marketing Box */}
             <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-800 p-6 rounded-2xl border border-blue-100 dark:border-gray-700 shadow-sm mt-6">
                <div className="flex items-center justify-center mb-3">
                  <Gift className="w-6 h-6 text-purple-600 mr-2" />
                  <span className="text-sm font-bold uppercase tracking-wider text-purple-600">Gift Unlocked</span>
                </div>
                <p className="text-xl text-gray-800 dark:text-white font-medium">
                   You got a <span className="font-bold text-green-600 dark:text-green-400">2-Day Free Trial</span>!
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                   Experience the full power of HantiKaab POS. Manage inventory, track sales, and grow your business without limits.
                </p>
             </div>

             <button 
               onClick={() => router.push('/dashboard')}
               className="w-full flex justify-center items-center py-4 px-4 border border-transparent text-lg font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1 mt-6"
             >
               <Rocket className="w-5 h-5 mr-2" />
               Go to Dashboard
             </button>
          </div>
        ) : (
          /* --- NORMAL FORM (Hidden if Success) --- */
          <div className="max-w-md w-full space-y-8 my-auto">
            
            <div className="text-center">
              <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                {step === 0 && "Create Account"}
                {step === 1 && "Verify Phone"}
                {step === 2 && "Business Setup"}
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {step === 0 && "Enter your phone number to get started"}
                {step === 1 && `Code sent to +${selectedCountry.dial_code} ${phone}`}
                {step === 2 && "Fill in your business details"}
              </p>
            </div>

            <div className="flex justify-center space-x-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`h-1.5 w-8 rounded-full transition-colors duration-300 ${step >= i ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
              ))}
            </div>

            {error && (
               <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-sm text-center animate-pulse">
                {error}
              </div>
            )}

            {/* STEP 0: PHONE */}
            {step === 0 && (
              <form onSubmit={handleSendOtp} className="mt-8 space-y-6">
                 <div className="flex shadow-sm rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
                <div className="relative flex items-center bg-gray-100 dark:bg-gray-800 border-r border-gray-300 dark:border-gray-600 min-w-[150px]">
                  {selectedCountry.flag_url && (
                    <img 
                      src={selectedCountry.flag_url} 
                      alt="flag" 
                      className="w-6 h-4 ml-3 object-cover rounded-[2px] shadow-sm z-10"
                    />
                  )}
                  <select
                    className="appearance-none bg-transparent pl-2 pr-8 py-3 font-bold text-gray-700 dark:text-white focus:outline-none cursor-pointer w-full z-10"
                    value={selectedCountry.dial_code}
                    onChange={(e) => {
                      const found = countries.find(c => c.dial_code === e.target.value);
                      if (found) setSelectedCountry(found);
                    }}
                  >
                    {countries.map((c) => (
                      <option 
                        key={c.dial_code} 
                        value={c.dial_code}
                        // This enforces dark background and white text for the dropdown options
                        className="bg-gray-900 text-white"
                      >
                        {c.name} (+{c.dial_code})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 w-4 h-4 text-gray-500 pointer-events-none z-10" />
                </div>
                  <input
                    type="tel" required 
                    placeholder="63 4444444"
                    className="appearance-none block w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:outline-none transition"
                    value={phone} onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <button disabled={isLoading} className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition disabled:bg-blue-400 shadow-md">
                  {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Send Verification Code'}
                </button>
              </form>
            )}

            {/* STEP 1: OTP */}
            {step === 1 && (
              <form onSubmit={handleVerifyOtp} className="mt-8 space-y-6">
                <div>
                  <input
                    type="text" maxLength={6} required placeholder="0 0 0 0 0 0"
                    className="appearance-none block w-full px-4 py-4 text-center text-2xl tracking-[0.5em] font-bold border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    value={otp} onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
                <button disabled={isLoading} className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition disabled:bg-blue-400 shadow-md">
                  {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Verify Code'}
                </button>
                <button type="button" onClick={() => setStep(0)} className="w-full flex items-center justify-center text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white mt-4">
                   <ArrowLeft className="w-4 h-4 mr-2" /> Wrong number?
                </button>
              </form>
            )}

            {/* STEP 2: BUSINESS DETAILS */}
            {step === 2 && (
              <form onSubmit={handleCompleteSetup} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div className="col-span-1 md:col-span-2 relative group">
                    <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                    <input required placeholder="Your Full Name" 
                      className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                      value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 relative group">
                    <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                    <input type="password" required placeholder="Create Password (Min 6 chars)" 
                      className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                      value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} 
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 relative group">
                    <Store className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                    <input required placeholder="Business Name" 
                      className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                      value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} 
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 relative group">
                     <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                     <input required placeholder="City / Location" 
                      className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                      value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} 
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 relative group">
                    <Briefcase className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                    <select required 
                      className="appearance-none block w-full pl-10 pr-8 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                      value={formData.businessType} onChange={e => setFormData({...formData, businessType: e.target.value})}>
                      <option value="">Select Business Type</option>
                      {businessTypes.map(t => <option key={t} value={t} className="bg-gray-900 text-white">{t}</option>)}
                    </select>
                  </div>

                  {/* --- DYNAMIC CURRENCY SECTION --- */}
                  <div className="col-span-1 md:col-span-2">
                    <label className="flex items-center text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      <Coins className="w-4 h-4 mr-2" /> Accepted Currencies
                    </label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {[...new Set([...masterCurrencies, ...selectedCurrencies])].filter(Boolean).map(curr => {
                        const isSelected = selectedCurrencies.includes(curr);
                        return (
                          <button
                            key={curr}
                            type="button"
                            onClick={() => toggleCurrency(curr)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
                              isSelected 
                                ? "bg-blue-600 text-white border-blue-600 shadow-sm" 
                                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200"
                            }`}
                          >
                            {curr}
                          </button>
                        )
                      })}
                    </div>
                    {/* CUSTOM CURRENCY INPUT */}
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        maxLength={5}
                        placeholder="Custom (e.g. GBP)" 
                        className="appearance-none block w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition uppercase"
                        value={customCurrency} 
                        onChange={e => setCustomCurrency(e.target.value.toUpperCase().replace(/\s/g, ''))} 
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customCurrency && !selectedCurrencies.includes(customCurrency)) {
                             setSelectedCurrencies([...selectedCurrencies, customCurrency]);
                             setCustomCurrency(""); // Clear input after adding
                          }
                        }}
                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-bold rounded-lg transition"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                </div>

                <button disabled={isLoading} className="w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 transition disabled:bg-green-400 mt-6 shadow-md">
                  {isLoading ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : <CheckCircle2 className="w-5 h-5 mr-2" />}
                  Complete Setup
                </button>
              </form>
            )}

            <div className="mt-8 text-center border-t border-gray-100 dark:border-gray-800 pt-6">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Already have an account? {' '}
                <Link href="/login" className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors hover:underline">
                  Sign in
                </Link>
              </p>
              <div className="flex flex-col items-center mt-4">
                <a href="https://wa.me/252653227084" target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                  <FaWhatsapp className="w-5 h-5 mr-2 text-green-500" />
                  Contact Support
                </a>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default SignupPage;
