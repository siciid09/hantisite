"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { 
  ArrowLeft, ShieldCheck, CreditCard, CheckCircle2, 
  MapPin, User, ShoppingBag, Loader2, MessageCircle, 
  Globe, Sun, Moon, Info, ArrowRight, Lock
} from "lucide-react";

// ============================================================================
// 📦 TYPES & INTERFACES
// ============================================================================
interface CartItem {
  id: string;
  name: string;
  price: number;
  cartQty: number;
  imageUrl: string | null;
}

interface StoreData {
  id: string;
  name: string;
  phone: string;
  primaryCurrency: string;
}

interface OrderForm {
  name: string;
  phone: string;
  address: string;
  notes: string;
  paymentMethod: string;
}

// ============================================================================
// 🚀 MAIN CHECKOUT COMPONENT
// ============================================================================
export default function SuperModernCheckout() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;
  
  // --- Theme State (Using next-themes) ---
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // --- Step Management (1: Cart/Form, 2: Processing, 3: Success) ---
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // --- Data State ---
  const [store, setStore] = useState<StoreData | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [isLoading, setIsLoading] = useState(true);

  // --- Form & Order State ---
  const [formData, setFormData] = useState<OrderForm>({
    name: "",
    phone: "",
    address: "",
    notes: "",
    paymentMethod: "Cash on Delivery",
  });
  const [orderId, setOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ==========================================================================
  // 🔄 INITIALIZATION
  // ==========================================================================
  useEffect(() => {
    setMounted(true);
    const initializeCheckout = async () => {
      try {
        const res = await fetch(`/api/shop?storeId=${storeId}`);
        const data = await res.json();
        if (data.store) {
          setStore(data.store);
          setCurrency(data.store.primaryCurrency || "USD");
        }

        const savedCart = localStorage.getItem(`hantikaab_cart_${storeId}`);
        if (savedCart) {
          setCart(JSON.parse(savedCart));
        } else {
          // Fallback redirect if cart is empty
          router.push(`/shop/${storeId}`);
        }
      } catch (err) {
        console.error("Failed to init checkout:", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (storeId) initializeCheckout();
  }, [storeId, router]);

  // ==========================================================================
  // 🧮 CALCULATIONS
  // ==========================================================================
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.cartQty), 0), [cart]);
  const deliveryFee = subtotal > 0 ? 5 : 0; 
  const total = subtotal + deliveryFee;

  // ==========================================================================
  // 💾 SUBMIT ORDER
  // ==========================================================================
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.address) {
      setError("Please fill in all required details.");
      return;
    }

    setError(null);
    setStep(2); // Show Processing Screen

   try {
      const orderItems = cart.map(item => ({ productId: item.id, quantity: item.cartQty }));

      console.log("SENDING TO BACKEND:", {
        storeId, customer: formData, items: orderItems, currency, paymentMethod: formData.paymentMethod
      });

      const res = await fetch('/api/orders/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: storeId,
          customer: { name: formData.name, phone: formData.phone, address: formData.address },
          items: orderItems,
          currency: currency,
          notes: formData.notes,
          paymentMethod: formData.paymentMethod
        })
      });

      const text = await res.text(); 
      let data: any = {};
      
      try {
        data = text ? JSON.parse(text) : {}; 
      } catch (parseError) {
        console.warn("Could not parse JSON response:", text);
      }

      // THIS WILL TELL YOU EXACTLY WHY IT FAILED
      if (!res.ok) {
        console.error(`BACKEND REJECTED (Status ${res.status}):`, data || text);
        throw new Error(data.error || data.message || `Server Error ${res.status}: Check your terminal.`);
      }

      setOrderId(data.orderId || `ORD-${Math.floor(Math.random() * 100000)}`);
      localStorage.removeItem(`hantikaab_cart_${storeId}`);
      setCart([]);
      
      setTimeout(() => setStep(3), 800);

    } catch (err: any) {
      console.error("Order submission error:", err);
      setError(err.message || "An unexpected error occurred. Please try again.");
      setStep(1); 
    }
  };

  const handleContactSeller = () => {
    if (!store || !orderId) return;
    const phoneNum = store.phone.replace(/[^0-9+]/g, '');
    const message = `Hello ${store.name}! 👋\n\nI just placed an order on your website.\n\n🧾 *Order ID:* ${orderId}\n👤 *Name:* ${formData.name}\n💰 *Total:* ${currency} ${total.toLocaleString()}\n📍 *Delivery:* ${formData.address}\n\nPlease confirm when my order is ready for delivery!`;
    window.open(`https://wa.me/${phoneNum}?text=${encodeURIComponent(message)}`, '_blank');
    router.push(`/shop/${storeId}`);
  };

  // ==========================================================================
  // 🎨 RENDERERS
  // ==========================================================================
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#020617] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-sm animate-pulse">Initializing Secure Checkout...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-slate-50 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300 pb-24">
      
      {/* --- STREAMLINED CHECKOUT HEADER (Distraction Free) --- */}
      <header className="fixed top-0 inset-x-0 z-40 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 h-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="flex items-center gap-4">
          {step === 1 && (
            <button onClick={() => router.back()} className="text-sm font-bold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}
          <div className="flex items-center gap-3 border-l border-slate-200 dark:border-slate-800 pl-4">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black">
              <Lock className="w-4 h-4" />
            </div>
            <span className="text-lg font-black tracking-tight hidden sm:block text-slate-900 dark:text-white">Secure Checkout</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Trust Signal inside Header */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-3 py-1.5 rounded-lg border border-green-100 dark:border-green-800/50">
            <ShieldCheck className="w-4 h-4" /> 256-Bit SSL
          </div>
          
          {mounted && (
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          )}
        </div>
      </header>

      {/* Adjust padding top because of fixed header */}
      <main className="max-w-[80rem] mx-auto px-4 sm:px-6 lg:px-8 pt-32 lg:pt-36">
        
        {/* ===================================================================
            STEP 1: CHECKOUT FORM & CART SUMMARY
            =================================================================== */}
        {step === 1 && (
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* LEFT: FORM (65%) */}
            <div className="flex-1">
              <h1 className="text-3xl font-black mb-8 tracking-tight text-slate-900 dark:text-white">Checkout Details</h1>
              
              {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-3">
                  <Info className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-red-700 dark:text-red-400 text-sm font-medium">{error}</p>
                </div>
              )}

              <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
                
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
                  <h2 className="text-xl font-black mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                    <User className="w-5 h-5 text-indigo-500" /> Contact Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 dark:text-slate-400 ml-1">Full Name *</label>
                      <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium text-slate-900 dark:text-white" placeholder="Ali Hassan" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 dark:text-slate-400 ml-1">Phone Number *</label>
                      <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium text-slate-900 dark:text-white" placeholder="+252 63 XXX XXXX" />
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
                  <h2 className="text-xl font-black mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                    <MapPin className="w-5 h-5 text-indigo-500" /> Delivery Details
                  </h2>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 dark:text-slate-400 ml-1">Full Address / Location *</label>
                      <textarea required rows={3} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium resize-none text-slate-900 dark:text-white" placeholder="Street name, neighborhood, city..." />
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800">
                  <h2 className="text-xl font-black mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                    <CreditCard className="w-5 h-5 text-indigo-500" /> Payment Method
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {["Cash on Delivery", "Mobile Money (ZAAD/EDAHAB)"].map((method) => (
                      <label key={method} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.paymentMethod === method ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20" : "border-slate-200 dark:border-slate-800 bg-transparent hover:border-indigo-300 dark:hover:border-indigo-700"}`}>
                        <input type="radio" name="paymentMethod" value={method} checked={formData.paymentMethod === method} onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})} className="w-5 h-5 text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer" />
                        <span className={`font-bold ${formData.paymentMethod === method ? "text-indigo-700 dark:text-indigo-400" : "text-slate-700 dark:text-slate-300"}`}>{method}</span>
                      </label>
                    ))}
                  </div>
                </div>

              </form>
            </div>

            {/* RIGHT: ORDER SUMMARY (35%) */}
            <div className="w-full lg:w-[400px] xl:w-[450px] flex-shrink-0">
              <div className="sticky top-28 bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-2xl shadow-indigo-500/5 border border-slate-200 dark:border-slate-800">
                <h2 className="text-xl font-black mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                  <ShoppingBag className="w-5 h-5 text-indigo-500" /> Order Summary
                </h2>

                <div className="space-y-4 mb-6 max-h-[250px] overflow-y-auto pr-2 scrollbar-hide">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-4 items-center">
                      <div className="w-14 h-14 bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex-shrink-0">
                        {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-sm line-clamp-1 text-slate-900 dark:text-white">{item.name}</h4>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">Qty: {item.cartQty}</p>
                      </div>
                      <div className="font-black text-sm text-slate-900 dark:text-white">
                        {currency} {(item.price * item.cartQty).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                <hr className="border-slate-200 dark:border-slate-800 mb-6" />

                <div className="space-y-3 mb-8">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium text-sm">
                    <span>Subtotal</span>
                    <span className="text-slate-900 dark:text-white">{currency} {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium text-sm">
                    <span>Delivery Fee</span>
                    <span className="text-slate-900 dark:text-white">{currency} {deliveryFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-200 dark:border-slate-800 mt-2">
                    <span className="text-lg font-bold text-slate-900 dark:text-white">Total</span>
                    <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{currency} {total.toLocaleString()}</span>
                  </div>
                </div>

                {/* --- PROMINENT TRUST SIGNALS --- */}
                <div className="space-y-3 mb-8">
                  <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">Buyer Protection</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Get your items exactly as described or your money back.</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex items-start gap-3">
                    <Lock className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">Encrypted Data</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Your personal information is encrypted and never shared.</p>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" form="checkout-form"
                  disabled={cart.length === 0}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-black text-lg rounded-2xl transition-all shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-2"
                >
                  <Lock className="w-5 h-5" /> Place Order
                </button>

              </div>
            </div>

          </div>
        )}

        {/* ===================================================================
            STEP 2: PROCESSING (Loading State)
            =================================================================== */}
        {step === 2 && (
          <div className="min-h-[50vh] flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/30 rounded-3xl flex items-center justify-center mb-8 relative border border-indigo-100 dark:border-indigo-800/50">
              <Loader2 className="w-10 h-10 text-indigo-600 dark:text-indigo-400 animate-spin absolute" />
              <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-3xl font-black mb-3 text-slate-900 dark:text-white">Securing Your Order...</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Please do not close this page or press back.</p>
          </div>
        )}

        {/* ===================================================================
            STEP 3: SUCCESS & WHATSAPP HANDOFF
            =================================================================== */}
        {step === 3 && (
          <div className="min-h-[60vh] flex flex-col items-center justify-center animate-in slide-in-from-bottom-8 duration-700 max-w-2xl mx-auto text-center">
            
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-green-500/20 border-4 border-white dark:border-slate-950">
              <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>

            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-slate-900 dark:text-white">
              Order Placed!
            </h1>
            
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
              Thank you, <span className="font-bold text-slate-900 dark:text-white">{formData.name}</span>. Your order reference is <strong className="text-indigo-600 dark:text-indigo-400">{orderId}</strong>.
            </p>

            {/* --- WHATSAPP HANDOFF CTA --- */}
            <div className="w-full bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/50 rounded-[2rem] p-8 mb-8 shadow-sm">
              <h3 className="text-2xl font-black mb-3 text-indigo-900 dark:text-indigo-100">One Final Step! 🚀</h3>
              <p className="text-indigo-700 dark:text-indigo-300 mb-8 font-medium">
                To guarantee fast delivery, please send your order reference to the seller directly on WhatsApp to confirm logistics.
              </p>
              
              <button 
                onClick={handleContactSeller}
                className="w-full py-5 bg-[#25D366] hover:bg-[#128C7E] text-white font-black text-lg rounded-2xl transition-all shadow-xl shadow-[#25D366]/30 active:scale-95 flex items-center justify-center gap-3 group"
              >
                <MessageCircle className="w-6 h-6 fill-current group-hover:scale-110 transition-transform" /> 
                Confirm Delivery via WhatsApp
              </button>
            </div>
            
            <button onClick={() => router.push(`/shop/${storeId}`)} className="text-sm font-bold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors">
              Return to Store
            </button>

          </div>
        )}

      </main>
    </div>
  );
}