"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, Minus, Plus, ShieldCheck, Truck, Star, 
  Heart, CheckCircle2, Store, Package, ShoppingBag, 
  ChevronRight, ThumbsUp, MessageSquare, Share2, 
  Maximize2, X, ChevronLeft, Copy
} from "lucide-react";

// Import unified components (Adjust paths if necessary)
import SmartHeader from "../../../../../components/SmartHeader";
import SmartFooter from "../../../../../components/SmartFooter";
import CartDrawer from "../../../../../components/CartDrawer";

// ============================================================================
// 📦 TYPES
// ============================================================================
interface StoreData { id: string; name: string; phone: string; address: string; primaryCurrency: string; logoUrl?: string; }
interface ProductOption { name: string; values: string[]; }
interface ProductData {
  id: string; storeId: string; name: string; description: string; category: string; quantity: number;
  salePrices: Record<string, number>; imageUrl: string | null; images?: string[]; options: ProductOption[];
}
interface CartItem extends ProductData { cartQty: number; }
interface ReviewData {
  id?: string; productId: string; storeId: string; userName: string; rating: number; comment: string; createdAt?: any;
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

export default function ModernProductPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;
  const productId = params.productId as string;

  // --- Data State ---
  const [product, setProduct] = useState<ProductData | null>(null);
  const [store, setStore] = useState<StoreData | null>(null);
  const [crossSellProducts, setCrossSellProducts] = useState<ProductData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- Reviews State ---
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [reviewForm, setReviewForm] = useState({ userName: "", rating: 5, comment: "" });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // --- UI State ---
  const [mainImage, setMainImage] = useState<string | null>(null);
  const [zoomStyle, setZoomStyle] = useState({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenIndex, setFullscreenIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [isFav, setIsFav] = useState(false);
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "reviews">("desc");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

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
            setMainImage(foundProduct.imageUrl || (foundProduct.images?.[0] || null));

            // Auto-select first variant
            if (foundProduct.options?.length > 0) {
              const initialVariants: Record<string, string> = {};
              foundProduct.options.forEach((opt: ProductOption) => {
                if (opt.values?.length > 0) initialVariants[opt.name] = opt.values[0];
              });
              setSelectedVariants(initialVariants);
            }

            // Mock Cross-sell products
            setCrossSellProducts(data.products.filter((p: any) => p.id !== productId).slice(0, 5));
          }
        }
      } catch (error) { console.error("Error fetching product:", error); } 
      finally { setIsLoading(false); }
    };

    const fetchReviews = async () => {
      try {
        const res = await fetch(`/api/reviews?productId=${productId}`);
        const data = await res.json();
        if (data.reviews) setReviews(data.reviews);
      } catch (error) { console.error("Error fetching reviews:", error); }
    };

    if (storeId && productId) {
      fetchProductDetails();
      fetchReviews();
    }
  }, [storeId, productId]);

  // ==========================================================================
  // 🧮 COMPUTED & ACTIONS
  // ==========================================================================
  const currency = store?.primaryCurrency || "USD";
  const price = getPrice(product?.salePrices, currency);
  const isOutOfStock = (product?.quantity || 0) <= 0;
  
  const gallery = useMemo(() => {
    if (!product) return [];
    const imgs: string[] = [];
    if (product.imageUrl) imgs.push(product.imageUrl);
    if (product.images) product.images.forEach(img => { if (!imgs.includes(img)) imgs.push(img); });
    return imgs;
  }, [product]);

  // Reviews Stats
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + Number(r.rating), 0) / reviews.length).toFixed(1) 
    : "0.0";

  // Share Handler
  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product?.name || "Product", url });
      } catch (err) { console.log("Share cancelled", err); }
    } else {
      navigator.clipboard.writeText(url);
      alert("Link copied to clipboard!");
    }
  };

  // Submit Review Handler
  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.userName || !reviewForm.comment) return;
    
    setIsSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          storeId,
          ...reviewForm
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        const newReviewObj = { 
          id: data.id, 
          productId, 
          storeId, 
          ...reviewForm, 
          createdAt: { _seconds: Math.floor(Date.now() / 1000) } // Mock timestamp for immediate UI update
        };
        setReviews([newReviewObj, ...reviews]);
        setReviewForm({ userName: "", rating: 5, comment: "" });
      }
    } catch (error) {
      console.error("Failed to submit review", error);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Formatting Date safely
  const formatDate = (timestamp: any) => {
    if (!timestamp) return "Just now";
    const date = new Date(timestamp._seconds ? timestamp._seconds * 1000 : timestamp);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Image Zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({ transformOrigin: `${x}% ${y}%`, transform: 'scale(2)' });
  };
  const handleMouseLeave = () => setZoomStyle({ transformOrigin: 'center center', transform: 'scale(1)' });

  // Fullscreen Handlers
  const openFullscreen = (index: number) => {
    setFullscreenIndex(index);
    setIsFullscreen(true);
  };
  const nextImage = () => setFullscreenIndex((prev) => (prev + 1) % gallery.length);
  const prevImage = () => setFullscreenIndex((prev) => (prev - 1 + gallery.length) % gallery.length);

  // Cart Handlers
  const handleAddToCart = () => {
    if (!product || isOutOfStock) return;
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, cartQty: item.cartQty + quantity } : item);
      return [...prev, { ...product, cartQty: quantity }];
    });
    setIsCartOpen(true);
  };
  const updateCartQty = (id: string, delta: number) => setCart(prev => prev.map(item => item.id === id ? { ...item, cartQty: Math.max(1, item.cartQty + delta) } : item));
  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.id !== id));
  const handleCheckout = () => {
    localStorage.setItem(`hantikaab_cart_${storeId}`, JSON.stringify(cart.map(i => ({ id: i.id, name: i.name, price: getPrice(i.salePrices, currency), cartQty: i.cartQty, imageUrl: i.imageUrl }))));
    router.push(`/shop/${storeId}/checkout`);
  };

  const cartItemCount = cart.reduce((acc, item) => acc + item.cartQty, 0);

  // ==========================================================================
  // 🎨 LOADING & ERROR
  // ==========================================================================
  if (isLoading) return <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#020617] flex justify-center items-center"><div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!product || !store) return <div className="min-h-screen flex items-center justify-center text-slate-500">Product Not Found.</div>;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-slate-50 font-sans selection:bg-indigo-500 selection:text-white">
      
      <SmartHeader mode="store" store={store} cartItemCount={cartItemCount} onOpenCart={() => setIsCartOpen(true)} />
      
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cartItems={cart.map(i => ({...i, price: i.salePrices[currency] || 0}))} currency={currency} onUpdateQty={updateCartQty} onRemoveItem={removeFromCart} onCheckout={handleCheckout} />

      {/* FULLSCREEN GALLERY OVERLAY */}
      {isFullscreen && gallery.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center">
          <button onClick={() => setIsFullscreen(false)} className="absolute top-6 right-6 text-white/70 hover:text-white p-2 bg-white/10 rounded-full transition-colors z-50">
            <X className="w-8 h-8" />
          </button>
          
          {gallery.length > 1 && (
            <button onClick={prevImage} className="absolute left-6 text-white/70 hover:text-white p-4 bg-white/10 rounded-full transition-colors z-50">
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          <img 
            src={gallery[fullscreenIndex]} 
            alt="Fullscreen" 
            className="max-w-[90vw] max-h-[90vh] object-contain transition-transform duration-300" 
          />

          {gallery.length > 1 && (
            <button onClick={nextImage} className="absolute right-6 text-white/70 hover:text-white p-4 bg-white/10 rounded-full transition-colors z-50">
              <ChevronRight className="w-8 h-8" />
            </button>
          )}

          {/* Bottom Thumbnails in Fullscreen */}
          {gallery.length > 1 && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 px-4 py-2 bg-black/50 rounded-2xl backdrop-blur-md">
              {gallery.map((img, idx) => (
                <button key={idx} onClick={() => setFullscreenIndex(idx)} className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${fullscreenIndex === idx ? "border-indigo-500 opacity-100" : "border-transparent opacity-50 hover:opacity-100"}`}>
                  <img src={img} className="w-full h-full object-cover" alt={`Thumb ${idx}`} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Increased padding-top to move the main content down further */}

   {/* Perfect padding to clear the SmartHeader without a massive gap */}
      <main className="flex-1 pt-26 md:pt-30 pb-24">
        
        {/* Breadcrumbs */}
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-medium overflow-x-auto scrollbar-hide">
            <span className="hover:text-indigo-600 cursor-pointer whitespace-nowrap" onClick={() => router.push(`/shop/${storeId}`)}>{store.name}</span>
            <ChevronRight className="w-4 h-4 flex-shrink-0" />
            <span className="hover:text-indigo-600 cursor-pointer whitespace-nowrap">{product.category}</span>
            <ChevronRight className="w-4 h-4 flex-shrink-0" />
            <span className="text-slate-900 dark:text-white font-bold truncate max-w-[200px]">{product.name}</span>
          </div>
        </div>

        {/* --- SPLIT LAYOUT (The E-commerce Core) --- */}
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-12 xl:gap-20 items-start">
            
            {/* LEFT: STICKY IMAGE GALLERY */}
            <div className="w-full lg:w-1/2 flex flex-col gap-4 lg:sticky lg:top-32 h-fit">
              {/* Main Image with Zoom */}
              <div 
                className="relative aspect-square w-full bg-white dark:bg-slate-900 rounded-[2rem] flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-800 cursor-zoom-in group"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                {mainImage ? (
                  <img 
                    src={mainImage} 
                    alt={product.name} 
                    className="w-full h-full object-contain transition-transform duration-200 ease-out" 
                    style={zoomStyle}
                  />
                ) : (
                  <Package className="w-32 h-32 text-slate-300 dark:text-slate-700" />
                )}

                {/* Floating Actions */}
                <div className="absolute top-6 right-6 flex flex-col gap-3 z-20">
                  <button onClick={() => setIsFav(!isFav)} className="w-12 h-12 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all">
                    <Heart className={`w-6 h-6 ${isFav ? "fill-red-500 text-red-500" : "text-slate-400 dark:text-slate-300"}`} />
                  </button>
                  <button onClick={handleShare} className="w-12 h-12 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all text-slate-500 dark:text-slate-300 hover:text-indigo-600">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Fullscreen Trigger */}
                {mainImage && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); openFullscreen(gallery.indexOf(mainImage) || 0); }} 
                    className="absolute bottom-6 right-6 w-12 h-12 bg-black/50 text-white backdrop-blur-md rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-20"
                  >
                    <Maximize2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Thumbnails - Enhanced Small Cards */}
              {gallery.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3 pb-2">
                  {gallery.map((img, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => setMainImage(img)}
                      className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all ${mainImage === img ? "border-indigo-600 shadow-md scale-95" : "border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100 hover:border-indigo-300"}`}
                    >
                      <img src={img} className="w-full h-full object-cover bg-white dark:bg-slate-900" alt={`Thumbnail ${idx}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: SCROLLING DETAILS (The Buy Box) */}
            <div className="w-full lg:w-1/2 flex flex-col">
              
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest">{product.category}</span>
                {isOutOfStock ? (
                  <span className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest">Sold Out</span>
                ) : (
                  <span className="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> In Stock</span>
                )}
              </div>

              {/* Title & Reviews Stats */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.1] mb-4 text-slate-900 dark:text-white">{product.name}</h1>
              <div className="flex items-center gap-2 mb-8">
                <div className="flex text-yellow-400">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} className={`w-5 h-5 ${star <= Math.round(Number(avgRating)) ? "fill-current" : "text-slate-300 dark:text-slate-700"}`} />
                  ))}
                </div>
                <span className="font-bold text-slate-900 dark:text-white ml-2">{avgRating}</span>
                <span 
                  className="text-slate-500 text-sm hover:text-indigo-600 cursor-pointer underline underline-offset-4"
                  onClick={() => setActiveTab("reviews")}
                >
                  ({reviews.length} Reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-end gap-4 mb-8 pb-8 border-b border-slate-200 dark:border-slate-800">
                <p className="text-5xl font-black text-indigo-600 dark:text-indigo-400">{currency} {price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                <p className="text-xl text-slate-400 line-through mb-1.5">{currency} {(price * 1.2).toLocaleString()}</p>
                <span className="text-sm font-bold text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-md mb-2 ml-2">Save 20%</span>
              </div>

              {/* Variants */}
              {product.options && product.options.length > 0 && (
                <div className="space-y-6 mb-8">
                  {product.options.map(option => (
                    <div key={option.name}>
                      <div className="flex justify-between mb-3"><span className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-sm">{option.name}</span><span className="text-indigo-600 font-bold text-sm">{selectedVariants[option.name]}</span></div>
                      <div className="flex flex-wrap gap-3">
                        {option.values.map(val => (
                          <button key={val} onClick={() => setSelectedVariants(prev => ({ ...prev, [option.name]: val }))}
                            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all border-2 ${selectedVariants[option.name] === val ? "border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400"}`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ACTION AREA */}
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <div className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-2xl p-2 w-full sm:w-40 border border-slate-200 dark:border-slate-800">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-12 h-12 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition text-slate-600 dark:text-slate-300"><Minus className="w-5 h-5" /></button>
                  <span className="font-black text-xl text-slate-900 dark:text-white">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))} className="w-12 h-12 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition text-slate-600 dark:text-slate-300"><Plus className="w-5 h-5" /></button>
                </div>
                <button 
                  onClick={handleAddToCart} disabled={isOutOfStock}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-lg transition-all active:scale-95 ${isOutOfStock ? "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-600/30"}`}
                >
                  <ShoppingBag className="w-6 h-6" /> {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </button>
              </div>

              {/* Trust & Store Box */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 mb-8 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center"><Store className="w-5 h-5 text-indigo-600" /></div>
                    <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">Sold By</p><h4 className="font-bold text-slate-900 dark:text-white">{store.name}</h4></div>
                  </div>
                  <button onClick={() => router.push(`/shop/${storeId}`)} className="text-sm font-bold text-indigo-600 hover:underline">Visit Store</button>
                </div>
                <hr className="border-slate-100 dark:border-slate-800" />
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400"><ShieldCheck className="w-5 h-5 text-green-500" /> Secure Payment</div>
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400"><Truck className="w-5 h-5 text-blue-500" /> Direct Delivery</div>
                </div>
              </div>
              
            </div>
          </div>
        </div>

        {/* --- TABS SECTION (Below Fold) --- */}
        <section className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 mt-24">
          <div className="border-b border-slate-200 dark:border-slate-800 flex gap-8 mb-8 overflow-x-auto scrollbar-hide">
            {[
              { id: "desc", label: "Description" },
              { id: "specs", label: "Specifications" },
              { id: "reviews", label: `Customer Reviews (${reviews.length})` }
            ].map(tab => (
              <button 
                key={tab.id} onClick={() => setActiveTab(tab.id as any)}
                className={`pb-4 text-lg font-bold transition-all whitespace-nowrap ${activeTab === tab.id ? "border-b-4 border-indigo-600 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 md:p-12 border border-slate-200 dark:border-slate-800 shadow-sm min-h-[300px]">
            {activeTab === "desc" && (
              <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                <p>{product.description || "Detailed description not provided by the merchant."}</p>
              </div>
            )}
            
            {activeTab === "specs" && (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
                 <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800"><span className="text-slate-500 font-medium">Category</span><span className="font-bold text-slate-900 dark:text-white">{product.category}</span></div>
                 <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800"><span className="text-slate-500 font-medium">Availability</span><span className="font-bold text-slate-900 dark:text-white">{product.quantity} in stock</span></div>
                 <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800"><span className="text-slate-500 font-medium">Brand</span><span className="font-bold text-slate-900 dark:text-white">Generic</span></div>
                 <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800"><span className="text-slate-500 font-medium">Condition</span><span className="font-bold text-slate-900 dark:text-white">New</span></div>
               </div>
            )}

            {activeTab === "reviews" && (
              <div className="flex flex-col lg:flex-row gap-12">
                
                {/* Review Stats & Form */}
                <div className="lg:w-1/3">
                  <div className="text-center mb-8 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl">
                    <h3 className="text-6xl font-black text-slate-900 dark:text-white mb-4">{avgRating}</h3>
                    <div className="flex justify-center text-yellow-400 mb-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star key={star} className={`w-6 h-6 ${star <= Math.round(Number(avgRating)) ? "fill-current" : "text-slate-300 dark:text-slate-600"}`} />
                      ))}
                    </div>
                    <p className="text-slate-500 font-medium">Based on {reviews.length} reviews</p>
                  </div>

                  <form onSubmit={submitReview} className="space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
                    <h4 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Write a Review</h4>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Your Name</label>
                      <input 
                        type="text" required 
                        value={reviewForm.userName} onChange={(e) => setReviewForm({...reviewForm, userName: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 outline-none transition" 
                        placeholder="John Doe" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Rating</label>
                      <select 
                        value={reviewForm.rating} onChange={(e) => setReviewForm({...reviewForm, rating: Number(e.target.value)})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 outline-none transition"
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                        <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                        <option value={3}>⭐⭐⭐ (3/5)</option>
                        <option value={2}>⭐⭐ (2/5)</option>
                        <option value={1}>⭐ (1/5)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Comment</label>
                      <textarea 
                        required rows={3}
                        value={reviewForm.comment} onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-600 outline-none transition resize-none" 
                        placeholder="What did you like or dislike?" 
                      />
                    </div>

                    <button 
                      type="submit" disabled={isSubmittingReview}
                      className={`w-full py-3 rounded-xl font-bold transition-all text-white ${isSubmittingReview ? "bg-indigo-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20"}`}
                    >
                      {isSubmittingReview ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                </div>

                {/* Read Reviews List */}
                <div className="lg:w-2/3 space-y-6 max-h-[600px] overflow-y-auto pr-2 scrollbar-hide">
                  {reviews.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">No reviews yet. Be the first to review!</div>
                  ) : (
                    reviews.map((review, idx) => (
                      <div key={review.id || idx} className="border-b border-slate-100 dark:border-slate-800 pb-6 last:border-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center font-bold text-indigo-600 uppercase">
                              {review.userName.substring(0, 2)}
                            </div>
                            <span className="font-bold text-slate-900 dark:text-white">{review.userName}</span>
                            <span className="text-xs text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Verified</span>
                          </div>
                          <span className="text-sm text-slate-400">{formatDate(review.createdAt)}</span>
                        </div>
                        <div className="flex text-yellow-400 mb-3">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star key={star} className={`w-4 h-4 ${star <= review.rating ? "fill-current" : "text-slate-200 dark:text-slate-800"}`} />
                          ))}
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 mb-3 leading-relaxed whitespace-pre-wrap">{review.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* --- CROSS SELLING (Frequently Bought Together) --- */}
        {crossSellProducts.length > 0 && (
          <section className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 mt-24">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">More from {store.name}</h2>
              <button onClick={() => router.push(`/shop/${storeId}`)} className="text-indigo-600 font-bold hover:underline hidden sm:flex items-center gap-1">View All <ChevronRight className="w-4 h-4" /></button>
            </div>
            
            <div className="flex overflow-x-auto gap-6 pb-8 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
              {crossSellProducts.map(p => (
                <div key={p.id} className="w-[240px] sm:w-[280px] flex-shrink-0 group cursor-pointer bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all" onClick={() => router.push(`/shop/${storeId}/product/${p.id}`)}>
                  <div className="aspect-square w-full bg-slate-50 dark:bg-slate-950 rounded-xl mb-4 overflow-hidden flex items-center justify-center">
                    {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <Package className="w-12 h-12 text-slate-300" />}
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white line-clamp-2 mb-2 group-hover:text-indigo-600">{p.name}</h4>
                  <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">{currency} {(p.salePrices[currency] || 0).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      <SmartFooter mode="store" store={store} />
    </div>
  );
}
