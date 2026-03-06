"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Package, Filter, Grid, List as ListIcon, Star, 
  ArrowRight, Plus, Heart, MapPin, Phone
} from "lucide-react";

// Import your new smart components (Adjust paths if they are in a /components folder)
import SmartHeader from "../../../components/SmartHeader";
import SmartFooter from "../../../components/SmartFooter";
import CartDrawer from "../../../components/CartDrawer";

// ============================================================================
// 📦 TYPES & INTERFACES
// ============================================================================

interface Store {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  currencies: string[];
  primaryCurrency: string;
  logoUrl: string | null;
  coverUrl?: string | null; // Added support for cover photo
}

interface Product {
  id: string;
  name: string;
  searchName: string;
  description: string;
  category: string;
  quantity: number;
  salePrices: Record<string, number>;
  imageUrl: string | null;
  options: any[];
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  cartQty: number;
  imageUrl: string | null;
  storeId: string;
}

// ============================================================================
// 🚀 MAIN STOREFRONT COMPONENT
// ============================================================================

export default function SuperModernStorefront() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;

  // --- State: Data ---
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- State: UI Toggles ---
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // --- State: Filters & Search ---
  const [searchQuery, setSearchQuery] = useState(""); // Kept for local filtering if needed
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "price-low" | "price-high" | "name">("newest");
  const [priceRange, setPriceRange] = useState<number>(5000);

  // --- State: Cart ---
  const [cart, setCart] = useState<CartItem[]>([]);

  // ==========================================================================
  // 🔄 DATA FETCHING
  // ==========================================================================
  useEffect(() => {
    const fetchShopData = async () => {
      try {
        const res = await fetch(`/api/shop?storeId=${storeId}`);
        const data = await res.json();
        if (data.store) {
          setStore(data.store);
          setProducts(data.products);
          
          // Auto-set max price for the slider
          const maxP = Math.max(...data.products.map((p: Product) => p.salePrices[data.store.primaryCurrency] || 0));
          if (maxP > 0) setPriceRange(Math.ceil(maxP));
        }
      } catch (error) {
        console.error("Failed to load shop", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (storeId) fetchShopData();
  }, [storeId]);

  // ==========================================================================
  // 🧮 MEMOIZED FILTERING
  // ==========================================================================
  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map(p => p.category)))], [products]);

  const filteredAndSortedProducts = useMemo(() => {
    if (!store) return [];
    const currency = store.primaryCurrency;
    let result = [...products];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => p.searchName?.includes(q) || p.name.toLowerCase().includes(q));
    }

    if (activeCategory !== "All") result = result.filter(p => p.category === activeCategory);
    result = result.filter(p => (p.salePrices[currency] || 0) <= priceRange);

    result.sort((a, b) => {
      const priceA = a.salePrices[currency] || 0;
      const priceB = b.salePrices[currency] || 0;
      if (sortBy === "price-low") return priceA - priceB;
      if (sortBy === "price-high") return priceB - priceA;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });

    return result;
  }, [products, searchQuery, activeCategory, sortBy, priceRange, store]);

  // ==========================================================================
  // 🛒 CART HANDLERS
  // ==========================================================================
  const addToCart = (product: Product) => {
    if (!store) return;
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.cartQty >= product.quantity) { alert("Max stock reached."); return prev; }
        return prev.map(item => item.id === product.id ? { ...item, cartQty: item.cartQty + 1 } : item);
      }
      return [...prev, { 
        id: product.id, 
        name: product.name, 
        price: product.salePrices[store.primaryCurrency] || 0, 
        cartQty: 1, 
        imageUrl: product.imageUrl,
        storeId: store.id 
      }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const product = products.find(p => p.id === id);
        const maxQty = product ? product.quantity : 99;
        return { ...item, cartQty: Math.max(1, Math.min(maxQty, item.cartQty + delta)) };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(item => item.id !== id));

  // Navigate to checkout with cart data
  const handleCheckout = () => {
    localStorage.setItem(`hantikaab_cart_${storeId}`, JSON.stringify(cart));
    router.push(`/shop/${storeId}/checkout`);
  };

  // ==========================================================================
  // 🎨 RENDERERS (LOADING & ERRORS)
  // ==========================================================================
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium tracking-widest uppercase text-sm animate-pulse">Loading Storefront...</p>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-500 bg-slate-50 dark:bg-slate-950">
        <Package className="w-16 h-16 mb-4 text-slate-300 dark:text-slate-700" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Store Not Found</h2>
      </div>
    );
  }

  const currencySymbol = store.primaryCurrency;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-slate-50 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300 pt-[136px]">
      
      {/* 1. UNIFIED HEADER */}
      <SmartHeader mode="store" store={store} cartItemCount={cart.reduce((sum, item) => sum + item.cartQty, 0)} onOpenCart={() => setIsCartOpen(true)} />

      {/* 2. CART DRAWER */}
      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cart} 
        currency={currencySymbol} 
        onUpdateQty={updateCartQty} 
        onRemoveItem={removeFromCart} 
        onCheckout={handleCheckout} 
      />

      {/* 3. STORE BILLBOARD (FACEBOOK STYLE COVER PHOTO) */}
      <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 w-full mt-6">
        <div className="relative w-full h-48 sm:h-64 md:h-80 bg-slate-200 dark:bg-slate-900 rounded-[2rem] lg:rounded-[3rem] overflow-hidden shadow-xl border border-slate-100 dark:border-slate-800">
          
          {/* Cover Image or Gradient Fallback */}
          {store.coverUrl ? (
            <img src={store.coverUrl} alt="Store Cover" className="w-full h-full object-cover" />
          ) : (
             <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 opacity-90" />
          )}

          {/* Overlapping Profile Avatar & Details */}
          <div className="absolute -bottom-2 left-6 sm:left-12 flex items-end gap-4 pb-6">
            <div className="w-24 h-24 sm:w-32 sm:h-32 bg-white dark:bg-slate-950 rounded-2xl sm:rounded-[2rem] p-2 shadow-2xl border-4 border-white dark:border-slate-900 flex-shrink-0 relative overflow-hidden">
              {store.logoUrl ? (
                <img src={store.logoUrl} alt={store.name} className="w-full h-full object-cover rounded-xl sm:rounded-2xl" />
              ) : (
                <div className="w-full h-full bg-indigo-100 dark:bg-indigo-900/50 rounded-xl sm:rounded-2xl flex items-center justify-center">
                  <span className="text-3xl sm:text-4xl font-black text-indigo-600 dark:text-indigo-400">{store.name.charAt(0)}</span>
                </div>
              )}
            </div>
            
            <div className="pb-2 hidden sm:block">
              <span className="bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm">Official Store</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. MAIN LAYOUT (SIDEBAR + GRID) */}
      <main id="shop-section" className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row gap-10 flex-1 w-full">
        
        {/* --- LEFT SIDEBAR (FILTERS) --- */}
        <aside className="hidden lg:block w-72 flex-shrink-0">
          <div className="sticky top-40 space-y-8">
            
            {/* Categories */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <h3 className="text-sm font-black mb-4 flex items-center gap-2 uppercase tracking-widest text-slate-900 dark:text-white">
                <Filter className="w-4 h-4 text-indigo-500" /> Categories
              </h3>
              <ul className="space-y-1">
                {categories.map(cat => {
                  const count = cat === "All" ? products.length : products.filter(p => p.category === cat).length;
                  const isActive = activeCategory === cat;
                  return (
                    <li key={cat}>
                      <button 
                        onClick={() => setActiveCategory(cat)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                          isActive 
                            ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        {cat}
                        <span className={`px-2 py-0.5 rounded-md text-[10px] ${isActive ? "bg-indigo-100 dark:bg-indigo-900/50" : "bg-slate-100 dark:bg-slate-800"}`}>
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Price Filter */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <h3 className="text-sm font-black mb-4 uppercase tracking-widest text-slate-900 dark:text-white">Max Price</h3>
              <input 
                type="range" 
                min="0" 
                max={Math.max(...products.map(p => p.salePrices[currencySymbol] || 0), 1000)} 
                step="5"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-indigo-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between mt-3 text-sm font-bold text-slate-500 dark:text-slate-400">
                <span>0</span>
                <span className="text-indigo-600 dark:text-indigo-400">{currencySymbol} {priceRange.toLocaleString()}</span>
              </div>
            </div>

            {/* Store Contact Card */}
            <div className="bg-indigo-600 rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden group cursor-pointer">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform group-hover:scale-150 transition-transform duration-700" />
              <Phone className="w-8 h-8 text-indigo-200 mb-4" />
              <h4 className="font-black text-xl mb-2">Need Help?</h4>
              <p className="text-sm text-indigo-100 mb-4 opacity-90">Contact us directly via WhatsApp for bulk orders or questions.</p>
              <button className="text-sm font-bold bg-white text-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-50 transition-colors">
                Chat Now
              </button>
            </div>

          </div>
        </aside>

        {/* --- RIGHT CONTENT (PRODUCTS) --- */}
        <div className="flex-1 min-h-[500px]">
          
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
              Showing <span className="font-bold text-slate-900 dark:text-white">{filteredAndSortedProducts.length}</span> items
            </p>
            
            <div className="flex items-center gap-4">
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-slate-700 dark:text-slate-300"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>

              <div className="hidden sm:flex bg-slate-100 dark:bg-slate-950 rounded-xl p-1 border border-slate-200 dark:border-slate-800">
                <button onClick={() => setViewMode("grid")} className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white dark:bg-slate-800 shadow-sm text-indigo-600" : "text-slate-400"}`}><Grid className="w-4 h-4" /></button>
                <button onClick={() => setViewMode("list")} className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-white dark:bg-slate-800 shadow-sm text-indigo-600" : "text-slate-400"}`}><ListIcon className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filteredAndSortedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] bg-white dark:bg-slate-900/50">
              <Package className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
              <h3 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">No products found</h3>
              <p className="text-slate-500 max-w-sm mb-6">Try adjusting your category or price filters.</p>
              <button onClick={() => { setActiveCategory("All"); setPriceRange(999999); }} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">Clear Filters</button>
            </div>
          ) : (
            <div className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}>
              {filteredAndSortedProducts.map(product => {
                const price = product.salePrices[currencySymbol] || 0;
                const isOutOfStock = product.quantity <= 0;
                
                // Demo logic for displaying badges (you can connect this to real backend data later)
                const isDiscounted = price < 50; 
                const hasFreeShipping = price > 30;

                return (
                  <div 
                    key={product.id} 
                    className={`group relative bg-white dark:bg-slate-900 rounded-[24px] p-3 border border-slate-100 dark:border-slate-800/60 hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 flex ${viewMode === "list" ? "flex-row gap-6 items-center" : "flex-col"}`}
                  >
                    
                    {/* Visual Badges (Overlapping Image) */}
                    <div className="absolute top-5 left-5 flex flex-col gap-1.5 z-20 pointer-events-none">
                      {isDiscounted && (
                        <span className="bg-red-500 text-white px-2 py-1 rounded-md text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-md flex items-center gap-1">
                          🔥 20% OFF
                        </span>
                      )}
                      {hasFreeShipping && (
                        <span className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-2 py-1 rounded-md text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-md flex items-center gap-1">
                          🚚 Free Delivery
                        </span>
                      )}
                    </div>

                    {/* Wishlist Heart Action */}
                    <button className="absolute top-5 right-5 z-20 w-8 h-8 sm:w-9 sm:h-9 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform opacity-0 group-hover:opacity-100">
                      <Heart className="w-4 h-4 text-slate-400 dark:text-slate-300 hover:text-red-400" />
                    </button>

                    {/* Product Image */}
                    <div 
                      onClick={() => router.push(`/shop/${storeId}/product/${product.id}`)}
                      className={`relative aspect-square bg-slate-50 dark:bg-slate-950 rounded-[16px] mb-4 overflow-hidden flex-shrink-0 cursor-pointer ${viewMode === "list" ? "w-32 sm:w-48 mb-0" : "w-full"}`}
                    >
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Package className="w-12 h-12 text-slate-300 dark:text-slate-700" /></div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex flex-col flex-1 px-1">
                      <p className="text-[10px] sm:text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1.5 truncate">{product.category}</p>
                      
                      <h4 
                        onClick={() => router.push(`/shop/${storeId}/product/${product.id}`)}
                        className={`font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug mb-3 cursor-pointer group-hover:text-indigo-600 transition-colors ${viewMode === "list" ? "text-lg sm:text-xl" : "text-sm sm:text-base"}`}
                      >
                        {product.name}
                      </h4>

                      {viewMode === "list" && (
                        <p className="text-slate-500 text-sm line-clamp-2 mb-4 hidden sm:block">{product.description}</p>
                      )}

                      <div className="mt-auto flex items-end justify-between pt-2">
                        <div className="flex flex-col">
                          {isDiscounted && <span className="text-[10px] text-slate-400 line-through mb-0.5">{currencySymbol} {(price * 1.2).toFixed(2)}</span>}
                          <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                            <span className="text-xs text-indigo-600 dark:text-indigo-400 mr-1">{currencySymbol}</span> 
                            {price.toLocaleString()}
                          </span>
                        </div>
                        
                        <button 
                          onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                          disabled={isOutOfStock}
                          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-[14px] flex items-center justify-center transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                            isOutOfStock 
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-400" 
                              : "bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 text-slate-700 dark:text-slate-300 hover:text-white"
                          }`}
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* 5. UNIFIED FOOTER */}
      <SmartFooter mode="store" store={store} />

    </div>
  );
}