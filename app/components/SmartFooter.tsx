"use client";

import React from "react";
import Image from "next/image";
import { Globe, Facebook, Twitter, Instagram, Mail, Store as StoreIcon } from "lucide-react";

interface SmartFooterProps {
  mode: "global" | "store";
  store?: { name: string; description?: string; logoUrl?: string | null };
}

export default function SmartFooter({ mode, store }: SmartFooterProps) {
  const isGlobal = mode === "global";

  return (
    <footer className="bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 py-16 border-t border-slate-200 dark:border-slate-900 mt-auto">
      <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          
          {/* BRANDING SECTION */}
          <div className="lg:col-span-1 pr-0 lg:pr-8">
            {isGlobal ? (
               <Image src="/mobile.png" alt="Hantikaab Logo" width={130} height={45} className="object-contain mb-6 filter dark:invert" />
            ) : (
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                {store?.logoUrl ? (
                  <img src={store.logoUrl} className="w-8 h-8 rounded-lg" alt="logo" />
                ) : (
                  <StoreIcon className="w-6 h-6 text-indigo-600" />
                )}
                {store?.name}
              </h2>
            )}
            
            <p className="mb-6 text-sm leading-relaxed font-medium">
              {isGlobal 
                ? "The ultimate marketplace connecting modern merchants with global buyers. Experience seamless shopping without borders." 
                : (store?.description || "Delivering excellence to your doorstep. Browse our premium selection today.")}
            </p>
            
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"><Facebook className="w-4 h-4" /></a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"><Instagram className="w-4 h-4" /></a>
            </div>
          </div>

          {/* QUICK LINKS 1 */}
          <div>
            <h4 className="text-slate-900 dark:text-white font-black mb-6 uppercase tracking-wider text-sm">Shop</h4>
            <ul className="space-y-4 font-medium text-sm">
              <li><a href="#" className="hover:text-indigo-600 transition-colors">All Products</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">{isGlobal ? "Trending" : "New Arrivals"}</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Categories</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">{isGlobal ? "Flash Deals" : "Store Offers"}</a></li>
            </ul>
          </div>

          {/* QUICK LINKS 2 */}
          <div>
            <h4 className="text-slate-900 dark:text-white font-black mb-6 uppercase tracking-wider text-sm">
              {isGlobal ? "Merchants" : "Support"}
            </h4>
            <ul className="space-y-4 font-medium text-sm">
              {isGlobal ? (
                <>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Open a Store</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">POS Login</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Pricing</a></li>
                </>
              ) : (
                <>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Contact Store</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Shipping Info</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Return Policy</a></li>
                </>
              )}
            </ul>
          </div>

          {/* NEWSLETTER (Fixed Icon Alignment) */}
          <div>
            <h4 className="text-slate-900 dark:text-white font-black mb-6 uppercase tracking-wider text-sm">Stay in the Loop</h4>
            <p className="text-sm mb-4 font-medium">Subscribe to get special offers, giveaways, and updates.</p>
            
            <div className="relative flex items-center">
              {/* Mail Icon fixed with absolute positioning inside a relative container */}
              <Mail className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-3.5 pl-12 pr-4 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors font-medium text-sm"
              />
            </div>
            
            <button className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-3.5 transition-colors text-sm shadow-md active:scale-95">
              Subscribe
            </button>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium">
          <p>&copy; {new Date().getFullYear()} {isGlobal ? "Hantikaab Global" : store?.name}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            {!isGlobal && <span>Powered by <strong className="text-slate-900 dark:text-white">Hantikaab</strong></span>}
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}