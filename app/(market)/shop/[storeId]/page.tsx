"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Package, Filter, Grid, List as ListIcon, Star, 
  ArrowRight, Plus, Heart, MapPin, Phone, Store as StoreIcon,
  Search, ChevronDown, CheckCircle2, MessageCircle
} from "lucide-react";

// Import unified components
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
  coverUrl?: string | null; 
}

interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  salePrices: Record<string, number>;
  imageUrl: string | null;
  description?: string;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  cartQty: number;
  imageUrl: string | null;
  storeId: string;
}

const CURRENCY_ALIASES: Record<string, string[]> = {
  "USD": ["usd", "dollar"],
  "SOS": ["sos"],
  "SLSH": ["slsh", "solsh", "sh.so"],
  "GBP": ["gbp", "pound"],
  "EUR": ["eur", "euro"],
  "AED": ["aed"],
  "BIRR": ["birr", "etb"],
  "KES": ["kes", "ksh"],
  "NGN": ["ngn", "naira"],
  "ZAR": ["zar", "rand"]
};

const getPrice = (prices: Record<string, number> | undefined, targetCurrency: string): number => {
  if (!prices) return 0;
  const aliases = CURRENCY_ALIASES[targetCurrency] || [targetCurrency.toLowerCase()];
  for (const [key, value] of Object.entries(prices)) {
    if (aliases.includes(key.toLowerCase())) return value;
  }
  return 0;
};

// ============================================================================
// 🚀 MAIN STOREFRONT COMPONENT
// ============================================================================
export default function SuperModernStorefront() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;

  // --- Data State ---
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- UI State ---
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [cart, setCart] = useState<CartItem[]>([]);

  // --- Filters ---
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "price-low" | "price-high">("newest");
  const [priceRange, setPriceRange] = useState<number>(10000);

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
          
          // Dynamically set max price from product list
          const prices = data.products.map((p: Product) => p.salePrices[data.store.primaryCurrency] || 0);
          const maxP = Math.max(...prices, 0);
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
  // 🧮 FILTER LOGIC
  // ==========================================================================
  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map(p => p.category)))], [products]);

  const filteredProducts = useMemo(() => {
    if (!store) return [];
    const currency = store.primaryCurrency;
    let result = products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      const matchesPrice = (p.salePrices[currency] || 0) <= priceRange;
      return matchesSearch && matchesCat && matchesPrice;
    });

    result.sort((a, b) => {
      const pA = a.salePrices[currency] || 0;
      const pB = b.salePrices[currency] || 0;
      if (sortBy === "price-low") return pA - pB;
      if (sortBy === "price-high") return pB - pA;
      return 0; // Default: newest (if added to data)
    });

    return result;
  }, [products, searchQuery, activeCategory, sortBy, priceRange, store]);

  // ==========================================================================
  // 🛒 CART ACTIONS
 // ==========================================================================
  // CART ACTIONS
  // ==========================================================================
  const addToCart = (product: Product) => {
    if (!store) return;
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, cartQty: item.cartQty + 1 } : item);
      return [...prev, { 
        id: product.id, name: product.name, price: getPrice(product.salePrices, store.primaryCurrency), 
        cartQty: 1, imageUrl: product.imageUrl, storeId: store.id 
      }];
    });
    setIsCartOpen(true);
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleCheckout = () => {
    localStorage.setItem(`hantikaab_cart_${storeId}`, JSON.stringify(cart));
    router.push(`/shop/${storeId}/checkout`);
  };

  const handleWhatsApp = () => {
    if (!store) return;
    const msg = encodeURIComponent(`Hello ${store.name}, I am visiting your Hantikaab storefront and have a question!`);
    window.open(`https://wa.me/${store.phone.replace(/\D/g, '')}?text=${msg}`, '_blank');
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950"><div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!store) return <div className="min-h-screen flex items-center justify-center text-slate-500">Store not found.</div>;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-slate-50 font-sans">
      
      <SmartHeader 
        mode="store" 
        store={store} 
        cartItemCount={cart.reduce((sum, i) => sum + i.cartQty, 0)} 
        onOpenCart={() => setIsCartOpen(true)} 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cart} 
        currency={store.primaryCurrency} 
        onUpdateQty={(id, delta) => setCart(prev => prev.map(i => i.id === id ? {...i, cartQty: Math.max(1, i.cartQty + delta)} : i))} 
        onRemoveItem={(id) => setCart(prev => prev.filter(i => i.id !== id))} 
        onCheckout={handleCheckout} 
      />

      <main className="flex-1 pt-[140px] pb-24">
        
        {/* --- 1. BILLBOARD (COVER PHOTO & PROFILE) --- */}
        <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="relative h-48 sm:h-64 md:h-80 w-full rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
            {/* Cover Image */}
            {store.coverUrl ? (
              <img src={store.coverUrl} className="w-full h-full object-cover" alt="Cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 opacity-90" />
            )}
            
            {/* Overlay Profile */}
            <div className="absolute -bottom-1 left-8 flex items-end gap-6">
              <div className="w-24 h-24 sm:w-32 sm:h-32 bg-white dark:bg-slate-900 rounded-[2rem] p-2 shadow-2xl border-4 border-white dark:border-slate-950">
                {store.logoUrl ? (
                  <img src={store.logoUrl} className="w-full h-full object-cover rounded-2xl" alt="Logo" />
                ) : (
                  <div className="w-full h-full bg-indigo-100 dark:bg-indigo-900/50 rounded-2xl flex items-center justify-center text-4xl font-black text-indigo-600">{store.name.charAt(0)}</div>
                )}
              </div>
              <div className="mb-6 hidden sm:block">
                <h1 className="text-3xl font-black text-white drop-shadow-md mb-1">{store.name}</h1>
                <div className="flex items-center gap-2">
                  <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-white/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Official Store
                  </span>
                  <span className="text-white/80 text-sm font-bold flex items-center gap-1"><MapPin className="w-4 h-4"/> {store.address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- 2. STORE CONTENT GRID --- */}
        <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-10">
          
          {/* SIDEBAR FILTERS */}
          <aside className="hidden lg:block w-72 flex-shrink-0 space-y-8 sticky top-40 h-fit">
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Filter className="w-4 h-4"/> Categories</h3>
              <div className="space-y-2">
                {categories.map(cat => (
                  <button key={cat} onClick={() => setActiveCategory(cat)} className={`w-full text-left px-4 py-3 rounded-xl text-sm font-black transition-all ${activeCategory === cat ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
                    {cat}
                  </button>
                ))}
              </div>

              <hr className="my-8 border-slate-100 dark:border-slate-800" />

              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Price Limit</h3>
              <input type="range" min="0" max={priceRange * 1.5} value={priceRange} onChange={(e) => setPriceRange(Number(e.target.value))} className="w-full accent-indigo-600 mb-4" />
              <div className="flex justify-between font-black text-indigo-600 dark:text-indigo-400 text-sm">
                <span>0</span>
                <span>{store.primaryCurrency} {priceRange.toLocaleString()}</span>
              </div>
            </div>

            {/* CONTACT CTA */}
            <button onClick={handleWhatsApp} className="w-full bg-green-500 hover:bg-green-600 text-white p-6 rounded-[2rem] flex flex-col items-center gap-2 transition-all shadow-xl shadow-green-500/20 active:scale-95 group">
              <MessageCircle className="w-10 h-10 group-hover:scale-110 transition-transform" />
              <span className="font-black text-lg">Contact Seller</span>
              <span className="text-xs font-bold opacity-80">Instant WhatsApp Support</span>
            </button>
          </aside>

          {/* PRODUCT FEED */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white dark:bg-slate-900 rounded-[1.5rem] p-4 mb-8 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="font-bold text-slate-500 ml-2">Showing <span className="text-slate-900 dark:text-white">{filteredProducts.length}</span> items</p>
              <div className="flex items-center gap-3">
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="bg-slate-100 dark:bg-slate-950 border-none rounded-xl px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 outline-none">
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
                <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                  <button onClick={() => setViewMode("grid")} className={`p-2 rounded-lg ${viewMode === "grid" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-sm" : "text-slate-400"}`}><Grid className="w-4 h-4"/></button>
                  <button onClick={() => setViewMode("list")} className={`p-2 rounded-lg ${viewMode === "list" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-sm" : "text-slate-400"}`}><ListIcon className="w-4 h-4"/></button>
                </div>
              </div>
            </div>

            {/* Grid */}
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                <Package className="w-16 h-16 mx-auto mb-4 text-slate-200" />
                <h3 className="text-xl font-black">No products match your filters</h3>
              </div>
            ) : (
              <div className={viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"}>
                {filteredProducts.map(p => (
                  <div 
                    key={p.id} 
                    onClick={() => router.push(`/shop/${storeId}/product/${p.id}`)}
                    className={`group cursor-pointer bg-white dark:bg-slate-900 rounded-[2rem] p-3 border border-slate-100 dark:border-slate-800/60 hover:border-indigo-500/40 hover:shadow-2xl transition-all duration-500 relative flex ${viewMode === "list" ? "flex-row items-center gap-6" : "flex-col"}`}
                  >
                    {/* HEART PULSE ACTION */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(p.id); }}
                      className="absolute top-5 right-5 z-20 w-9 h-9 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md hover:scale-110 active:scale-90 transition-all"
                    >
                      <Heart className={`w-4.5 h-4.5 transition-all ${favorites.has(p.id) ? "fill-red-500 text-red-500 scale-110" : "text-slate-400 group-hover:text-red-400 group-hover:animate-[bounce_1s_infinite]"}`} />
                    </button>

                    {/* IMAGE ZOOM */}
                    <div className={`relative aspect-square overflow-hidden rounded-[1.5rem] bg-slate-50 dark:bg-slate-950 flex items-center justify-center flex-shrink-0 ${viewMode === "list" ? "w-40" : "w-full mb-4"}`}>
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      ) : (
                        <Package className="w-10 h-10 text-slate-200" />
                      )}
                    </div>

                    <div className="flex flex-col flex-1 px-2">
                      <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1">{p.category}</p>
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white line-clamp-2 mb-3 group-hover:text-indigo-600 transition-colors leading-tight">{p.name}</h4>
                      
                     <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-800/50">
                        <p className="font-black text-lg text-slate-900 dark:text-white flex items-center">
                          <span className="text-[10px] text-indigo-600 mr-1">{store.primaryCurrency}</span>
                          {getPrice(p.salePrices, store.primaryCurrency).toLocaleString()}
                        </p>
                        <button
                          onClick={(e) => { e.stopPropagation(); addToCart(p); }}
                          className="w-9 h-9 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-xl flex items-center justify-center transition-all active:scale-90"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <SmartFooter mode="store" store={store} />
    </div>
  );
}