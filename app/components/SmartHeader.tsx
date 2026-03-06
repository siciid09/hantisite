"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Heart, ShoppingBag, Menu, Sun, Moon, Globe, Store as StoreIcon } from "lucide-react";
import { useTheme } from "next-themes";

interface StoreData {
  id: string;
  name: string;
  logoUrl?: string | null;
}

interface SmartHeaderProps {
  mode: "global" | "store";
  store?: StoreData;
  cartItemCount: number;
  onOpenCart: () => void;
}

export default function SmartHeader({ mode, store, cartItemCount, onOpenCart }: SmartHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // ==========================================================================
  // 🌍 1. TIER 1: PROMO BAR (Changes based on mode)
  // ==========================================================================
  const PromoBar = () => (
    <div className="bg-indigo-600 dark:bg-indigo-900 text-white py-1.5 px-4 text-xs font-bold flex justify-between items-center z-50 relative">
      <div className="max-w-[100rem] mx-auto w-full flex justify-between items-center">
        <span>
          {mode === "global" 
            ? "🚚 Free shipping on orders above $50" 
            : `✨ Welcome to ${store?.name} - Authentic Products Guaranteed`}
        </span>
        <div className="hidden sm:flex gap-4">
          <button className="hover:text-indigo-200 transition-colors">USD</button>
          <button className="hover:text-indigo-200 transition-colors">EN</button>
        </div>
      </div>
    </div>
  );

  // ==========================================================================
  // 🚀 2. TIER 2: MAIN NAVIGATION
  // ==========================================================================
  const MainNav = () => (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40">
      <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4 lg:gap-8">
        
        {/* LOGO AREA */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <button className="lg:hidden p-2 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 rounded-lg">
            <Menu className="w-6 h-6" />
          </button>
          
          {mode === "global" ? (
            <Link href="/dashboard" className="flex-shrink-0 transform transition-transform active:scale-95">
              <Image src="/mobile.png" alt="Hantikaab Logo" width={130} height={45} priority className="object-contain" />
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
              <span className="text-xl font-black tracking-tight hidden sm:block text-slate-900 dark:text-white">{store?.name}</span>
            </Link>
          )}
        </div>

        {/* SEARCH AREA */}
        <div className="hidden lg:flex flex-1 max-w-3xl">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={mode === "global" ? "Search for products, brands, or stores..." : `Search inside ${store?.name}...`}
              className="w-full bg-slate-100 dark:bg-slate-900 border border-transparent rounded-full py-3.5 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* ACTIONS AREA */}
        <div className="flex items-center gap-2 sm:gap-4">
          {mode === "store" && (
            <span className="hidden xl:block text-xs font-bold text-slate-400 uppercase tracking-widest mr-2">Powered by Hantikaab</span>
          )}

          {mounted && (
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          )}

          {mode === "global" && (
            <button className="hidden sm:flex w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-red-500 transition-colors">
              <Heart className="w-5 h-5" />
            </button>
          )}

          <button onClick={onOpenCart} className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors">
            <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-indigo-600 text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-950 animate-bounce">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  // ==========================================================================
  // 🚥 3. TIER 3: SUB-NAVIGATION
  // ==========================================================================
  const SubNav = () => (
    <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 hidden md:block">
      <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-8 text-sm font-bold text-slate-600 dark:text-slate-300 overflow-x-auto scrollbar-hide">
        {mode === "global" ? (
          <>
            <button className="flex items-center gap-2 hover:text-indigo-600 whitespace-nowrap"><Menu className="w-4 h-4"/> All Categories</button>
            <Link href="#" className="hover:text-indigo-600 whitespace-nowrap flex items-center gap-1">🔥 Deals of the Day</Link>
            <Link href="#" className="hover:text-indigo-600 whitespace-nowrap">Trending</Link>
            <Link href="#" className="hover:text-indigo-600 whitespace-nowrap">New Arrivals</Link>
            <Link href="#" className="hover:text-indigo-600 whitespace-nowrap flex items-center gap-1"><StoreIcon className="w-4 h-4"/> Top Stores</Link>
          </>
        ) : (
          <>
            <Link href={`/shop/${store?.id}`} className="hover:text-indigo-600 whitespace-nowrap">Store Home</Link>
            <Link href={`/shop/${store?.id}/products`} className="hover:text-indigo-600 whitespace-nowrap">All Products</Link>
            <Link href="#" className="hover:text-indigo-600 whitespace-nowrap">Categories</Link>
            <Link href="#" className="hover:text-indigo-600 whitespace-nowrap">Contact Seller</Link>
          </>
        )}
      </div>
    </div>
  );

  return (
    <header className="fixed top-0 inset-x-0 z-40 flex flex-col">
      <PromoBar />
      <MainNav />
      <SubNav />
    </header>
  );
}