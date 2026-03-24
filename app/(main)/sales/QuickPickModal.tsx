"use client";

import React, { useState, useMemo, Fragment } from "react";
import useSWRInfinite from "swr/infinite";
import useSWR from "swr";
import Image from "next/image";
import { Dialog, Transition } from "@headlessui/react";
import { 
  X, Search, Package, Plus, Minus, 
  ShoppingCart, Loader2, ChevronRight, Tags
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- Fetcher & Utility (Adjust import paths to match your app if needed) ---
import { auth } from "@/lib/firebaseConfig";
//import { error } from "console";

const fetcher = async (url: string) => {
  const firebaseUser = auth.currentUser;
  if (!firebaseUser) throw new Error("User is not authenticated.");
  const token = await firebaseUser.getIdToken();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error("API Error");
  return res.json();
};

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency === "EURO" ? "EUR" : currency,
    minimumFractionDigits: ["SLSH", "SOS", "BIRR"].includes(currency) ? 0 : 2,
  }).format(amount || 0);
};

// --- Interfaces ---
interface QuickPickModalProps {
  isOpen: boolean;
  onClose: () => void;
  branchId: string | null;
  invoiceCurrency: string;
  onAddItems: (items: Array<{ product: any; qty: number }>) => void;
}

export function QuickPickModal({ isOpen, onClose, branchId, invoiceCurrency, onAddItems }: QuickPickModalProps) {
  // State
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Mini-Cart State: { productId: { product, qty } }
  const [miniCart, setMiniCart] = useState<Record<string, { product: any; qty: number }>>({});

  // Fetch Categories (Cached by SWR)
  const { data: categoriesData } = useSWR("/api/products?tab=categories", fetcher);
  const categories = ["All", ...(categoriesData?.categories?.map((c: any) => c.name) || [])];

  // Infinite Scroll Fetcher for Products (Only 10 at a time to save Firebase Reads!)
  const getKey = (pageIndex: number, previousPageData: any) => {
    if (previousPageData && !previousPageData.lastDocId) return null; // Reached the end
    const params = new URLSearchParams({ tab: "products", limit: "10" }); 
    if (pageIndex > 0 && previousPageData.lastDocId) params.set("startAfter", previousPageData.lastDocId);
    if (activeCategory !== "All") params.set("category", activeCategory);
    if (searchQuery) params.set("search", searchQuery.toLowerCase());
    if (branchId && branchId !== "all") params.set("branchId", branchId);
    return `/api/products?${params.toString()}`;
  };

  const { data, error, size, setSize, isValidating } = useSWRInfinite(getKey, fetcher);
  const products = data ? data.map(page => page.products).flat() : [];
  const isLoadingInitialData = !data && !error;
  const isLoadingMore = isValidating || (size > 0 && data && typeof data[size - 1] === "undefined");
  const hasMore = data && data[data.length - 1]?.lastDocId;

  // Mini-Cart Interactions
  const handleTapProduct = (product: any) => {
    // Check if in stock
    if (product.quantity <= 0) return;
    
    setMiniCart(prev => {
      const existing = prev[product.id];
      const currentQty = existing ? existing.qty : 0;
      
      // Prevent adding more than available stock
      if (currentQty >= product.quantity) return prev; 

      return {
        ...prev,
        [product.id]: {
          product,
          qty: currentQty + 1
        }
      };
    });
  };

  const handleRemoveFromCart = (productId: string, completely: boolean = false) => {
    setMiniCart(prev => {
      const updated = { ...prev };
      if (!updated[productId]) return prev;

      if (completely || updated[productId].qty <= 1) {
        delete updated[productId];
      } else {
        updated[productId].qty -= 1;
      }
      return updated;
    });
  };

  const handleConfirm = () => {
    const itemsArray = Object.values(miniCart);
    if (itemsArray.length > 0) {
      onAddItems(itemsArray);
    }
    setMiniCart({});
    onClose();
  };

  const handleCancel = () => {
    setMiniCart({});
    onClose();
  };

  // Mini-cart Calculations
  const cartItemsArray = Object.values(miniCart);
  const totalItems = cartItemsArray.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cartItemsArray.reduce((sum, item) => {
    const price = item.product.salePrices?.[invoiceCurrency] || item.product.salePrices?.USD || 0;
    return sum + (price * item.qty);
  }, 0);

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[100]" onClose={handleCancel}>
        {/* Backdrop overlay */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="flex min-h-full items-center justify-center p-2 sm:p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-8 scale-95"
              enterTo="opacity-100 translate-y-0 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 scale-100"
              leaveTo="opacity-0 translate-y-8 scale-95"
            >
              <Dialog.Panel className="flex h-[90vh] w-full max-w-6xl flex-col transform overflow-hidden rounded-2xl bg-gray-50 dark:bg-gray-900 text-left align-middle shadow-2xl transition-all">
                
                {/* --- HEADER & CATEGORIES --- */}
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-10">
                  <div className="flex items-center justify-between p-4">
                    <Dialog.Title className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                      <ShoppingCart className="h-6 w-6 text-blue-600" />
                      Browse & Quick Pick
                    </Dialog.Title>
                    <button onClick={handleCancel} className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors">
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Horizontal Category Scroll */}
                  <div className="flex items-center gap-2 overflow-x-auto px-4 pb-4 hide-scrollbar">
                    <div className="flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1.5 mr-1">
                      <Tags className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    </div>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => { setActiveCategory(cat); setSize(1); }}
                        className={cn(
                          "whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-bold transition-all shadow-sm active:scale-95",
                          activeCategory === cat
                            ? "bg-blue-600 text-white ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-gray-800"
                            : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* --- PRODUCT GRID --- */}
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-gray-50 dark:bg-gray-900/50">
                  {products.length === 0 && !isLoadingInitialData ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                      <Package className="h-12 w-12 mb-2 opacity-20" />
                      <p>No products found in this category.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                      {products.map((product: any) => {
                        const inCart = miniCart[product.id]?.qty || 0;
                        const inStock = product.quantity > 0;
                        const price = product.salePrices?.[invoiceCurrency] || product.salePrices?.USD || 0;

                        return (
                          <div
                            key={product.id}
                            onClick={() => handleTapProduct(product)}
                            className={cn(
                              "relative flex cursor-pointer flex-col overflow-hidden rounded-xl border transition-all duration-200 active:scale-95 select-none",
                              !inStock ? "opacity-50 grayscale cursor-not-allowed bg-gray-100 dark:bg-gray-800" : "bg-white dark:bg-gray-800 hover:shadow-md",
                              inCart > 0 ? "border-blue-500 ring-1 ring-blue-500" : "border-gray-200 dark:border-gray-700"
                            )}
                          >
                            {/* In-Cart Badge */}
                            {inCart > 0 && (
                              <div className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white shadow-md animate-in zoom-in">
                                {inCart}
                              </div>
                            )}

                            {/* Image Area */}
                            <div className="relative h-28 w-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center">
                              {product.imageUrl ? (
                                <Image src={product.imageUrl} alt={product.name} fill className="object-cover mix-blend-multiply dark:mix-blend-normal" sizes="(max-width: 768px) 50vw, 20vw" />
                              ) : (
                                <Package className="h-8 w-8 text-gray-300 dark:text-gray-500" />
                              )}
                              {/* Stock Badge */}
                              <div className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                                {product.quantity} in stock
                              </div>
                            </div>

                            {/* Details Area */}
                            <div className="flex flex-1 flex-col p-2.5">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 truncate">
                                {product.category || 'Item'}
                              </p>
                              <h3 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight mt-0.5">
                                {product.name}
                              </h3>
                              <div className="mt-auto pt-2">
                                <span className="text-sm font-black text-blue-600 dark:text-blue-400">
                                  {formatCurrency(price, invoiceCurrency)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Load More Button */}
                  {hasMore && (
                    <div className="mt-6 flex justify-center pb-6">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSize(size + 1); }}
                        disabled={isLoadingMore}
                        className="rounded-full border border-gray-300 bg-white px-6 py-2 text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200"
                      >
                        {isLoadingMore ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : "Load More"}
                      </button>
                    </div>
                  )}
                </div>

                {/* --- MINI CART & FOOTER --- */}
                <div className="border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20">
                  
                  {/* The Horizontal Mini-Cart Row */}
                  {cartItemsArray.length > 0 && (
                    <div className="flex items-center gap-3 overflow-x-auto px-4 py-3 bg-blue-50/50 dark:bg-blue-900/10 hide-scrollbar border-b border-blue-100 dark:border-blue-900/30">
                      {cartItemsArray.map((item) => (
                        <div key={item.product.id} className="relative flex items-center gap-2 rounded-lg bg-white dark:bg-gray-800 p-1.5 pr-3 shadow-sm border border-gray-200 dark:border-gray-600 flex-shrink-0 animate-in slide-in-from-right-4">
                          <div className="relative h-8 w-8 rounded bg-gray-100 dark:bg-gray-700 overflow-hidden">
                             {item.product.imageUrl ? <Image src={item.product.imageUrl} alt="" fill className="object-cover" /> : <Package className="h-full w-full p-1 text-gray-400" />}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-gray-900 dark:text-white max-w-[80px] truncate">{item.product.name}</span>
                            <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">Qty: {item.qty}</span>
                          </div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleRemoveFromCart(item.product.id); }} 
                            className="ml-1 rounded-full bg-gray-100 p-1 text-gray-500 hover:bg-red-100 hover:text-red-600 dark:bg-gray-700 dark:hover:bg-red-900/30"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Bottom Action Bar */}
                  <div className="flex items-center justify-between px-4 py-4 sm:px-6">
                    <button 
                      onClick={handleCancel}
                      className="rounded-xl px-5 py-3 text-sm font-bold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleConfirm}
                      disabled={cartItemsArray.length === 0}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-6 py-3 text-sm font-black shadow-lg transition-all active:scale-95",
                        cartItemsArray.length > 0 
                          ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/30" 
                          : "bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500"
                      )}
                    >
                      {cartItemsArray.length > 0 ? (
                        <>
                          <span>Add to POS</span>
                          <span className="h-4 w-px bg-white/30" />
                          <span>{totalItems} items</span>
                          <span className="h-4 w-px bg-white/30" />
                          <span>{formatCurrency(totalPrice, invoiceCurrency)}</span>
                          <ChevronRight className="h-5 w-5 ml-1 -mr-1" />
                        </>
                      ) : (
                        "Select products to add"
                      )}
                    </button>
                  </div>
                </div>

              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}