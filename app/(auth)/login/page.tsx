// File: app/(auth)/login/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation'; 
import { auth } from '@/lib/firebaseConfig'; 
// Added Firestore imports to read country codes
import { getFirestore, doc, getDoc } from 'firebase/firestore';
const db = getFirestore();

import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'; 
import { Phone, Lock, Loader2, ChevronDown } from 'lucide-react'; 
import { FaWhatsapp } from 'react-icons/fa'; 
import Image from "next/image"; 
import { useAuth } from '@/app/contexts/AuthContext'; 
import Link from 'next/link';
const FAKE_EMAIL_DOMAIN = "hantikaab.app"; 

// Match the Flutter model
interface CountryConfig {
  name: string;
  dial_code: string;
  flag: string;
  flag_url?: string;
  digits: number;
}

const DEFAULT_COUNTRY: CountryConfig = {
  name: "Somalia",
  dial_code: "252",
  flag: "🇸🇴",
  digits: 9
};

const Logo = () => (
  <div className="flex items-center space-x-2">
    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-md p-1">
      <Image
        src="/logo1.png"        
        alt="Hantikaab Logo"
        width={40}
        height={40}
        className="object-contain"
        priority
      />
    </div>
    <span className="text-3xl font-bold text-white">HantiKaab BizPOS</span>
  </div>
);

const LoginPage = () => {
  const { user } = useAuth(); 
  const [phone, setPhone] = useState(''); 
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  
  // Country selection state
  const [countries, setCountries] = useState<CountryConfig[]>([DEFAULT_COUNTRY]);
  const [selectedCountry, setSelectedCountry] = useState<CountryConfig>(DEFAULT_COUNTRY);
  
  const router = useRouter(); 

  // Fetch countries from Firestore "wadano" collection
 useEffect(() => {
    const fetchCountries = async () => {
      try {
        const docRef = doc(db, 'wadano', 'country_list');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && docSnap.data().all_countries) {
          const loaded = docSnap.data().all_countries;
          setCountries(loaded);
          // Auto-select Somalia if available
          const som = loaded.find((c: CountryConfig) => c.dial_code === "252");
          if (som) setSelectedCountry(som);
        }
      } catch (err) {
        console.error("Error fetching countries:", err);
      }
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  // --- 🔥 UPDATED SMART LOGIC (Matching logins.dart) ---
  const formatPhoneToEmail = (rawPhone: string) => {
    // 1. Clean (Remove spaces, +, etc)
    let clean = rawPhone.replace(/\D/g, '');

    // 2. Remove leading zero if user typed it (e.g., 063...)
    if (clean.startsWith('0')) {
      clean = clean.substring(1);
    }

    // 3. Attach dial code and domain
    const fullNumber = `${selectedCountry.dial_code}${clean}`;
    return `${fullNumber}@${FAKE_EMAIL_DOMAIN}`;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResetSent(false);

    try {
      const syntheticEmail = formatPhoneToEmail(phone);
      await signInWithEmailAndPassword(auth, syntheticEmail, password);
    } catch (err: any) {
      setIsLoading(false); 
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Invalid phone number or password.');
      } else {
        setError('An unexpected error occurred.');
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!phone) {
      setError('Enter your phone number to reset password.');
      return;
    }
    setError(null);
    setIsLoading(true); 

    try {
      const syntheticEmail = formatPhoneToEmail(phone);
      await sendPasswordResetEmail(auth, syntheticEmail); 
      setResetSent(true);
    } catch (err: any) {
      setError('Failed to send reset link.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-blue-600 to-indigo-800 text-white">
        <div><Logo /></div>
        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">Welcome Back to HantiKaab</h1>
          <p className="text-lg text-blue-100">The all-in-one Business Management Platform.</p>
        </div>
        <div className="text-sm text-blue-200">© {new Date().getFullYear()} Hantikaab.</div>
      </div>

      <div className="flex items-center justify-center p-8 bg-white dark:bg-gray-900">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="text-3xl font-extrabold text-center text-gray-900 dark:text-white">Log in</h2>
            <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">Select country and enter phone</p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          {resetSent && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
              Password reset link sent!
            </div>
          )}

          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            <div>
              <div className="flex shadow-sm rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
                {/* Dynamic Country Selector */}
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
                        <option key={c.name} value={c.dial_code} className="bg-gray-900 text-white">
                          {c.name} (+{c.dial_code})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 w-4 h-4 text-gray-500 pointer-events-none z-10" />
                  </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={`e.g. ${selectedCountry.dial_code === "252" ? "63 4444444" : "Phone number"}`}
                  className="appearance-none block w-full px-4 py-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <div className="relative group">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="appearance-none block w-full pl-4 pr-10 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition disabled:bg-blue-400"
            >
              {isLoading ? <Loader2 className="animate-spin w-5 h-5 mr-3" /> : 'Sign in'}
            </button>
          </form>
{/* ... form ends here ... */}
        

          {/* ADD THIS SECTION HERE */}
          <div className="mt-8 text-center border-t border-gray-100 dark:border-gray-800 pt-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Don't have an account?{' '}
              <Link 
                href="/signup" 
                className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
          {/* END OF NEW SECTION */}

          <div className="text-center mt-10">
            <a href="https://wa.me/252653227084" target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900">
              <FaWhatsapp className="w-5 h-5 mr-2 text-green-500" />
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
