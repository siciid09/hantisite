"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, Store, Globe, ArrowRight, Zap, ShoppingCart, Heart, 
  Menu, X, Sun, Moon, ChevronRight, TrendingUp, Sparkles, Filter, 
  Package, Trash2, Plus, Minus, CheckCircle2, ShieldCheck, Truck, 
  Facebook, Twitter, Instagram, Mail, ChevronDown, ShoppingBag
} from "lucide-react";

// ============================================================================
// 📦 1. TYPES & INTERFACES
// ============================================================================

interface MarketplaceProduct {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  category: string; // The raw category from DB (We'll map it to Main/Sub if needed)
  quantity: number;
  salePrices: Record<string, number>;
  imageUrl: string | null;
  createdAt?: string | null;
}

interface CartItem extends MarketplaceProduct {
  cartQty: number;
}

// ============================================================================
// 🌍 2. CONFIGURATION & DICTIONARIES
// ============================================================================

const CURRENCY_ALIASES: Record<string, string[]> = {
  "USD": ["usd"],
  "SOS": ["sos", "solsh", "sh.so"],
  "BIRR": ["birr", "etb", "riyaal", "riyal"],
  "KES": ["kes", "ksh"],
  "EUR": ["eur", "euro"],
  "GBP": ["gbp", "pound"]
};
const AVAILABLE_CURRENCIES = Object.keys(CURRENCY_ALIASES);

// Helper: Extract valid price using aliases
const getPrice = (prices: Record<string, number> | undefined, targetCurrency: string): number => {
  if (!prices) return 0;
  const aliases = CURRENCY_ALIASES[targetCurrency] || [targetCurrency.toLowerCase()];
  for (const [key, value] of Object.entries(prices)) {
    if (aliases.includes(key.toLowerCase())) return value;
  }
  return 0;
};

// ============================================================================
// 🚀 3. MAIN COMPONENT (STATE HUB)
// ============================================================================

export default function SuperModernMarketplace() {
  const router = useRouter();

  // --- A. Data State ---
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- B. Theme & UI State ---
  const [isDarkMode, setIsDarkMode] = useState(false); // WHITE DEFAULT
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("USD");

  // --- C. Interactive State (Cart & Favs) ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // --- D. Filtering State ---
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState<number>(100000);
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");
  const [displayLimit, setDisplayLimit] = useState(12);

  // ==========================================================================
  // 🌓 EFFECTS: THEME & DATA FETCHING
  // ==========================================================================
  
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDarkMode]);

  useEffect(() => {
    const fetchMarketplace = async () => {
      try {
        const res = await fetch(`/api/marketplace?limit=300`);
        const data = await res.json();
        if (data.products) setProducts(data.products);
      } catch (err) {
        console.error("Failed to load marketplace data", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMarketplace();
  }, []);

  // ==========================================================================
  // 🧮 DATA PROCESSING (Strict Filters)
  // ==========================================================================

  // 1. Strict Validation (Images Only, Price > 0)
  const validProducts = useMemo(() => {
    return products.filter(p => {
      const hasImg = p.imageUrl && p.imageUrl.trim() !== "";
      const price = getPrice(p.salePrices, selectedCurrency);
      return hasImg && price > 0 && p.quantity > 0;
    });
  }, [products, selectedCurrency]);

  // 2. Clean Categories (>2 chars, letters only, no dupes)
  const validCategories = useMemo(() => {
    const rawCats = validProducts.map(p => p.category || "");
    const cleaned = rawCats.filter(c => c.length > 2 && /^[A-Za-z\s&]+$/.test(c));
    return Array.from(new Set(cleaned)).sort();
  }, [validProducts]);

  // 3. Dynamic Section Derivations
  const newArrivals = useMemo(() => [...validProducts].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 10), [validProducts]);
  const popularProducts = useMemo(() => [...validProducts].sort((a, b) => b.quantity - a.quantity).slice(0, 10), [validProducts]);
  const topDynamicCategories = useMemo(() => {
    const counts: Record<string, number> = {};
    validProducts.forEach(p => counts[p.category] = (counts[p.category] || 0) + 1);
    return Object.keys(counts).filter(c => validCategories.includes(c)).sort((a, b) => counts[b] - counts[a]).slice(0, 2);
  }, [validProducts, validCategories]);

  // 4. Main "All Products" Filter Engine
  const filteredGrid = useMemo(() => {
    let result = validProducts.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.storeName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      const matchesPrice = getPrice(p.salePrices, selectedCurrency) <= maxPrice;
      return matchesSearch && matchesCat && matchesPrice;
    });

    result.sort((a, b) => {
      const pA = getPrice(a.salePrices, selectedCurrency);
      const pB = getPrice(b.salePrices, selectedCurrency);
      if (sortBy === "price-asc") return pA - pB;
      if (sortBy === "price-desc") return pB - pA;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

    return result;
  }, [validProducts, searchQuery, activeCategory, maxPrice, sortBy, selectedCurrency]);

  // Pagination
  const displayedProducts = filteredGrid.slice(0, displayLimit);
  const hasMore = filteredGrid.length > displayLimit;

  // Update Max Price slider automatically
  useEffect(() => {
    const highest = Math.max(...validProducts.map(p => getPrice(p.salePrices, selectedCurrency)));
    if (highest > 0) setMaxPrice(Math.ceil(highest));
  }, [validProducts, selectedCurrency]);


  // ==========================================================================
  // 🖱️ INTERACTION HANDLERS (CART & FAVS)
  // ==========================================================================
  
  const toggleFavorite = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const addToCart = useCallback((e: React.MouseEvent, product: MarketplaceProduct) => {
    e.stopPropagation();
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.cartQty >= product.quantity) { alert("Max stock reached."); return prev; }
        return prev.map(item => item.id === product.id ? { ...item, cartQty: item.cartQty + 1 } : item);
      }
      return [...prev, { ...product, cartQty: 1 }];
    });
    setIsCartOpen(true);
  }, []);

  const updateCartQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, Math.min(item.quantity, item.cartQty + delta));
        return { ...item, cartQty: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.id !== id));
  const cartTotal = cart.reduce((total, item) => total + (getPrice(item.salePrices, selectedCurrency) * item.cartQty), 0);
  const cartItemCount = cart.reduce((total, item) => total + item.cartQty, 0);

  // ==========================================================================
  // 🧩 UI SUB-COMPONENTS (DRY Principle)
  // ==========================================================================

  // --- PRODUCT CARD ---
  const ProductCard = ({ product }: { product: MarketplaceProduct }) => {
    const price = getPrice(product.salePrices, selectedCurrency);
    const isFav = favorites.has(product.id);

    return (
      <div 
        onClick={() => router.push(`/shop/${product.storeId}/product/${product.id}`)}
        className="group cursor-pointer bg-white dark:bg-slate-900 rounded-[24px] p-3 border border-slate-100 dark:border-slate-800/60 hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col h-full relative"
      >
        <button 
          onClick={(e) => toggleFavorite(e, product.id)}
          className="absolute top-5 right-5 z-10 w-9 h-9 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
        >
          <Heart className={`w-4 h-4 ${isFav ? "fill-red-500 text-red-500" : "text-slate-400 dark:text-slate-300 hover:text-red-400"}`} />
        </button>

        <div className="aspect-square w-full bg-slate-50 dark:bg-slate-950 rounded-[16px] mb-4 overflow-hidden flex-shrink-0 flex items-center justify-center">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <Package className="w-12 h-12 text-slate-300" />
          )}
        </div>

        <div className="flex flex-col flex-1 px-1">
          <div className="flex items-center gap-1.5 mb-2">
            <Store className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px] font-bold text-slate-500 uppercase truncate group-hover:text-indigo-600 transition-colors">
              {product.storeName}
            </span>
          </div>

          <h4 className="font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug mb-3 group-hover:text-indigo-600 transition-colors">
            {product.name}
          </h4>

          <div className="mt-auto flex items-end justify-between pt-2">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 truncate max-w-[120px]">{product.category}</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">
                <span className="text-xs text-indigo-600 dark:text-indigo-400 mr-1">{selectedCurrency}</span> 
                {price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
            
            <button 
              onClick={(e) => addToCart(e, product)}
              className="w-10 h-10 rounded-[12px] bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-95"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- HORIZONTAL SECTION ---
  const HorizontalSection = ({ title, icon: Icon, items }: { title: string, icon: any, items: MarketplaceProduct[] }) => {
    if (items.length === 0) return null;
    return (
      <section className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-black flex items-center gap-3 text-slate-900 dark:text-white">
            <Icon className="w-7 h-7 text-indigo-500" /> {title}
          </h2>
          <button onClick={() => document.getElementById("shop-grid")?.scrollIntoView({behavior: 'smooth'})} className="text-indigo-600 dark:text-indigo-400 font-bold text-sm hover:underline hidden sm:flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="flex overflow-x-auto gap-6 pb-8 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {items.map(p => (
            <div key={p.id} className="w-[240px] sm:w-[280px] flex-shrink-0">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </section>
    );
  };

  // ==========================================================================
  // 🖥️ MAIN RENDER
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-white font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      
      {/* ---------------------------------------------------------------------
          🌐 NAVBAR (STICKY, GLASSMORPHISM)
          --------------------------------------------------------------------- */}
      <nav className="fixed top-0 inset-x-0 z-40 backdrop-blur-2xl bg-white/80 dark:bg-slate-950/80 border-b border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-all">
        <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 rounded-lg">
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
              <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20">
                <Globe className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black tracking-tight hidden sm:block">Hantikaab</h1>
            </div>
          </div>

          <div className="hidden lg:flex flex-1 max-w-2xl mx-8">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); document.getElementById("shop-grid")?.scrollIntoView({ behavior: 'smooth' }); }}
                placeholder="Search products, brands, or stores..." 
                className="w-full bg-slate-100 dark:bg-slate-900 border border-transparent rounded-full py-3.5 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <select 
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2 sm:px-4 py-2.5 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer transition-colors"
            >
              {AVAILABLE_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <button onClick={() => setIsDarkMode(!isDarkMode)} className="hidden sm:flex w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors">
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <button onClick={() => { setActiveCategory("Favorites"); document.getElementById("shop-grid")?.scrollIntoView({ behavior: 'smooth' }); }} className="relative hidden sm:flex w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 items-center justify-center text-slate-600 dark:text-slate-300 hover:text-red-500 transition-colors">
              <Heart className="w-5 h-5" />
              {favorites.size > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-950">{favorites.size}</span>}
            </button>
            
            <button onClick={() => setIsCartOpen(true)} className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors">
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
              {cartItemCount > 0 && <span className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-indigo-600 text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-950 animate-bounce">{cartItemCount}</span>}
            </button>
          </div>
        </div>
      </nav>

      {/* ---------------------------------------------------------------------
          🛍️ CART DRAWER (SLIDE-OVER)
          --------------------------------------------------------------------- */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-950 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-xl font-black flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-indigo-600" /> Your Cart
              </h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 rounded-full transition-colors"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <ShoppingBag className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-lg font-bold text-slate-900 dark:text-white mb-2">Cart is empty</p>
                  <p className="text-sm text-center">Looks like you haven't added anything yet.</p>
                  <button onClick={() => setIsCartOpen(false)} className="mt-6 px-6 py-2 bg-indigo-50 text-indigo-600 font-bold rounded-lg hover:bg-indigo-100 transition-colors">Start Shopping</button>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4 items-center group">
                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-2xl overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-800">
                      <img src={item.imageUrl!} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm line-clamp-1 mb-1 text-slate-900 dark:text-white">{item.name}</h4>
                      <p className="text-indigo-600 font-black text-sm mb-2">{selectedCurrency} {getPrice(item.salePrices, selectedCurrency).toLocaleString()}</p>
                      
                      <div className="flex items-center gap-3">
                        <div className="flex items-center bg-slate-100 dark:bg-slate-900 rounded-lg p-1">
                          <button onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-600 dark:text-slate-400 shadow-sm"><Minus className="w-3 h-3" /></button>
                          <span className="w-8 text-center text-xs font-bold text-slate-900 dark:text-white">{item.cartQty}</span>
                          <button onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-600 dark:text-slate-400 shadow-sm"><Plus className="w-3 h-3" /></button>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

          {cart.length > 0 && (
              <div className="p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center mb-4 text-slate-900 dark:text-white">
                  <span className="text-slate-500 font-bold uppercase text-sm">Subtotal</span>
                  <span className="text-2xl font-black">{selectedCurrency} {cartTotal.toLocaleString()}</span>
                </div>
                <button 
                  onClick={() => {
                    // 1. Get the store ID of the first item in the cart
                    const primaryStoreId = cart[0].storeId;
                    
                    // 2. Save the cart to local storage so the checkout page can read it
                    localStorage.setItem(`hantikaab_cart_${primaryStoreId}`, JSON.stringify(
                      // Format it exactly how the checkout page expects: { id, name, price, cartQty, imageUrl }
                      cart.map(item => ({
                        id: item.id,
                        name: item.name,
                        price: getPrice(item.salePrices, selectedCurrency),
                        cartQty: item.cartQty,
                        imageUrl: item.imageUrl
                      }))
                    ));
                    
                    // 3. Navigate to the secure checkout page
                    router.push(`/shop/${primaryStoreId}/checkout`);
                  }}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-xl shadow-indigo-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  Secure Checkout <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------
          📱 MOBILE MENU DRAWER
          --------------------------------------------------------------------- */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="relative w-4/5 max-w-sm bg-white dark:bg-slate-950 h-full p-6 shadow-2xl animate-in slide-in-from-left">
            <button onClick={() => setIsMobileMenuOpen(false)} className="absolute top-6 right-6 p-2 bg-slate-100 dark:bg-slate-900 rounded-full"><X className="w-5 h-5" /></button>
            <h2 className="text-2xl font-black mb-8 flex items-center gap-2"><Menu/> Menu</h2>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
                <span className="font-bold">Dark Mode</span>
                <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 bg-white dark:bg-slate-800 shadow-sm rounded-lg">
                  {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
              </div>
              <div>
                <span className="font-bold block mb-3 uppercase tracking-wider text-slate-500 text-xs">Categories</span>
                <ul className="space-y-2">
                  <li onClick={() => { setActiveCategory("All"); setIsMobileMenuOpen(false); }} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl font-bold text-indigo-600">View All Products</li>
                  {validCategories.map(c => (
                    <li key={c} onClick={() => { setActiveCategory(c); setIsMobileMenuOpen(false); document.getElementById("shop-grid")?.scrollIntoView(); }} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl font-medium cursor-pointer">{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------
          🎨 4. HERO SECTION
          --------------------------------------------------------------------- */}
      <header className="pt-32 lg:pt-40 pb-16 px-4 sm:px-6 max-w-[100rem] mx-auto">
        <div className="relative bg-white dark:bg-slate-900 rounded-[2rem] md:rounded-[3rem] p-8 md:p-16 overflow-hidden shadow-xl border border-slate-100 dark:border-slate-800 text-center">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/10 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen pointer-events-none" />
          
          <div className="relative z-10 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 font-bold text-sm mb-6 shadow-sm border border-indigo-100 dark:border-indigo-800">
              <Sparkles className="w-4 h-4 fill-indigo-500" /> New Collection Live
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-slate-900 dark:text-white leading-[1.1] tracking-tight mb-6">
              The world's products,<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-blue-500">
                in one marketplace.
              </span>
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 mb-10 max-w-2xl mx-auto">
              Shop {validProducts.length > 0 ? validProducts.length : "thousands of"} verified products from merchants globally. Pure quality, delivered directly to you.
            </p>
            <button 
              onClick={() => document.getElementById("shop-grid")?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-500/20 hover:-translate-y-1 transition-all flex items-center gap-2 w-fit mx-auto"
            >
              Start Shopping <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ---------------------------------------------------------------------
          📦 5. DYNAMIC SECTIONS
          --------------------------------------------------------------------- */}
      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <>
          <HorizontalSection title="New Arrivals" icon={Sparkles} items={newArrivals} />
          <HorizontalSection title="Trending & Popular" icon={TrendingUp} items={popularProducts} />
          {topDynamicCategories.map(cat => (
            <HorizontalSection key={cat} title={`Top in ${cat}`} icon={Package} items={validProducts.filter(p => p.category === cat).slice(0, 10)} />
          ))}
        </>
      )}

      {/* ---------------------------------------------------------------------
          🛍️ 6. SHOP GRID (ALL PRODUCTS & FILTERS)
          --------------------------------------------------------------------- */}
      <section id="shop-grid" className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 py-16 mt-8 bg-white dark:bg-slate-950 rounded-t-[3rem] shadow-[0_-10px_40px_rgba(0,0,0,0.02)] border border-slate-100 dark:border-slate-900">
        <div className="flex flex-col md:flex-row gap-10">
          
          {/* --- SIDEBAR FILTERS --- */}
          <aside className="w-full md:w-64 flex-shrink-0 space-y-8 sticky top-28 h-fit">
            
            {/* Category Filter */}
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                <Filter className="w-4 h-4 text-indigo-500" /> Categories
              </h3>
              <div className="flex flex-col gap-1 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                <button 
                  onClick={() => setActiveCategory("All")}
                  className={`text-left px-3 py-2 rounded-xl text-sm font-bold transition-all ${activeCategory === "All" ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900"}`}
                >
                  All Products
                </button>
                <button 
                  onClick={() => setActiveCategory("Favorites")}
                  className={`text-left px-3 py-2 rounded-xl text-sm font-bold transition-all flex justify-between items-center ${activeCategory === "Favorites" ? "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900"}`}
                >
                  My Favorites {favorites.size > 0 && <span className="bg-red-500 text-white px-2 py-0.5 rounded-full text-[10px]">{favorites.size}</span>}
                </button>
                {validCategories.map(cat => (
                  <button 
                    key={cat} onClick={() => { setActiveCategory(cat); setDisplayLimit(12); }}
                    className={`text-left px-3 py-2 rounded-xl text-sm font-bold transition-all truncate ${activeCategory === cat ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            {/* Price Filter */}
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                Max Price
              </h3>
              <input 
                type="range" min="0" max={Math.max(...validProducts.map(p => getPrice(p.salePrices, selectedCurrency)), 1000)} step="5"
                value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-indigo-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between mt-3 text-sm font-bold text-slate-500 dark:text-slate-400">
                <span>0</span>
                <span className="text-indigo-600 dark:text-indigo-400">{selectedCurrency} {maxPrice.toLocaleString()}</span>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            {/* Sort Filter */}
            <div>
               <h3 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                Sort By
              </h3>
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

          {/* --- MAIN GRID --- */}
          <div className="flex-1">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                {activeCategory === "Favorites" ? "Saved Items" : activeCategory !== "All" ? activeCategory : "All Collection"}
              </h3>
              <span className="text-sm font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 px-4 py-1.5 rounded-xl">
                {filteredGrid.length} items
              </span>
            </div>

            {/* If Favorites selected but empty */}
            {activeCategory === "Favorites" && favorites.size === 0 ? (
               <div className="text-center py-24 bg-slate-50 dark:bg-slate-900/50 rounded-[32px] border border-slate-100 dark:border-slate-800">
                <Heart className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                <h3 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">No Favorites Yet</h3>
                <p className="text-slate-500 mb-6">Click the heart icon on any product to save it here.</p>
                <button onClick={() => setActiveCategory("All")} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">Browse Products</button>
              </div>
            ) : filteredGrid.length === 0 ? (
              <div className="text-center py-24 bg-slate-50 dark:bg-slate-900/50 rounded-[32px] border border-slate-100 dark:border-slate-800">
                <Search className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                <h3 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">No items found</h3>
                <p className="text-slate-500 mb-6">We couldn't find anything matching your filters.</p>
                <button onClick={() => { setActiveCategory("All"); setSearchQuery(""); setMaxPrice(100000); }} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">Clear All Filters</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {displayedProducts.map(product => (
                    // Hide if Favorites view and not in Favs
                    (activeCategory !== "Favorites" || favorites.has(product.id)) && (
                      <ProductCard key={product.id} product={product} />
                    )
                  ))}
                </div>

                {hasMore && activeCategory !== "Favorites" && (
                  <div className="mt-16 flex justify-center">
                    <button 
                      onClick={() => setDisplayLimit(prev => prev + 12)}
                      className="px-12 py-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-black rounded-2xl hover:border-indigo-600 dark:hover:border-indigo-500 hover:text-indigo-600 transition-all shadow-sm active:scale-95 flex items-center gap-2"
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

      {/* ---------------------------------------------------------------------
          📢 7. TRUST & NEWSLETTER
          --------------------------------------------------------------------- */}
      <section className="bg-indigo-600 text-white py-20 border-t border-slate-200 dark:border-slate-900">
        <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 text-center">
            <div className="p-6 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20">
              <ShieldCheck className="w-12 h-12 mx-auto mb-4 text-indigo-200" />
              <h3 className="font-black text-xl mb-2">Secure Buying</h3>
              <p className="text-indigo-100">Every transaction is protected and verified by Hantikaab.</p>
            </div>
            <div className="p-6 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20">
              <Globe className="w-12 h-12 mx-auto mb-4 text-indigo-200" />
              <h3 className="font-black text-xl mb-2">Global Access</h3>
              <p className="text-indigo-100">Shop from top-rated stores in over 5 different countries instantly.</p>
            </div>
            <div className="p-6 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20">
              <Truck className="w-12 h-12 mx-auto mb-4 text-indigo-200" />
              <h3 className="font-black text-xl mb-2">Direct Fulfillment</h3>
              <p className="text-indigo-100">Merchants ship authentic items directly to your door.</p>
            </div>
          </div>

          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-3xl font-black mb-4">Join the Insider List</h3>
            <p className="text-indigo-200 mb-8">Get notified about exclusive discounts, new global sellers, and secret sales.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                <input 
                  type="email" placeholder="Your email address" 
                  className="w-full bg-white/10 border border-white/20 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-white focus:bg-white/20 text-white placeholder:text-indigo-300 transition-all font-medium"
                />
              </div>
              <button className="bg-white text-indigo-900 hover:bg-slate-100 font-black px-8 py-4 rounded-2xl transition-all shadow-xl hover:-translate-y-1">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------------
          🦶 8. FOOTER
          --------------------------------------------------------------------- */}
      <footer className="bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 py-16">
        <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-12">
            <div className="col-span-2 lg:col-span-2 pr-0 lg:pr-12">
              <h3 className="text-slate-900 dark:text-white font-black text-2xl flex items-center gap-2 mb-6">
                <Globe className="w-6 h-6 text-indigo-600"/> Hantikaab
              </h3>
              <p className="mb-8 leading-relaxed font-medium">
                The ultimate marketplace connecting modern merchants with global buyers. Experience seamless shopping without borders.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"><Facebook className="w-4 h-4" /></a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"><Twitter className="w-4 h-4" /></a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"><Instagram className="w-4 h-4" /></a>
              </div>
            </div>
            <div>
              <h4 className="text-slate-900 dark:text-white font-black mb-6 uppercase tracking-wider text-sm">Shop</h4>
              <ul className="space-y-4 font-medium text-sm">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">All Products</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Trending</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Categories</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Deals</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-slate-900 dark:text-white font-black mb-6 uppercase tracking-wider text-sm">Merchants</h4>
              <ul className="space-y-4 font-medium text-sm">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Open a Store</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">POS Login</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Resources</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-slate-900 dark:text-white font-black mb-6 uppercase tracking-wider text-sm">Support</h4>
              <ul className="space-y-4 font-medium text-sm">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Shipping Info</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Returns</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium">
            <p>&copy; {new Date().getFullYear()} Hantikaab Global. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}