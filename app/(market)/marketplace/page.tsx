"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  Filter, ChevronRight, TrendingUp, Sparkles, Package, Plus, Heart, 
  ChevronDown, Flame, Clock, X, SlidersHorizontal, Store
} from "lucide-react";

// Import your new unified components
import SmartHeader from "../../components/SmartHeader";
import SmartFooter from "../../components/SmartFooter";
import CartDrawer from "../../components/CartDrawer";

// ============================================================================
// 📦 1. TYPES & CONFIG
// ============================================================================
interface MarketplaceProduct {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  category: string;
  quantity: number;
  salePrices: Record<string, number>;
  imageUrl: string | null;
  createdAt?: string | null;
}

interface CartItem extends MarketplaceProduct {
  cartQty: number;
}

const CURRENCY_ALIASES: Record<string, string[]> = {
  "USD": ["usd"], "SOS": ["sos", "solsh", "sh.so"], "KES": ["kes", "ksh"],
};
const AVAILABLE_CURRENCIES = Object.keys(CURRENCY_ALIASES);

const getPrice = (prices: Record<string, number> | undefined, targetCurrency: string): number => {
  if (!prices) return 0;
  const aliases = CURRENCY_ALIASES[targetCurrency] || [targetCurrency.toLowerCase()];
  for (const [key, value] of Object.entries(prices)) {
    if (aliases.includes(key.toLowerCase())) return value;
  }
  return 0;
};

// ============================================================================
// 🚀 2. MAIN COMPONENT
// ============================================================================
export default function SuperModernMarketplace() {
  const router = useRouter();

  // --- Data & UI State ---
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("USD");

  // --- Cart & Favorites ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // --- Filters ---
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState<number>(100000);
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");
  const [displayLimit, setDisplayLimit] = useState(12);

  // --- E-commerce Triggers (Carousel & Flash Sale) ---
  const [currentSlide, setCurrentSlide] = useState(0);
  const [flashSaleTime, setFlashSaleTime] = useState(14400); // 4 hours in seconds

  const heroSlides = [
    { title: "Ramadan Mega Sale", sub: "Up to 50% off global electronics.", color: "from-indigo-600 to-purple-600" },
    { title: "Welcome New Sellers", sub: "Discover authentic local pharmacies.", color: "from-blue-600 to-cyan-600" },
    { title: "Fast Delivery", sub: "Direct from merchant to your door.", color: "from-emerald-600 to-teal-600" }
  ];

  // ==========================================================================
  // 🔄 EFFECTS
  // ==========================================================================
  useEffect(() => {
    const fetchMarketplace = async () => {
      try {
        const res = await fetch(`/api/marketplace?limit=300`);
        const data = await res.json();
        if (data.products) setProducts(data.products);
      } catch (err) { console.error(err); } 
      finally { setIsLoading(false); }
    };
    fetchMarketplace();
  }, []);

  // Carousel & Timer Interval
  useEffect(() => {
    const slideTimer = setInterval(() => setCurrentSlide(prev => (prev + 1) % heroSlides.length), 5000);
    const flashTimer = setInterval(() => setFlashSaleTime(prev => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => { clearInterval(slideTimer); clearInterval(flashTimer); };
  }, [heroSlides.length]);

  // Update Max Price dynamically
  useEffect(() => {
    const highest = Math.max(...products.map(p => getPrice(p.salePrices, selectedCurrency)), 0);
    if (highest > 0) setMaxPrice(Math.ceil(highest));
  }, [products, selectedCurrency]);

  // ==========================================================================
  // 🧮 DATA PROCESSING
  // ==========================================================================
  const validProducts = useMemo(() => products.filter(p => p.imageUrl && getPrice(p.salePrices, selectedCurrency) > 0 && p.quantity > 0), [products, selectedCurrency]);
  
  const validCategories = useMemo(() => {
    const rawCats = validProducts.map(p => p.category || "");
    const cleaned = rawCats.filter(c => c.length > 2 && /^[A-Za-z\s&]+$/.test(c));
    return Array.from(new Set(cleaned)).sort();
  }, [validProducts]);

  const flashSaleItems = useMemo(() => [...validProducts].sort(() => 0.5 - Math.random()).slice(0, 5), [validProducts]); // Mock flash sale items
  const newArrivals = useMemo(() => [...validProducts].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 8), [validProducts]);

  const filteredGrid = useMemo(() => {
    let result = validProducts.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.storeName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      const matchesPrice = getPrice(p.salePrices, selectedCurrency) <= maxPrice;
      return matchesSearch && matchesCat && matchesPrice;
    });

    result.sort((a, b) => {
      const pA = getPrice(a.salePrices, selectedCurrency), pB = getPrice(b.salePrices, selectedCurrency);
      if (sortBy === "price-asc") return pA - pB;
      if (sortBy === "price-desc") return pB - pA;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
    return result;
  }, [validProducts, searchQuery, activeCategory, maxPrice, sortBy, selectedCurrency]);

  // ==========================================================================
  // 🛒 CART & CHECKOUT LOGIC
  // ==========================================================================
  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  };

  const addToCart = (e: React.MouseEvent, product: MarketplaceProduct) => {
    e.stopPropagation();
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, cartQty: item.cartQty + 1 } : item);
      return [...prev, { ...product, cartQty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => setCart(prev => prev.map(item => item.id === id ? { ...item, cartQty: Math.max(1, item.cartQty + delta) } : item));
  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.id !== id));

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const primaryStoreId = cart[0].storeId;
    localStorage.setItem(`hantikaab_cart_${primaryStoreId}`, JSON.stringify(cart.map(item => ({
      id: item.id, name: item.name, price: getPrice(item.salePrices, selectedCurrency), cartQty: item.cartQty, imageUrl: item.imageUrl
    }))));
    router.push(`/shop/${primaryStoreId}/checkout`);
  };

  const cartItemCount = cart.reduce((total, item) => total + item.cartQty, 0);

  // ==========================================================================
  // 🧩 REUSABLE PRODUCT CARD
  // ==========================================================================
  const ProductCard = ({ product, isFlashSale = false }: { product: MarketplaceProduct, isFlashSale?: boolean }) => {
    const price = getPrice(product.salePrices, selectedCurrency);
    const isFav = favorites.has(product.id);

    return (
      <div 
        onClick={() => router.push(`/shop/${product.storeId}/product/${product.id}`)}
        className="group cursor-pointer bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-100 dark:border-slate-800/60 hover:border-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col h-full relative"
      >
        {isFlashSale && (
          <span className="absolute top-4 left-4 z-20 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md shadow-lg">🔥 -20%</span>
        )}
        <button 
          onClick={(e) => toggleFavorite(e, product.id)}
          className="absolute top-4 right-4 z-20 w-8 h-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
        >
          <Heart className={`w-4 h-4 ${isFav ? "fill-red-500 text-red-500" : "text-slate-400 dark:text-slate-300 hover:text-red-400"}`} />
        </button>

        {/* STANDARDIZED IMAGE CONTAINER (Aspect Square) */}
        <div className="relative aspect-square w-full bg-slate-50 dark:bg-slate-950 rounded-xl mb-4 overflow-hidden flex-shrink-0 flex items-center justify-center border border-slate-100 dark:border-slate-800/50">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <Package className="w-12 h-12 text-slate-300" />
          )}
        </div>

        <div className="flex flex-col flex-1 px-1">
          <div className="flex items-center gap-1.5 mb-1">
            <Store className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase truncate group-hover:text-indigo-600 transition-colors">{product.storeName}</span>
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug mb-2 group-hover:text-indigo-600 transition-colors">{product.name}</h4>

          <div className="mt-auto flex items-end justify-between pt-2 border-t border-slate-100 dark:border-slate-800/50">
            <div className="flex flex-col">
              {isFlashSale && <span className="text-[10px] text-slate-400 line-through">{selectedCurrency} {(price * 1.2).toLocaleString()}</span>}
              <span className="text-lg font-black text-slate-900 dark:text-white">
                <span className="text-xs text-indigo-600 dark:text-indigo-400 mr-1">{selectedCurrency}</span> 
                {price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
            <button 
              onClick={(e) => addToCart(e, product)}
              className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-95"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 🖥️ MAIN RENDER
  // ==========================================================================
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-white font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* 1. SMART HEADER */}
      <SmartHeader mode="global" cartItemCount={cartItemCount} onOpenCart={() => setIsCartOpen(true)} />

      {/* 2. CART DRAWER */}
      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cart.map(i => ({...i, price: getPrice(i.salePrices, selectedCurrency)}))} 
        currency={selectedCurrency} 
        onUpdateQty={updateCartQty} 
        onRemoveItem={removeFromCart} 
        onCheckout={handleCheckout} 
      />

      {/* Main Content Area (offset by fixed header height) */}
      <main className="flex-1 pt-32 lg:pt-40">
        
        {/* --- DYNAMIC HERO CAROUSEL --- */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-[100rem] mx-auto mb-12">
          <div className="relative w-full h-[300px] sm:h-[400px] rounded-[2rem] overflow-hidden shadow-2xl transition-all duration-700">
            {heroSlides.map((slide, idx) => (
              <div 
                key={idx}
                className={`absolute inset-0 w-full h-full bg-gradient-to-br ${slide.color} flex flex-col justify-center items-center text-center p-8 transition-opacity duration-1000 ${currentSlide === idx ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
              >
                <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
                <h2 className="relative z-20 text-4xl sm:text-6xl font-black text-white tracking-tight mb-4">{slide.title}</h2>
                <p className="relative z-20 text-lg sm:text-xl text-white/90 font-medium max-w-lg">{slide.sub}</p>
                <button onClick={() => document.getElementById("shop-grid")?.scrollIntoView({ behavior: 'smooth' })} className="relative z-20 mt-8 px-8 py-3 bg-white text-slate-900 font-bold rounded-full hover:scale-105 transition-transform shadow-lg">Shop Now</button>
              </div>
            ))}
            {/* Carousel Indicators */}
            <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center gap-2">
              {heroSlides.map((_, idx) => (
                <button key={idx} onClick={() => setCurrentSlide(idx)} className={`w-2 h-2 rounded-full transition-all ${currentSlide === idx ? "w-6 bg-white" : "bg-white/50"}`} />
              ))}
            </div>
          </div>
        </section>

        {/* --- FLASH SALE (URGENCY TRIGGER) --- */}
        {flashSaleItems.length > 0 && (
          <section className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 mb-16">
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-red-100 dark:border-red-900/30 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 blur-3xl rounded-full pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-red-50 dark:bg-red-900/30 rounded-xl flex items-center justify-center text-red-500"><Flame className="w-6 h-6" /></div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">Flash Deals</h2>
                    <p className="text-sm text-slate-500 font-medium">Grab them before they are gone.</p>
                  </div>
                </div>
                {/* Countdown Timer */}
                <div className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg font-black tracking-widest text-sm shadow-md">
                  <Clock className="w-4 h-4" />
                  <span>{Math.floor(flashSaleTime / 3600).toString().padStart(2, '0')}</span>:
                  <span>{Math.floor((flashSaleTime % 3600) / 60).toString().padStart(2, '0')}</span>:
                  <span>{(flashSaleTime % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>

              <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide -mx-2 px-2">
                {flashSaleItems.map(p => (
                  <div key={p.id} className="w-[200px] sm:w-[240px] flex-shrink-0">
                    <ProductCard product={p} isFlashSale={true} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* --- MAIN SHOP GRID & FILTERS --- */}
        <section id="shop-grid" className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 pb-24">
          <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
            
            {/* MOBILE FILTER BUTTON */}
            <div className="md:hidden flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm mb-4">
               <span className="font-bold text-slate-900 dark:text-white">Shop All</span>
               <button onClick={() => setIsMobileFilterOpen(true)} className="flex items-center gap-2 text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-lg font-bold text-sm">
                 <SlidersHorizontal className="w-4 h-4" /> Filters
               </button>
            </div>

            {/* --- SIDEBAR FILTERS (Fixed Sticking Bug & Morse Code) --- */}
            {/* Hidden on mobile, sticky on md screens and up */}
            <aside className="hidden md:block w-64 flex-shrink-0 space-y-8 sticky top-32 h-fit">
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                  <Filter className="w-4 h-4 text-indigo-500" /> Categories
                </h3>
                {/* Removed truncate from parent container to fix Morse Code bug. Added flex-wrap if needed, or let it flow naturally. */}
                <div className="flex flex-col gap-1 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                  <button onClick={() => setActiveCategory("All")} className={`text-left px-3 py-2 rounded-xl text-sm font-bold transition-all ${activeCategory === "All" ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900"}`}>
                    All Products
                  </button>
                  {validCategories.map(cat => (
                    <button 
                      key={cat} onClick={() => { setActiveCategory(cat); setDisplayLimit(12); }}
                      // Ensure word-break or normal whitespace to prevent text crushing into dots
                      className={`text-left px-3 py-2 rounded-xl text-sm font-bold transition-all break-words ${activeCategory === cat ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900"}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-800" />

              <div>
                <h3 className="text-sm font-black uppercase tracking-widest mb-4 text-slate-900 dark:text-white">Max Price</h3>
                <input 
                  type="range" min="0" max={Math.max(...validProducts.map(p => getPrice(p.salePrices, selectedCurrency)), 1000)} step="5"
                  value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-indigo-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between mt-3 text-sm font-bold text-slate-500">
                  <span>0</span>
                  <span className="text-indigo-600">{selectedCurrency} {maxPrice.toLocaleString()}</span>
                </div>
              </div>
              
              <hr className="border-slate-100 dark:border-slate-800" />

              <div>
                 <h3 className="text-sm font-black uppercase tracking-widest mb-4 text-slate-900 dark:text-white">Sort By</h3>
                 <select 
                  value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </aside>

            {/* --- MOBILE FILTER MODAL --- */}
            {isMobileFilterOpen && (
              <div className="fixed inset-0 z-[70] flex flex-col justify-end md:hidden">
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileFilterOpen(false)} />
                <div className="relative w-full bg-white dark:bg-slate-950 rounded-t-[2rem] p-6 pb-12 animate-in slide-in-from-bottom shadow-2xl">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">Filters</h2>
                    <button onClick={() => setIsMobileFilterOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-900 rounded-full"><X className="w-5 h-5"/></button>
                  </div>
                  {/* Duplicate Filter content for Mobile here (simplified) */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-bold mb-3 text-slate-900 dark:text-white">Category</h3>
                      <select value={activeCategory} onChange={(e) => setActiveCategory(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-bold">
                        <option value="All">All Products</option>
                        {validCategories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <button onClick={() => setIsMobileFilterOpen(false)} className="w-full py-4 bg-indigo-600 text-white font-black rounded-xl">Apply Filters</button>
                  </div>
                </div>
              </div>
            )}

            {/* --- PRODUCT GRID --- */}
            <div className="flex-1">
              {isLoading ? (
                <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
              ) : filteredGrid.length === 0 ? (
                <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                  <Package className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                  <h3 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">No items found</h3>
                  <p className="text-slate-500 mb-6">Adjust your filters to see more products.</p>
                  <button onClick={() => { setActiveCategory("All"); setMaxPrice(100000); }} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">Clear All Filters</button>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-slate-500 font-medium">Showing <strong className="text-slate-900 dark:text-white">{filteredGrid.length}</strong> results</span>
                  </div>
                  {/* Standardized Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {filteredGrid.slice(0, displayLimit).map(product => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {filteredGrid.length > displayLimit && (
                    <div className="mt-12 flex justify-center">
                      <button 
                        onClick={() => setDisplayLimit(prev => prev + 12)}
                        className="px-8 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold rounded-xl hover:border-indigo-600 transition-all shadow-sm flex items-center gap-2"
                      >
                        Load More <ChevronDown className="w-5 h-5"/>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

      </main>

      {/* 3. SMART FOOTER */}
      <SmartFooter mode="global" />
    </div>
  );
}