"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, ShoppingBag, Minus, Plus, ShieldCheck, Truck, 
  MessageCircle, Star, Share2, Heart, CheckCircle2, Store, 
  Globe, ChevronRight, Package, Sun, Moon
} from "lucide-react";

// ============================================================================
// 📦 TYPES & INTERFACES
// ============================================================================
interface StoreData {
  id: string;
  name: string;
  phone: string;
  address: string;
  primaryCurrency: string;
  logoUrl?: string;
}

interface ProductOption {
  name: string;
  values: string[];
}

interface ProductData {
  id: string;
  name: string;
  description: string;
  category: string;
  quantity: number;
  salePrices: Record<string, number>;
  imageUrl: string | null;
  images?: string[]; // Support for multiple gallery images
  options: ProductOption[];
}

// ============================================================================
// 🚀 MAIN COMPONENT
// ============================================================================
export default function SuperModernProductPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;
  const productId = params.productId as string;

  // --- Data State ---
  const [product, setProduct] = useState<ProductData | null>(null);
  const [store, setStore] = useState<StoreData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // --- UI State ---
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mainImage, setMainImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [isFav, setIsFav] = useState(false);

  // ==========================================================================
  // 🌓 THEME HANDLER
  // ==========================================================================
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDarkMode]);

  // ==========================================================================
  // 🔄 FETCH DATA
  // ==========================================================================
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const res = await fetch(`/api/shop?storeId=${storeId}`);
        const data = await res.json();
        
        if (data.store) setStore(data.store);
        
        if (data.products) {
          const foundProduct = data.products.find((p: any) => p.id === productId);
          if (foundProduct) {
            setProduct(foundProduct);
            
            // Set initial main image
            if (foundProduct.imageUrl) setMainImage(foundProduct.imageUrl);
            else if (foundProduct.images && foundProduct.images.length > 0) setMainImage(foundProduct.images[0]);

            // Auto-select first value for every variant option
            if (foundProduct.options && foundProduct.options.length > 0) {
              const initialVariants: Record<string, string> = {};
              foundProduct.options.forEach((opt: ProductOption) => {
                if (opt.values && opt.values.length > 0) {
                  initialVariants[opt.name] = opt.values[0];
                }
              });
              setSelectedVariants(initialVariants);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching product", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (storeId && productId) fetchProductDetails();
  }, [storeId, productId]);

  // ==========================================================================
  // 🧮 COMPUTED VALUES
  // ==========================================================================
  const currency = store?.primaryCurrency || "USD";
  const price = product?.salePrices?.[currency] || 0;
  const isOutOfStock = (product?.quantity || 0) <= 0;

  // Build the Gallery Array safely
  const gallery = useMemo(() => {
    if (!product) return [];
    const imgs: string[] = [];
    if (product.imageUrl) imgs.push(product.imageUrl);
    if (product.images && Array.isArray(product.images)) {
      product.images.forEach(img => { if (!imgs.includes(img)) imgs.push(img); });
    }
    return imgs;
  }, [product]);

  // ==========================================================================
  // 💬 WHATSAPP CHECKOUT LOGIC
  // ==========================================================================
  const handleWhatsAppCheckout = () => {
    if (!store || !product) return;

    // 1. Clean the phone number (remove spaces, dashes)
    const phoneNum = store.phone.replace(/[^0-9+]/g, '');
    
    // 2. Format Selected Variants (e.g., "Size: M, Color: Red")
    const variantsText = Object.entries(selectedVariants)
      .map(([key, val]) => `${key}: ${val}`)
      .join(', ');

    // 3. Calculate Total
    const total = price * quantity;

    // 4. Construct the Message Template
    const message = `Hello ${store.name} 👋\n\nI am interested in purchasing this item from your online store:\n\n🛍️ *Item:* ${product.name}\n${variantsText ? `🏷️ *Variants:* ${variantsText}\n` : ''}📦 *Quantity:* ${quantity}\n💰 *Total Price:* ${currency} ${total.toLocaleString()}\n\nIs this currently available for delivery?`;

    // 5. Open WhatsApp API
    const whatsappUrl = `https://wa.me/${phoneNum}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleVariantSelect = (optionName: string, value: string) => {
    setSelectedVariants(prev => ({ ...prev, [optionName]: value }));
  };

  // ==========================================================================
  // 🎨 LOADING & ERROR STATES
  // ==========================================================================
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-sm animate-pulse">Loading Product...</p>
      </div>
    );
  }

  if (!product || !store) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center text-center px-4">
        <Package className="w-20 h-20 text-slate-300 dark:text-slate-700 mb-6" />
        <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Product Not Found</h2>
        <p className="text-slate-500 mb-8 max-w-md">The item you are looking for might have been removed or is no longer available.</p>
        <button onClick={() => router.back()} className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">
          Return to Store
        </button>
      </div>
    );
  }

  // ==========================================================================
  // 🖥️ MAIN UI RENDER
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-slate-50 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300 pb-24">
      
      {/* --- 1. NAVBAR --- */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Shop
          </button>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* --- 2. BREADCRUMBS --- */}
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
          <span className="hover:text-indigo-600 cursor-pointer" onClick={() => router.push(`/shop/${storeId}`)}>{store.name}</span>
          <ChevronRight className="w-4 h-4" />
          <span className="hover:text-indigo-600 cursor-pointer">{product.category}</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-slate-900 dark:text-white font-bold truncate max-w-[200px]">{product.name}</span>
        </div>
      </div>

      {/* --- 3. MAIN PRODUCT AREA --- */}
      <main className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-4 sm:p-8 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
            
            {/* LEFT: IMAGE GALLERY */}
            <div className="flex flex-col gap-4">
              {/* Main Image */}
              <div className="relative aspect-square w-full bg-slate-50 dark:bg-slate-950 rounded-[2rem] flex items-center justify-center p-8 overflow-hidden border border-slate-100 dark:border-slate-800/50">
                {/* Decorative background glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-purple-500/5 pointer-events-none" />
                
                {mainImage ? (
                  <img 
                    src={mainImage} 
                    alt={product.name} 
                    className="relative z-10 w-full h-full object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-700 ease-out" 
                  />
                ) : (
                  <Package className="relative z-10 w-32 h-32 text-slate-300 dark:text-slate-700" />
                )}

                {/* Wishlist Heart */}
                <button 
                  onClick={() => setIsFav(!isFav)}
                  className="absolute top-6 right-6 z-20 w-12 h-12 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all"
                >
                  <Heart className={`w-6 h-6 ${isFav ? "fill-red-500 text-red-500" : "text-slate-400"}`} />
                </button>
              </div>

              {/* Thumbnails (Only show if multiple images exist) */}
              {gallery.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                  {gallery.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setMainImage(img)}
                      className={`relative w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition-all ${mainImage === img ? "border-indigo-600 shadow-md" : "border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100"}`}
                    >
                      <img src={img} className="w-full h-full object-cover bg-slate-50 dark:bg-slate-950" alt={`Thumbnail ${idx}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: PRODUCT DETAILS */}
            <div className="flex flex-col justify-center">
              
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest border border-indigo-100 dark:border-indigo-800/50">
                  {product.category}
                </span>
                {isOutOfStock ? (
                  <span className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest">
                    Sold Out
                  </span>
                ) : (
                  <span className="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> In Stock ({product.quantity})
                  </span>
                )}
              </div>

              {/* Title & Price */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.1] mb-4 text-slate-900 dark:text-white">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 mb-8">
                <p className="text-4xl font-black text-indigo-600 dark:text-indigo-400">
                  {currency} {price.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                </p>
                {/* Dummy Ratings */}
                <div className="flex items-center gap-1 pl-4 border-l border-slate-200 dark:border-slate-800">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold text-slate-900 dark:text-white">4.8</span>
                  <span className="text-slate-500 text-sm">(124)</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-lg text-slate-600 dark:text-slate-400 mb-10 leading-relaxed">
                {product.description || "No description provided. Please contact the store directly via WhatsApp for more details regarding this product."}
              </p>

              {/* --- VARIANTS (Dynamic) --- */}
              {product.options && product.options.length > 0 && (
                <div className="space-y-6 mb-10">
                  {product.options.map(option => (
                    <div key={option.name}>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-sm">{option.name}</span>
                        <span className="text-indigo-600 font-bold text-sm">{selectedVariants[option.name]}</span>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {option.values.map(val => {
                          const isSelected = selectedVariants[option.name] === val;
                          return (
                            <button
                              key={val}
                              onClick={() => handleVariantSelect(option.name, val)}
                              className={`px-6 py-3 rounded-xl font-bold text-sm transition-all border-2 ${
                                isSelected 
                                  ? "border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" 
                                  : "border-slate-200 dark:border-slate-700 bg-transparent text-slate-700 dark:text-slate-300 hover:border-indigo-400"
                              }`}
                            >
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <hr className="border-slate-200 dark:border-slate-800 mb-10" />

              {/* --- ACTION AREA (Qty + WhatsApp) --- */}
              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                
                {/* Quantity Selector */}
                <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 rounded-2xl p-2 w-full sm:w-40 border border-slate-200 dark:border-slate-800">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-12 h-12 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded-xl transition shadow-sm bg-white dark:bg-slate-900"
                  >
                    <Minus className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                  </button>
                  <span className="font-black text-xl text-slate-900 dark:text-white">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                    className="w-12 h-12 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded-xl transition shadow-sm bg-white dark:bg-slate-900"
                  >
                    <Plus className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                  </button>
                </div>

                {/* WhatsApp Buy Button */}
                <button 
                  onClick={handleWhatsAppCheckout}
                  disabled={isOutOfStock}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-lg transition-all active:scale-95 ${
                    isOutOfStock 
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed" 
                      : "bg-[#25D366] hover:bg-[#128C7E] text-white shadow-xl shadow-[#25D366]/30"
                  }`}
                >
                  {isOutOfStock ? (
                    <>Sold Out</>
                  ) : (
                    <>
                      <MessageCircle className="w-6 h-6 fill-current" /> Buy via WhatsApp
                    </>
                  )}
                </button>
              </div>

              {/* --- STORE INFO CARD --- */}
              <div className="bg-slate-50 dark:bg-slate-950/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 flex items-center justify-between group cursor-pointer hover:border-indigo-200 dark:hover:border-indigo-900/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center shadow-sm">
                    <Store className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Sold By</p>
                    <h4 className="font-bold text-slate-900 dark:text-white text-lg">{store.name}</h4>
                  </div>
                </div>
                <button onClick={() => router.push(`/shop/${storeId}`)} className="px-5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:text-indigo-600 transition-colors">
                  View Store
                </button>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* --- 4. TRUST BADGES --- */}
      <section className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="w-12 h-12 bg-green-50 dark:bg-green-900/30 text-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-1">Direct from Merchant</h4>
              <p className="text-sm text-slate-500">100% authentic items.</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-1">Instant Negotiation</h4>
              <p className="text-sm text-slate-500">Chat & buy directly via WhatsApp.</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/30 text-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-1">Store Delivery</h4>
              <p className="text-sm text-slate-500">Arranged safely with the seller.</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}