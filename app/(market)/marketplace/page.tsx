"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  Filter, ChevronDown, Flame, Clock, X, SlidersHorizontal, 
  Store, Heart, Plus, Package, ArrowRight
} from "lucide-react";

// Import your unified components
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
  "USD": ["usd", "dollar"],
  "SOS": ["sos"],
  "SLSH": ["slsh", "solsh", "sh.so"],
  "GBP": ["gbp", "pound"],
  "EUR": ["eur", "euro"],
  "AED": ["aed"],
  "BIRR": ["birr", "etb"],
  "FRANC": ["franc"],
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

  const [currentSlide, setCurrentSlide] = useState(0);
  const [flashSaleTime, setFlashSaleTime] = useState(14400);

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
    
    // Sync currency from local storage if set by header
    const saved = localStorage.getItem("hantikaab_currency");
    if (saved) setSelectedCurrency(saved);
  }, []);

  useEffect(() => {
    const slideTimer = setInterval(() => setCurrentSlide(prev => (prev + 1) % heroSlides.length), 5000);
    const flashTimer = setInterval(() => setFlashSaleTime(prev => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => { clearInterval(slideTimer); clearInterval(flashTimer); };
  }, [heroSlides.length]);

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

  const flashSaleItems = useMemo(() => [...validProducts].sort(() => 0.5 - Math.random()).slice(0, 5), [validProducts]); 
  
  const topStores = useMemo(() => {
    const map = new Map<string, { id: string, name: string, count: number, image?: string | null }>();
    validProducts.forEach(p => {
       if (!map.has(p.storeId)) {
          map.set(p.storeId, { id: p.storeId, name: p.storeName, count: 1, image: p.imageUrl });
       } else {
          map.get(p.storeId)!.count++;
       }
    });
    return Array.from(map.values()).sort((a,b) => b.count - a.count).slice(0, 10);
  }, [validProducts]);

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
  // 🛒 HANDLERS
  // ==========================================================================
  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites(prev => { 
      const next = new Set(prev); 
      next.has(id) ? next.delete(id) : next.add(id); 
      return next; 
    });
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
  // 🧩 PRODUCT CARD (IMPROVED WITH HEART PULSE & ZOOM)
  // ==========================================================================
  const ProductCard = ({ product, isFlashSale = false }: { product: MarketplaceProduct, isFlashSale?: boolean }) => {
    const price = getPrice(product.salePrices, selectedCurrency);
    const isFav = favorites.has(product.id);

    return (
      <div 
        onClick={() => router.push(`/shop/${product.storeId}/product/${product.id}`)}
        className="group cursor-pointer bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-100 dark:border-slate-800/60 hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 flex flex-col h-full relative"
      >
        {isFlashSale && (
          <span className="absolute top-4 left-4 z-20 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md shadow-lg animate-pulse">🔥 -20%</span>
        )}
        
        {/* HEART ACTION (WITH PULSE ANIMATION ON CARD HOVER) */}
        <button 
          onClick={(e) => toggleFavorite(e, product.id)}
          className="absolute top-4 right-4 z-20 w-9 h-9 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md hover:scale-110 active:scale-90 transition-all group-hover:animate-none"
        >
          <Heart 
            className={`w-4.5 h-4.5 transition-all duration-300 ${
              isFav 
                ? "fill-red-500 text-red-500 scale-110" 
                : "text-slate-400 dark:text-slate-300 group-hover:text-red-400 group-hover:scale-125"
            } ${!isFav && "group-hover:animate-[bounce_1s_infinite]"}`} 
          />
        </button>

        {/* IMAGE CONTAINER (CLEANER ZOOM) */}
        <div className="relative aspect-square w-full bg-slate-50 dark:bg-slate-950 rounded-xl mb-4 overflow-hidden flex-shrink-0 flex items-center justify-center border border-slate-100 dark:border-slate-800/50">
          {product.imageUrl ? (
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" 
            />
          ) : (
            <Package className="w-12 h-12 text-slate-300" />
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
        </div>

        <div className="flex flex-col flex-1 px-1">
          <div className="flex items-center gap-1.5 mb-1">
            <Store className="w-3 h-3 text-indigo-500" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter truncate group-hover:text-indigo-400 transition-colors">{product.storeName}</span>
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-tight mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{product.name}</h4>

          <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/50">
            <div className="flex flex-col">
              {isFlashSale && <span className="text-[10px] text-slate-400 line-through font-medium">{selectedCurrency} {(price * 1.2).toLocaleString()}</span>}
              <span className="text-lg font-black text-slate-900 dark:text-white flex items-center">
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold mr-1">{selectedCurrency}</span> 
                {price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
            <button 
              onClick={(e) => addToCart(e, product)}
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm active:scale-90"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-white font-sans selection:bg-indigo-500 selection:text-white">
      
      <SmartHeader 
        mode="global" 
        cartItemCount={cartItemCount} 
        favoritesCount={favorites.size}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCurrencyChange={setSelectedCurrency}
        onOpenCart={() => setIsCartOpen(true)} 
      />

      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cart.map(i => ({...i, price: getPrice(i.salePrices, selectedCurrency)}))} 
        currency={selectedCurrency} 
        onUpdateQty={updateCartQty} 
        onRemoveItem={removeFromCart} 
        onCheckout={handleCheckout} 
      />

      <main className="flex-1 pt-32 lg:pt-40">
        
        {/* HERO */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-[100rem] mx-auto mb-12">
          <div className="relative w-full h-[300px] sm:h-[450px] rounded-[2rem] md:rounded-[3.5rem] overflow-hidden shadow-2xl transition-all duration-700 group">
            {heroSlides.map((slide, idx) => (
              <div 
                key={idx}
                className={`absolute inset-0 w-full h-full bg-gradient-to-br ${slide.color} flex flex-col justify-center items-center text-center p-8 transition-all duration-1000 ${currentSlide === idx ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-110 z-0'}`}
              >
                <div className="absolute inset-0 bg-black/10"></div>
                <h2 className="relative z-20 text-4xl sm:text-7xl font-black text-white tracking-tighter mb-4 animate-in slide-in-from-bottom-4">{slide.title}</h2>
                <p className="relative z-20 text-lg sm:text-2xl text-white/80 font-bold max-w-xl mb-10">{slide.sub}</p>
                <button onClick={() => document.getElementById("shop-grid")?.scrollIntoView({ behavior: 'smooth' })} className="relative z-20 px-10 py-4 bg-white text-indigo-600 font-black rounded-2xl hover:bg-slate-100 transition-all shadow-xl active:scale-95">Explore Marketplace</button>
              </div>
            ))}
            <div className="absolute bottom-10 left-0 right-0 z-20 flex justify-center gap-3">
              {heroSlides.map((_, idx) => (
                <button key={idx} onClick={() => setCurrentSlide(idx)} className={`h-1.5 rounded-full transition-all duration-500 ${currentSlide === idx ? "w-10 bg-white" : "w-4 bg-white/30"}`} />
              ))}
            </div>
          </div>
        </section>

        {/* TOP STORES */}
        {topStores.length > 0 && (
          <section id="top-stores" className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 mb-20">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-4xl font-black flex items-center gap-4 text-slate-900 dark:text-white tracking-tighter">
                <Store className="w-8 h-8 text-indigo-500" /> Featured Sellers
              </h2>
            </div>
            <div className="flex overflow-x-auto gap-6 pb-6 scrollbar-hide -mx-4 px-4">
              {topStores.map(store => (
                <div key={store.id} className="min-w-[240px] sm:min-w-[280px] bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl hover:border-indigo-500/30 transition-all duration-500 flex flex-col items-center text-center group cursor-pointer" onClick={() => router.push(`/shop/${store.id}`)}>
                  <div className="w-24 h-24 bg-slate-50 dark:bg-slate-950 rounded-3xl mb-4 overflow-hidden shadow-inner p-1 group-hover:rotate-6 transition-transform">
                    {store.image ? (
                      <img src={store.image} alt={store.name} className="w-full h-full object-cover rounded-2xl" />
                    ) : (
                      <div className="w-full h-full bg-indigo-100 dark:bg-indigo-900/50 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-3xl">
                        {store.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <h3 className="font-black text-xl text-slate-900 dark:text-white mb-1">{store.name}</h3>
                  <p className="text-sm font-bold text-slate-400 mb-6">{store.count} Verified Products</p>
                  <div className="w-full py-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-black rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    Visit Store
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FLASH SALE */}
        {flashSaleItems.length > 0 && (
          <section className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 mb-20">
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 sm:p-12 border border-red-100 dark:border-red-900/20 shadow-xl relative overflow-hidden">
              <div className="hidden md:block absolute -top-10 -right-10 w-80 h-80 bg-red-500/10 blur-[100px] rounded-full" />
              <div className="flex flex-col sm:flex-row items-center justify-between mb-12 gap-6 relative z-10">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-red-500 rounded-3xl flex items-center justify-center text-white shadow-lg shadow-red-500/40"><Flame className="w-8 h-8" /></div>
                  <div>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">Limited Time Deals</h2>
                    <p className="text-lg text-slate-500 font-bold">Price drops expire in:</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-[2rem] font-black text-2xl tracking-tighter shadow-2xl">
                  <span>{Math.floor(flashSaleTime / 3600).toString().padStart(2, '0')}</span>
                  <span className="text-red-500 animate-pulse">:</span>
                  <span>{Math.floor((flashSaleTime % 3600) / 60).toString().padStart(2, '0')}</span>
                  <span className="text-red-500 animate-pulse">:</span>
                  <span>{(flashSaleTime % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>
              <div className="flex overflow-x-auto gap-6 pb-4 scrollbar-hide">
                {flashSaleItems.map(p => (
                  <div key={p.id} className="w-[260px] flex-shrink-0">
                    <ProductCard product={p} isFlashSale={true} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SHOP GRID */}
        <section id="shop-grid" className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 pb-32">
          <div className="flex flex-col md:flex-row gap-12">
            
            <aside className="hidden md:block w-72 flex-shrink-0 space-y-10 sticky top-40 h-fit">
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-3 text-slate-400">
                   Filters
                </h3>
                <div className="flex flex-col gap-2">
                  <button onClick={() => setActiveCategory("All")} className={`text-left px-5 py-3.5 rounded-2xl text-sm font-black transition-all ${activeCategory === "All" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                    All Collection
                  </button>
                  {validCategories.map(cat => (
                    <button 
                      key={cat} onClick={() => { setActiveCategory(cat); setDisplayLimit(12); }}
                      className={`text-left px-5 py-3.5 rounded-2xl text-sm font-black transition-all ${activeCategory === cat ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-8 bg-indigo-600 rounded-[2.5rem] text-white shadow-2xl shadow-indigo-600/20">
                <h4 className="text-2xl font-black mb-2">Join Hantikaab</h4>
                <p className="text-sm font-bold text-indigo-100 mb-6">Open your global storefront today.</p>
                <button onClick={() => router.push('/signup')} className="w-full py-4 bg-white text-indigo-600 font-black rounded-2xl hover:scale-105 transition-transform">Start Selling</button>
              </div>
            </aside>

            <div className="flex-1">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-40 gap-4">
                  <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <p className="font-black text-slate-400 uppercase tracking-widest text-xs">Fetching Market...</p>
                </div>
              ) : filteredGrid.length === 0 ? (
                <div className="text-center py-32 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <Package className="w-20 h-20 mx-auto mb-6 text-slate-200" />
                  <h3 className="text-3xl font-black mb-2">No Matches Found</h3>
                  <p className="text-slate-400 font-bold mb-10">Try a different category or search term.</p>
                  <button onClick={() => { setActiveCategory("All"); setSearchQuery(""); }} className="px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl">Reset Filters</button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                    {filteredGrid.slice(0, displayLimit).map(product => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {filteredGrid.length > displayLimit && (
                    <div className="mt-20 flex justify-center">
                      <button 
                        onClick={() => setDisplayLimit(prev => prev + 12)}
                        className="px-12 py-5 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 font-black rounded-[2rem] hover:border-indigo-600 transition-all flex items-center gap-3 active:scale-95"
                      >
                        Discover More <ArrowRight className="w-5 h-5"/>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <SmartFooter mode="global" />
    </div>
  );
}