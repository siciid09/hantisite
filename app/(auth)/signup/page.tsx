"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from "next/image";
import { auth } from '@/lib/firebaseConfig';
import { getFirestore, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { 
  Phone, Lock, User, Store, MapPin, Briefcase, 
  CheckCircle2, Loader2, ChevronDown, ArrowLeft
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';

// --- TYPES & CONSTANTS ---
const db = getFirestore();

const BUSINESS_TYPES = [
  "Retail (Tafaariiq)", "Wholesale (Jumlad)", "Pharmacy (Farmashiye)", 
  "Restaurant / Cafe", "Electronics", "Clothing / Fashion", "Other"
];

interface CountryConfig {
  name: string;
  dial_code: string;
  flag: string;
}

// FIX 1: Set Default to Somalia immediately to prevent "US +252" glitch
const DEFAULT_COUNTRY: CountryConfig = {
  name: "Somalia", dial_code: "252", flag: "🇸🇴"
};

// Declare window interface for TypeScript to handle ReCAPTCHA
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
    <span className="text-3xl font-bold text-white">HantiKaab BizPOS</span>
  </div>
);

const SignupPage = () => {
  const router = useRouter();
  const [step, setStep] = useState(0); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Firestore Countries State - Initialize with Default Country
  const [countries, setCountries] = useState<CountryConfig[]>([DEFAULT_COUNTRY]);
  const [selectedCountry, setSelectedCountry] = useState<CountryConfig>(DEFAULT_COUNTRY);

  // Form State
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  const [formData, setFormData] = useState({
    name: '', password: '', businessName: '', address: 'Hargeisa', businessType: ''
  });

  // 1. Fetch Countries (Optional: if Firestore fails, we still have the default)
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const q = query(collection(db, 'wadano'), orderBy('name'));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const loaded = snapshot.docs.map(doc => doc.data() as CountryConfig);
          setCountries(loaded);
          const defaultC = loaded.find(c => c.dial_code === "252");
          if (defaultC) setSelectedCountry(defaultC);
        }
      } catch (err) { console.error("Error fetching countries:", err); }
    };
    fetchCountries();
  }, []);

  // 2. Step 0: Phone Verification (Send SMS)
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // FIX 2: Sanitize Phone Number (Remove spaces and leading zeros)
    // Example: "063 4444444" -> "634444444"
    const cleanPhone = phone.replace(/\D/g, '').replace(/^0+/, ''); 

    if (cleanPhone.length < 6) {
      setError("Please enter a valid phone number.");
      setIsLoading(false);
      return;
    }

    try {
      // FIX 3: Manage ReCAPTCHA to prevent "reCAPTCHA has already been rendered" error
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: () => {
            // reCAPTCHA solved, allow signInWithPhoneNumber.
          }
        });
      }

      const fullPhone = `+${selectedCountry.dial_code}${cleanPhone}`;
      console.log("Sending OTP to:", fullPhone);

      const result = await signInWithPhoneNumber(auth, fullPhone, window.recaptchaVerifier);
      setConfirmationResult(result);
      setStep(1); // Move to OTP step
    } catch (err: any) {
      console.error("OTP Error:", err);
      if (err.code === 'auth/invalid-phone-number') {
        setError(`Invalid phone number format for +${selectedCountry.dial_code}.`);
      } else if (err.code === 'auth/too-many-requests') {
        setError("Too many attempts. Please try again later.");
      } else {
        setError("Failed to send code. Ensure the number is correct.");
      }
      
      // Reset captcha on failure so user can try again
      if (window.recaptchaVerifier) {
        try {
            window.recaptchaVerifier.clear();
            window.recaptchaVerifier = undefined;
        } catch(e) {}
      }
    } finally { 
      setIsLoading(false); 
    }
  };

  // 3. Step 1: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await confirmationResult?.confirm(otp);
      setStep(2); // Move to Registration Details
    } catch (err) { 
      setError("Invalid code. Please check your SMS and try again."); 
    } finally { 
      setIsLoading(false); 
    }
  };

  // 4. Step 2: Final Registration (Call API)
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Clean phone again for the backend
      const cleanPhone = phone.replace(/\D/g, '').replace(/^0+/, '');
      
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          phone: `+${selectedCountry.dial_code}${cleanPhone}`, 
          uid: auth.currentUser?.uid, 
          ...formData 
        }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/dashboard');
      } else {
        setError(data.error || "Setup failed. Please try again.");
      }
    } catch (err) { 
      setError("Connection error. Please check your internet."); 
    } finally { 
      setIsLoading(false); 
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 grid md:grid-cols-2">
      
      {/* LEFT BRANDING SIDEBAR */}
      <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-blue-600 to-indigo-800 text-white h-full">
        <div><Logo /></div>
        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">Start Your Journey</h1>
          <p className="text-lg text-blue-100">Join thousands of businesses managing sales, inventory, and staff with HantiKaab.</p>
        </div>
        <div className="text-sm text-blue-200">© {new Date().getFullYear()} Hantikaab.</div>
      </div>

      {/* RIGHT FORM SIDE */}
      <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-gray-900 relative">
        
        {/* FIX 4: Invisible Recaptcha Container inside the form area */}
        <div id="recaptcha-container"></div>

        <div className="max-w-md w-full space-y-8">
          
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

          {/* Progress Indicator */}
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

          {/* STEP 0: PHONE ENTRY */}
          {step === 0 && (
            <form onSubmit={handleSendOtp} className="mt-8 space-y-6">
               <div className="flex shadow-sm rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
                <div className="relative flex items-center bg-gray-100 dark:bg-gray-800 border-r border-gray-300 dark:border-gray-600 min-w-[120px]">
                  <select
                    className="appearance-none bg-transparent pl-3 pr-8 py-3 font-bold text-gray-700 dark:text-white focus:outline-none cursor-pointer w-full z-10"
                    value={selectedCountry.dial_code}
                    onChange={(e) => {
                      const found = countries.find(c => c.dial_code === e.target.value);
                      if (found) setSelectedCountry(found);
                    }}
                  >
                    {countries.map((c) => (
                      <option key={c.name} value={c.dial_code} className="bg-gray-900 text-white">
                        {c.flag} +{c.dial_code}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 w-4 h-4 text-gray-500 pointer-events-none" />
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

          {/* STEP 1: OTP VERIFICATION */}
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
            <form onSubmit={handleFinalSubmit} className="mt-8 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Full Name */}
                <div className="col-span-1 md:col-span-2 relative group">
                  <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                  <input required placeholder="Your Full Name" 
                    className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
                  />
                </div>

                {/* Password */}
                <div className="col-span-1 md:col-span-2 relative group">
                  <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                  <input type="password" required placeholder="Create Password" 
                    className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} 
                  />
                </div>

                {/* Business Name */}
                <div className="col-span-1 md:col-span-2 relative group">
                  <Store className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                  <input required placeholder="Business Name" 
                    className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} 
                  />
                </div>

                {/* Type & City */}
                <div className="relative group">
                  <Briefcase className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                  <select required 
                    className="appearance-none block w-full pl-10 pr-8 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    value={formData.businessType} onChange={e => setFormData({...formData, businessType: e.target.value})}>
                    <option value="">Type</option>
                    {BUSINESS_TYPES.map(t => <option key={t} value={t} className="bg-gray-900 text-white">{t}</option>)}
                  </select>
                </div>
                
                <div className="relative group">
                   <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 z-10" />
                   <input required placeholder="City" 
                    className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} 
                  />
                </div>
              </div>

              <button disabled={isLoading} className="w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 transition disabled:bg-green-400 mt-4 shadow-md">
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
      </div>
    </div>
  );
};

export default SignupPage;