"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  Search, Heart, ShoppingBag, Menu, Sun, Moon, 
  Store as StoreIcon, ChevronDown, ChevronRight, X 
} from "lucide-react";
import { useTheme } from "next-themes";

// ============================================================================
// 📦 TYPES & INTERFACES
// ============================================================================
interface StoreData {
  id: string;
  name: string;
  logoUrl?: string | null;
}

interface SmartHeaderProps {
  mode: "global" | "store";
  store?: StoreData;
  cartItemCount: number;
  favoritesCount?: number;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onCurrencyChange?: (val: string) => void; // Syncs currency to Marketplace
  onLanguageChange?: (val: string) => void; // Syncs language to Marketplace
  onOpenCart: () => void;
}

const HARDCODED_CURRENCIES = ["USD", "SOS", "SLSH", "GBP", "EUR", "AED", "BIRR", "FRANC", "KES", "NGN", "ZAR"];
const LANGUAGES = ["EN", "SO", "AR"];

export default function SmartHeader({ 
  mode, store, cartItemCount, favoritesCount = 0, searchQuery = "", 
  onSearchChange, onCurrencyChange, onLanguageChange, onOpenCart 
}: SmartHeaderProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  // UI Toggles
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  
  // Selections
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const [selectedLang, setSelectedLang] = useState("EN");

  // Scroll Behavior
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const currencyRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // ==========================================================================
  // 🔄 EFFECTS (Hydration & Sync)
  // ==========================================================================
  useEffect(() => {
    setMounted(true);
    // Hydrate preferences from LocalStorage on mount
    const savedCurrency = localStorage.getItem("hantikaab_currency") || "USD";
    const savedLang = localStorage.getItem("hantikaab_lang") || "EN";
    setSelectedCurrency(savedCurrency);
    setSelectedLang(savedLang);
    
    // Notify parents of initial values
    if (onCurrencyChange) onCurrencyChange(savedCurrency);
    if (onLanguageChange) onLanguageChange(savedLang);
  }, []);

  useEffect(() => { setLocalSearch(searchQuery); }, [searchQuery]);

  // Handle outside clicks for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(event.target as Node)) setCurrencyOpen(false);
      if (langRef.current && !langRef.current.contains(event.target as Node)) setLangOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Smart Scroll logic
  useEffect(() => {
    const handleScroll = () => {
      if (typeof window !== "undefined") {
        const currentScrollY = window.scrollY;
        if (currentScrollY > lastScrollY && currentScrollY > 100) {
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
        setLastScrollY(currentScrollY);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  // ==========================================================================
  // 🕹️ HANDLERS (The "Controller" logic)
  // ==========================================================================
  const handleCurrencySelect = (currency: string) => {
    setSelectedCurrency(currency);
    setCurrencyOpen(false);
    localStorage.setItem("hantikaab_currency", currency);
    if (onCurrencyChange) onCurrencyChange(currency);
  };

  const handleLangSelect = (lang: string) => {
    setSelectedLang(lang);
    setLangOpen(false);
    localStorage.setItem("hantikaab_lang", lang);
    if (onLanguageChange) onLanguageChange(lang);
  };

  const getSmartGreeting = () => {
    const today = new Date();
    const month = today.getMonth();
    const date = today.getDate();
    if ((month === 1 && date >= 15) || (month === 2 && date <= 19)) return "🌙 Ramadan Mubarak! Exclusive Deals inside.";
    if (month === 2 && date >= 20 && date <= 25) return "✨ Eid Special Deals! Celebrate with Hantikaab.";
    return "🚚 Fast Delivery - Direct from merchant to your door.";
  };

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearch(e.target.value);
    if (onSearchChange) onSearchChange(e.target.value);
  };

  return (
    <>
      <header className={`fixed top-0 inset-x-0 z-40 flex flex-col transition-transform duration-300 ease-in-out ${isVisible ? "translate-y-0" : "-translate-y-full"}`}>
        
        {/* TIER 1: SMART PROMO BAR */}
        <div className="bg-slate-900 dark:bg-slate-950 text-white py-2 px-4 text-xs font-bold relative z-50 border-b border-white/10">
          <div className="max-w-[100rem] mx-auto w-full flex flex-col sm:flex-row justify-between items-center gap-2">
            <span className="flex items-center gap-2 text-indigo-300 tracking-wide">
              {getSmartGreeting()}
            </span>

            {/* FIXED: Clickable ERP Link */}
            <Link href="https://hantikaab.com/erp" className="hidden lg:block text-slate-300 font-medium group">
              Manage your entire business with <span className="text-white font-black underline decoration-indigo-500 decoration-2 underline-offset-4 group-hover:text-indigo-400 transition-colors">Hantikaab ERP</span>
            </Link>

            <Link href="/join" className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-full transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/20 active:scale-95">
              Join your store <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* TIER 2: MAIN NAVIGATION */}
        <div className="bg-white/80 dark:bg-slate-950/80 backdrop-blur-2xl border-b border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4 lg:gap-8">
            
            <div className="flex items-center gap-4 flex-shrink-0">
              <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 rounded-lg transition-colors">
                <Menu className="w-6 h-6" />
              </button>
              
              {mode === "global" ? (
                <Link href="/dashboard" className="flex-shrink-0 transform transition-transform active:scale-95">
                  <Image src="/mobile.png" alt="Logo" width={130} height={45} priority className="object-contain" />
                </Link>
              ) : (
                <Link href={`/shop/${store?.id}`} className="flex items-center gap-3 transform transition-transform active:scale-95">
                  {store?.logoUrl ? (
                     <img src={store.logoUrl} alt={store.name} className="w-10 h-10 rounded-xl object-cover shadow-sm" />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg">
                      <StoreIcon className="w-5 h-5" />
                    </div>
                  )}
                  <span className="text-xl font-black tracking-tight hidden sm:block text-slate-900 dark:text-white truncate max-w-[150px]">{store?.name}</span>
                </Link>
              )}
            </div>

            {/* SEARCH */}
            <div className="hidden lg:flex flex-1 max-w-3xl">
              <div className="relative w-full group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                  type="text" 
                  value={localSearch}
                  onChange={handleSearchChange}
                  placeholder={mode === "global" ? "Search for products..." : `Search in ${store?.name}...`}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* ACTIONS */}
            <div className="flex items-center gap-2 sm:gap-4">
              
              {/* FIXED: Currency Controller */}
              <div className="relative hidden sm:block" ref={currencyRef}>
                <button onClick={() => setCurrencyOpen(!currencyOpen)} className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">
                  {selectedCurrency} <ChevronDown className={`w-3.5 h-3.5 transition-transform ${currencyOpen ? "rotate-180" : ""}`} />
                </button>
                {currencyOpen && (
                  <div className="absolute top-full right-0 mt-2 w-32 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="max-h-60 overflow-y-auto py-1">
                      {HARDCODED_CURRENCIES.map(c => (
                        <button key={c} onClick={() => handleCurrencySelect(c)} className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors ${selectedCurrency === c ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600" : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* FIXED: Language Controller */}
              <div className="relative hidden sm:block" ref={langRef}>
                <button onClick={() => setLangOpen(!langOpen)} className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">
                  {selectedLang} <ChevronDown className={`w-3.5 h-3.5 transition-transform ${langOpen ? "rotate-180" : ""}`} />
                </button>
                {langOpen && (
                  <div className="absolute top-full right-0 mt-2 w-28 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="py-1">
                      {LANGUAGES.map(l => (
                        <button key={l} onClick={() => handleLangSelect(l)} className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors ${selectedLang === l ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600" : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {mounted && (
                <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-all active:scale-95">
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
              )}

              <button onClick={onOpenCart} className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-all active:scale-95">
                <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-950 animate-bounce">
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* TIER 3: SUB-NAV */}
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 hidden md:block">
          <div className="max-w-[100rem] mx-auto px-4 h-12 flex items-center gap-8 text-sm font-bold text-slate-600 dark:text-slate-300 overflow-x-auto scrollbar-hide">
            {mode === "global" ? (
              <>
                <button onClick={() => scrollToSection("shop-grid")} className="flex items-center gap-2 hover:text-indigo-600 transition-colors whitespace-nowrap"><Menu className="w-4 h-4"/> All Categories</button>
                <button onClick={() => scrollToSection("shop-grid")} className="hover:text-indigo-600 transition-colors whitespace-nowrap flex items-center gap-1">🔥 Deals of the Day</button>
                <button onClick={() => scrollToSection("shop-grid")} className="hover:text-indigo-600 transition-colors">Trending</button>
                <button onClick={() => scrollToSection("top-stores")} className="hover:text-indigo-600 transition-colors whitespace-nowrap flex items-center gap-1"><StoreIcon className="w-4 h-4"/> Top Stores</button>
              </>
            ) : (
              <>
                <Link href={`/shop/${store?.id}`} className="hover:text-indigo-600">Store Home</Link>
                <button onClick={() => scrollToSection("shop-section")} className="hover:text-indigo-600">All Products</button>
                <Link href="#" className="hover:text-indigo-600">Contact Seller</Link>
              </>
           )}
          </div>
        </div>
      </header>

      {/* 🛑 ADD THIS INVISIBLE SPACER 🛑 */}
      {/* This perfectly matches your header's height (120px mobile, 168px desktop) to prevent overlap */}
   {/* Adjusted spacer to prevent giant gaps */}
      <div className="w-full h-[40px] md:h-[50px] shrink-0 pointer-events-none" aria-hidden="true" />

      {/* MOBILE DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] flex lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="relative w-4/5 max-w-sm bg-white dark:bg-slate-950 h-full p-6 shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-left duration-300">
            <button onClick={() => setIsMobileMenuOpen(false)} className="absolute top-6 right-6 p-2 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-500">
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-2xl font-black mb-8 flex items-center gap-2 text-slate-900 dark:text-white">
              <Menu className="w-6 h-6 text-indigo-600" /> Menu
            </h2>
            
            <div className="space-y-6 flex-1">
              {/* Mobile Controllers */}
              <div className="grid grid-cols-2 gap-3">
                 <select value={selectedCurrency} onChange={(e) => handleCurrencySelect(e.target.value)} className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white">
                    {HARDCODED_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
                 <select value={selectedLang} onChange={(e) => handleLangSelect(e.target.value)} className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white">
                    {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                 </select>
              </div>

              <div className="space-y-2">
                <span className="font-bold block mb-4 uppercase tracking-wider text-slate-400 text-xs">Navigation</span>
                <button onClick={() => scrollToSection("shop-grid")} className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl font-bold text-slate-700 dark:text-slate-300">All Categories</button>
                <button onClick={() => scrollToSection("top-stores")} className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl font-bold text-slate-700 dark:text-slate-300">Top Stores</button>
              </div>
            </div>

            <div className="mt-auto pt-6">
              <Link href="/join" onClick={() => setIsMobileMenuOpen(false)} className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition-all">
                Join your store
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
