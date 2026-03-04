"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ShoppingCart, Search, Menu, X, Package, ArrowRight, 
  Filter, Grid, List as ListIcon, ChevronRight, Check, 
  Star, Minus, Plus, Trash2, Heart, Instagram, Facebook, Twitter, Mail
} from "lucide-react";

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

interface CartItem extends Product {
  cartQuantity: number;
}

// ============================================================================
// 🚀 MAIN PAGE COMPONENT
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar

  // --- State: Filters & Search ---
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "price-low" | "price-high" | "name">("newest");
  const [priceRange, setPriceRange] = useState<number>(5000); // Dummy max price limit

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
          
          // Auto-set initial max price for the slider based on the most expensive item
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
  // 🧮 MEMOIZED FILTERING & SORTING
  // ==========================================================================
  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(products.map(p => p.category)))];
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    if (!store) return [];
    const currency = store.primaryCurrency;

    let result = [...products];

    // 1. Search Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => p.searchName?.includes(q) || p.name.toLowerCase().includes(q));
    }

    // 2. Category Filter
    if (activeCategory !== "All") {
      result = result.filter(p => p.category === activeCategory);
    }

    // 3. Price Filter
    result = result.filter(p => (p.salePrices[currency] || 0) <= priceRange);

    // 4. Sorting
    result.sort((a, b) => {
      const priceA = a.salePrices[currency] || 0;
      const priceB = b.salePrices[currency] || 0;

      if (sortBy === "price-low") return priceA - priceB;
      if (sortBy === "price-high") return priceB - priceA;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0; // "newest" defaults to original order for now
    });

    return result;
  }, [products, searchQuery, activeCategory, sortBy, priceRange, store]);

  // ==========================================================================
  // 🛒 CART HANDLERS
  // ==========================================================================
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.cartQuantity >= product.quantity) {
          alert("Cannot add more than available stock.");
          return prev;
        }
        return prev.map(item => item.id === product.id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item);
      }
      return [...prev, { ...product, cartQuantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, Math.min(item.quantity, item.cartQuantity + delta));
        return { ...item, cartQuantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartTotal = useMemo(() => {
    if (!store) return 0;
    return cart.reduce((total, item) => total + ((item.salePrices[store.primaryCurrency] || 0) * item.cartQuantity), 0);
  }, [cart, store]);

  // ==========================================================================
  // 🎨 RENDERERS (LOADING & ERRORS)
  // ==========================================================================
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium tracking-widest uppercase text-sm animate-pulse">Loading Storefront...</p>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-500 bg-slate-50">
        <Package className="w-16 h-16 mb-4 text-slate-300" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Store Not Found</h2>
        <p>This store might be closed or the link is invalid.</p>
      </div>
    );
  }

  const currencySymbol = store.primaryCurrency;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-slate-50 font-sans selection:bg-blue-500 selection:text-white">
      
      {/* =====================================================================
          🌐 NAVBAR (GLASSMORPHISM)
          ===================================================================== */}
      <nav className="fixed top-0 inset-x-0 z-40 backdrop-blur-xl bg-white/70 dark:bg-slate-950/70 border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo & Mobile Menu Toggle */}
            <div className="flex items-center gap-4">
              <button 
                className="lg:hidden p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                <Menu className="w-6 h-6" />
              </button>
              
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
                {store.logoUrl ? (
                  <img src={store.logoUrl} alt={store.name} className="w-10 h-10 rounded-xl object-cover shadow-sm" />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-500/20">
                    {store.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-xl font-black tracking-tight hidden sm:block">{store.name}</span>
              </div>
            </div>

            {/* Desktop Global Search */}
            <div className="hidden lg:flex flex-1 max-w-2xl mx-12">
              <div className="relative w-full group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products, categories..." 
                  className="w-full bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-full py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                />
              </div>
            </div>

            {/* Actions (Cart & User) */}
            <div className="flex items-center gap-2 sm:gap-4">
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all"
              >
                <ShoppingCart className="w-6 h-6" />
                {cart.length > 0 && (
                  <span className="absolute top-0 right-0 w-5 h-5 bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-950 animate-in pop-in zoom-in">
                    {cart.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Search Bar (Expands below navbar) */}
        <div className="lg:hidden px-4 pb-4">
          <div className="relative w-full group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..." 
              className="w-full bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-full py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>
      </nav>

      {/* =====================================================================
          🛍️ CART DRAWER (SLIDE OVER)
          ===================================================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsCartOpen(false)}
          />
          
          {/* Drawer */}
          <div className="relative w-full max-w-md bg-white dark:bg-slate-950 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 ease-out">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-xl font-black flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-blue-600" /> Your Cart
              </h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <ShoppingCart className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-lg font-medium">Your cart is empty.</p>
                  <button onClick={() => setIsCartOpen(false)} className="mt-6 text-blue-600 font-bold hover:underline">Continue Shopping</button>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4 items-center group">
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-2xl overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-800">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Package className="w-8 h-8 text-slate-300" /></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm line-clamp-1 mb-1">{item.name}</h4>
                      <p className="text-blue-600 font-bold text-sm mb-2">{currencySymbol} {(item.salePrices[currencySymbol] || 0).toLocaleString()}</p>
                      
                      <div className="flex items-center gap-3">
                        <div className="flex items-center bg-slate-100 dark:bg-slate-900 rounded-lg p-1">
                          <button onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-400"><Minus className="w-3 h-3" /></button>
                          <span className="w-8 text-center text-xs font-bold">{item.cartQuantity}</span>
                          <button onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-400"><Plus className="w-3 h-3" /></button>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-slate-500 font-medium">Subtotal</span>
                  <span className="text-2xl font-black">{currencySymbol} {cartTotal.toLocaleString()}</span>
                </div>
               <button 
                  onClick={() => {
                    // 1. Format the cart and save it to local storage
                    localStorage.setItem(`hantikaab_cart_${storeId}`, JSON.stringify(
                      cart.map(item => ({
                        id: item.id,
                        name: item.name,
                        price: item.salePrices[store!.primaryCurrency] || 0,
                        cartQty: item.cartQuantity, // Map 'cartQuantity' to 'cartQty' for the checkout page
                        imageUrl: item.imageUrl
                      }))
                    ));
                    
                    // 2. Navigate to the secure checkout page
                    router.push(`/shop/${storeId}/checkout`);
                  }}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-xl shadow-blue-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          HERO SECTION
          ===================================================================== */}
      <header className="pt-32 lg:pt-40 pb-16 px-4 sm:px-6 lg:px-8 max-w-[90rem] mx-auto">
        <div className="relative bg-slate-900 dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-16 overflow-hidden shadow-2xl">
          {/* Decorative Background Elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/30 blur-[100px] rounded-full mix-blend-screen pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/30 blur-[100px] rounded-full mix-blend-screen pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-[1.1] mb-6">
              Welcome to <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                {store.name}
              </span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-8 max-w-xl leading-relaxed">
              {store.description || `Discover the finest collection of products curated just for you. Quality guaranteed.`}
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => document.getElementById("shop-section")?.scrollIntoView({ behavior: "smooth" })}
                className="px-8 py-4 bg-white text-slate-900 font-bold rounded-full hover:bg-slate-100 transition-colors shadow-lg"
              >
                Shop Now
              </button>
              <button className="px-8 py-4 bg-slate-800 text-white border border-slate-700 font-bold rounded-full hover:bg-slate-700 transition-colors">
                View Offers
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MAIN LAYOUT (SIDEBAR + PRODUCT GRID)
          ===================================================================== */}
      <main id="shop-section" className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 pb-24 flex flex-col lg:flex-row gap-10">
        
        {/* --- LEFT SIDEBAR (FILTERS) --- */}
        <aside className="hidden lg:block w-72 flex-shrink-0">
          <div className="sticky top-28 space-y-8">
            
            {/* Categories */}
            <div>
              <h3 className="text-lg font-black mb-4 flex items-center gap-2 uppercase tracking-wider text-slate-900 dark:text-white">
                <Filter className="w-5 h-5" /> Categories
              </h3>
              <ul className="space-y-2">
                {categories.map(cat => {
                  const count = cat === "All" ? products.length : products.filter(p => p.category === cat).length;
                  const isActive = activeCategory === cat;
                  return (
                    <li key={cat}>
                      <button 
                        onClick={() => setActiveCategory(cat)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                          isActive 
                            ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" 
                            : "bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
                        }`}
                      >
                        {cat}
                        <span className={`px-2 py-0.5 rounded-full text-xs ${isActive ? "bg-white/20" : "bg-slate-200 dark:bg-slate-800"}`}>
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Price Filter */}
            <div>
              <h3 className="text-lg font-black mb-4 uppercase tracking-wider text-slate-900 dark:text-white">Max Price</h3>
              <div className="px-2">
                <input 
                  type="range" 
                  min="0" 
                  max={Math.max(...products.map(p => p.salePrices[currencySymbol] || 0), 1000)} 
                  step="10"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-800"
                />
                <div className="flex justify-between mt-3 text-sm font-bold text-slate-500">
                  <span>{currencySymbol} 0</span>
                  <span className="text-blue-600 dark:text-blue-400">{currencySymbol} {priceRange.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Featured Product Banner (Upsell in sidebar) */}
            <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden group cursor-pointer">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform group-hover:scale-150 transition-transform duration-700" />
              <Star className="w-8 h-8 text-yellow-300 mb-4 fill-yellow-300" />
              <h4 className="font-black text-xl mb-2">Deal of the Day</h4>
              <p className="text-sm text-purple-100 mb-4 opacity-90">Get special discounts on our premium collection.</p>
              <button className="flex items-center gap-2 text-sm font-bold bg-white text-indigo-600 px-4 py-2 rounded-full hover:bg-indigo-50 transition-colors">
                View Deal <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </aside>

        {/* --- RIGHT CONTENT (PRODUCTS) --- */}
        <div className="flex-1">
          
          {/* Content Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <p className="text-slate-500 font-medium">
              Showing <span className="font-bold text-slate-900 dark:text-white">{filteredAndSortedProducts.length}</span> results
            </p>
            
            <div className="flex items-center gap-4">
              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-500 hidden sm:block">Sort by:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>

              {/* View Toggles */}
              <div className="hidden sm:flex bg-slate-100 dark:bg-slate-950 rounded-xl p-1 border border-slate-200 dark:border-slate-800">
                <button 
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white dark:bg-slate-800 shadow-sm text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-white dark:bg-slate-800 shadow-sm text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
                >
                  <ListIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid / List */}
          {filteredAndSortedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem]">
              <Package className="w-16 h-16 text-slate-300 mb-4" />
              <h3 className="text-2xl font-black mb-2">No products found</h3>
              <p className="text-slate-500 max-w-sm mb-6">We couldn't find anything matching your current filters. Try adjusting your search or categories.</p>
              <button 
                onClick={() => { setSearchQuery(""); setActiveCategory("All"); setPriceRange(999999); }}
                className="px-6 py-3 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}>
              {filteredAndSortedProducts.map(product => {
                const price = product.salePrices[currencySymbol] || 0;
                const isOutOfStock = product.quantity <= 0;

                return (
                  <div 
                    key={product.id} 
                    className={`group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800 hover:border-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 overflow-hidden relative ${viewMode === "list" ? "flex flex-row items-center p-4 gap-6" : "flex flex-col p-4"}`}
                  >
                    {/* Image Container */}
                    <div 
                      onClick={() => router.push(`/shop/${storeId}/product/${product.id}`)}
                      className={`relative bg-slate-100 dark:bg-slate-950 rounded-2xl overflow-hidden cursor-pointer group-hover:bg-blue-50 dark:group-hover:bg-slate-800 transition-colors flex-shrink-0 ${viewMode === "list" ? "w-40 h-40" : "aspect-square w-full mb-5"}`}
                    >
                      {product.imageUrl ? (
                        <img 
                          src={product.imageUrl} 
                          alt={product.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-12 h-12 text-slate-300 dark:text-slate-700 group-hover:text-blue-300 transition-colors" />
                        </div>
                      )}
                      
                      {/* Tags */}
                      <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {isOutOfStock && (
                          <span className="bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">Sold Out</span>
                        )}
                        {/* Example New Tag (Logic can be added) */}
                        <span className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">New</span>
                      </div>

                      {/* Quick Wishlist Action */}
                      <button className="absolute top-3 right-3 w-8 h-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-white transition-all opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 duration-300">
                        <Heart className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className={`flex flex-col ${viewMode === "list" ? "flex-1" : "flex-1 justify-between"}`}>
                      <div>
                        <p className="text-[11px] font-black text-blue-600 uppercase tracking-widest mb-1.5">{product.category}</p>
                        <h3 
                          onClick={() => router.push(`/shop/${storeId}/product/${product.id}`)}
                          className={`font-bold cursor-pointer hover:text-blue-600 transition-colors ${viewMode === "list" ? "text-xl mb-2" : "text-lg mb-1 line-clamp-2"}`}
                        >
                          {product.name}
                        </h3>
                        {viewMode === "list" && (
                          <p className="text-slate-500 text-sm line-clamp-2 mb-4">{product.description || "No description provided."}</p>
                        )}
                      </div>

                      <div className={`flex items-center justify-between mt-4 ${viewMode === "list" ? "mt-auto" : ""}`}>
                        <div className="flex flex-col">
                          <span className="text-xs text-slate-400 font-medium line-through">{currencySymbol} {(price * 1.2).toLocaleString()}</span> {/* Dummy old price for effect */}
                          <span className="text-xl font-black text-slate-900 dark:text-white">
                            {currencySymbol} {price.toLocaleString()}
                          </span>
                        </div>
                        
                        <button 
                          onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                          disabled={isOutOfStock}
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                            isOutOfStock 
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-400" 
                              : "bg-slate-900 hover:bg-blue-600 text-white shadow-lg hover:shadow-blue-500/30"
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

      {/* =====================================================================
          FOOTER
          ===================================================================== */}
      <footer className="bg-slate-950 text-slate-400 py-16 lg:py-24 border-t border-slate-900">
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
            
            {/* Store Info */}
            <div className="lg:col-span-1">
              <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                {store.logoUrl && <img src={store.logoUrl} className="w-8 h-8 rounded-lg" alt="logo" />}
                {store.name}
              </h2>
              <p className="mb-6 text-sm leading-relaxed">{store.description || "Delivering excellence to your doorstep. Browse our premium selection today."}</p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all"><Facebook className="w-4 h-4" /></a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all"><Instagram className="w-4 h-4" /></a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-blue-400 hover:text-white transition-all"><Twitter className="w-4 h-4" /></a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-white font-bold uppercase tracking-wider text-sm mb-6">Shop</h3>
              <ul className="space-y-4 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">All Products</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">New Arrivals</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Special Offers</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Gift Cards</a></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-white font-bold uppercase tracking-wider text-sm mb-6">Support</h3>
              <ul className="space-y-4 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Shipping & Returns</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="text-white font-bold uppercase tracking-wider text-sm mb-6">Stay in the Loop</h3>
              <p className="text-sm mb-4">Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.</p>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl py-3 transition-colors">
                  Subscribe
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
            <p>&copy; {new Date().getFullYear()} {store.name}. All rights reserved.</p>
            <div className="flex gap-6">
              <span>Powered by <strong className="text-white">HantiKaab</strong></span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}