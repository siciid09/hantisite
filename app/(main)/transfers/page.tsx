"use client";

import React, { useState, useMemo } from "react";
import useSWR from "swr";
import { auth } from "@/lib/firebaseConfig";
import {
  ArrowRightLeft, Truck, Search, Plus, Trash2,
  AlertTriangle, Package, Loader2, Info, CheckCircle2,
  MapPin, Box
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- Fetcher ---
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated.");
  const token = await user.getIdToken();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    const errorBody = await res.json();
    throw new Error(errorBody.error || `API Error`);
  }
  return res.json();
};

export default function TransfersPage() {
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // 1. Fetch unified locations
  const { data: locData, isLoading: locLoading } = useSWR("/api/products?tab=warehouses", fetcher);
  const locations = locData?.warehouses || [];

  // 2. Fetch products WITH stitched stock for the specific Source Location
  // We use noLimit=true so we can search the whole catalog locally.
  const { data: prodData, isLoading: prodLoading } = useSWR(
    fromLocation ? `/api/products?tab=products&branchId=${fromLocation}&noLimit=true` : null,
    fetcher
  );
  const products = prodData?.products || [];

  // 3. Search Filter (Only showing items when searching)
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return products.filter((p: any) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.searchName?.includes(searchQuery.toLowerCase())
    ).slice(0, 8); // Limit to top 8 results for clean UI
  }, [products, searchQuery]);

  // --- Actions ---
  const handleAddToCart = (product: any) => {
    if (product.quantity <= 0) {
      alert(`Out of stock at source location.`);
      return;
    }
    
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        // Prevent adding more than available stock
        if (existing.transferQty >= product.quantity) return prev;
        return prev.map(item => 
          item.productId === product.id 
            ? { ...item, transferQty: item.transferQty + 1 } 
            : item
        );
      }
      return [...prev, { 
        productId: product.id, 
        productName: product.name, 
        maxQty: product.quantity, 
        transferQty: 1 
      }];
    });
    setSearchQuery(""); // Clear search after adding
  };

  const handleUpdateQty = (productId: string, qtyStr: string) => {
    const qty = parseInt(qtyStr) || 0;
    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        // Enforce boundaries: Minimum 1, Maximum available stock
        const validQty = Math.min(Math.max(qty, 1), item.maxQty);
        return { ...item, transferQty: validQty };
      }
      return item;
    }));
  };

  const handleRemove = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const handleDispatch = async () => {
    setError("");
    setSuccess("");
    
    // Business Rule Validations
    if (!fromLocation || !toLocation) return setError("Please select both Source and Destination locations.");
    if (fromLocation === toLocation) return setError("Source and Destination cannot be the same.");
    if (cart.length === 0) return setError("Transfer cart is empty. Add items to move.");

    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      const token = await user?.getIdToken();

      const payload = {
        fromLocationId: fromLocation,
        toLocationId: toLocation,
        items: cart.map(item => ({ 
          productId: item.productId, 
          productName: item.productName,
          quantity: item.transferQty 
        }))
      };

      // Calls the dedicated Transfers API (which we will build in the next phase)
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Transfer failed");
      }

      setSuccess("Transfer successfully dispatched!");
      setCart([]);
      setFromLocation("");
      setToLocation("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 pt-6 dark:bg-gray-900 md:p-8">
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <ArrowRightLeft className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            Stock Transfers
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Move inventory safely between branches and warehouses.
          </p>
        </div>
      </header>

      {/* Alerts */}
      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-100 dark:border-red-800">
          <AlertTriangle className="h-5 w-5 flex-shrink-0" />
          <p className="font-bold">{error}</p>
        </div>
      )}
      
      {success && (
        <div className="mb-6 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          <p className="font-bold">{success}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Setup & Search */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Step 1: Locations */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <MapPin className="h-5 w-5 text-gray-400" /> 1. Select Route
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">From (Source)</label>
                <select 
                  value={fromLocation} 
                  onChange={(e) => {
                    setFromLocation(e.target.value);
                    setCart([]); // Clear cart if source changes since max stock changes
                  }}
                  className="w-full h-11 rounded-xl border border-gray-300 bg-gray-50 px-4 text-sm shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none transition-all"
                >
                  <option value="">-- Select Source Location --</option>
                  {locations.map((loc: any) => (
                    <option key={loc.id} value={loc.id}>{loc.name} {loc.type === 'prolocation' ? '(Warehouse)' : ''}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center -my-2 relative z-10">
                <div className="rounded-full bg-indigo-50 p-2 text-indigo-600 border border-indigo-100 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-400">
                  <ArrowRightLeft className="h-4 w-4 rotate-90" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">To (Destination)</label>
                <select 
                  value={toLocation} 
                  onChange={(e) => setToLocation(e.target.value)}
                  className="w-full h-11 rounded-xl border border-gray-300 bg-gray-50 px-4 text-sm shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none transition-all"
                >
                  <option value="">-- Select Destination --</option>
                  {locations.map((loc: any) => (
                    <option key={loc.id} value={loc.id} disabled={loc.id === fromLocation}>
                      {loc.name} {loc.type === 'prolocation' ? '(Warehouse)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Step 2: Product Search */}
          <div className={cn(
            "rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 transition-opacity duration-300",
            !fromLocation ? "opacity-50 pointer-events-none" : "opacity-100"
          )}>
            <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Box className="h-5 w-5 text-gray-400" /> 2. Add Items
            </h3>

            {fromLocation && prodLoading ? (
              <div className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin"/> Loading source inventory...</div>
            ) : (
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products to transfer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-12 rounded-xl border border-gray-300 bg-gray-50 pl-11 pr-4 text-sm shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none transition-all"
                />
                <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />

                {/* Search Results Dropdown */}
                {searchQuery && (
                  <div className="absolute left-0 right-0 top-14 z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800 custom-scrollbar">
                    {searchResults.length === 0 ? (
                      <div className="p-4 text-center text-sm text-gray-500">No products found.</div>
                    ) : (
                      searchResults.map((product: any) => (
                        <button
                          key={product.id}
                          onClick={() => handleAddToCart(product)}
                          className="flex w-full items-center justify-between border-b border-gray-100 p-3 text-left hover:bg-indigo-50 dark:border-gray-700 dark:hover:bg-gray-700/50 transition-colors last:border-0"
                        >
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white">{product.name}</p>
                            <p className={cn("text-xs font-semibold", product.quantity > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500")}>
                              {product.quantity} available at source
                            </p>
                          </div>
                          <Plus className="h-5 w-5 text-gray-400" />
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Transfer Cart */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-gray-200 bg-white p-0 shadow-sm dark:border-gray-700 dark:bg-gray-800 h-full flex flex-col overflow-hidden">
            
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Truck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" /> 
                Transfer Cart
              </h3>
            </div>

            <div className="flex-1 p-6 overflow-y-auto min-h-[300px]">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-gray-400 space-y-4">
                  <div className="rounded-full bg-gray-50 p-6 dark:bg-gray-800/50 border-2 border-dashed border-gray-200 dark:border-gray-700">
                    <Package className="h-10 w-10 text-gray-300 dark:text-gray-600" />
                  </div>
                  <p className="text-sm font-medium">Your transfer cart is empty.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item, index) => (
                    <div key={item.productId} className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold text-xs">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">{item.productName}</p>
                          <p className="text-xs text-gray-500">Max available: {item.maxQty}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex items-center">
                          <label className="sr-only">Quantity</label>
                          <input
                            type="number"
                            min="1"
                            max={item.maxQty}
                            value={item.transferQty}
                            onChange={(e) => handleUpdateQty(item.productId, e.target.value)}
                            className="w-20 rounded-lg border border-gray-300 px-3 py-1.5 text-center text-sm font-bold shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                        <button
                          onClick={() => handleRemove(item.productId)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-800">
              <button
                onClick={handleDispatch}
                disabled={isSubmitting || cart.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:bg-indigo-700 disabled:opacity-50 active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Truck className="h-5 w-5" />
                    Dispatch Transfer
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}