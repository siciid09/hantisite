"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, ShieldCheck, Truck, CreditCard, CheckCircle2, 
  MapPin, Phone, User, FileText, ShoppingBag, Loader2, 
  MessageCircle, Globe, Sun, Moon, Info, ArrowRight
} from "lucide-react";

// ============================================================================
// 📦 TYPES & INTERFACES
// ============================================================================
interface CartItem {
  id: string;
  name: string;
  price: number; // Price in the selected currency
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

  // --- Theme State ---
  const [isDarkMode, setIsDarkMode] = useState(false);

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
  // 🌓 THEME HANDLER
  // ==========================================================================
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDarkMode]);

  // ==========================================================================
  // 🔄 INITIALIZATION (Load Store & Cart from LocalStorage/API)
  // ==========================================================================
  useEffect(() => {
    const initializeCheckout = async () => {
      try {
        // 1. Fetch Store details (for Currency and Phone Number)
        const res = await fetch(`/api/shop?storeId=${storeId}`);
        const data = await res.json();
        if (data.store) {
          setStore(data.store);
          setCurrency(data.store.primaryCurrency || "USD");
        }

        // 2. Load Cart (In a real app, load this from Context/Zustand/LocalStorage)
        // For demonstration of this standalone page, we simulate pulling a saved cart.
        const savedCart = localStorage.getItem(`hantikaab_cart_${storeId}`);
        if (savedCart) {
          setCart(JSON.parse(savedCart));
        } else {
          // Dummy fallback if you navigate here directly without a state manager
          setCart([
            { id: "p1", name: "Premium Wireless Headphones", price: 120, cartQty: 1, imageUrl: "https://via.placeholder.com/150" },
            { id: "p2", name: "Smart Fitness Watch", price: 85, cartQty: 2, imageUrl: "https://via.placeholder.com/150" }
          ]);
        }
      } catch (err) {
        console.error("Failed to init checkout:", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (storeId) initializeCheckout();
  }, [storeId]);

  // ==========================================================================
  // 🧮 CALCULATIONS
  // ==========================================================================
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.cartQty), 0), [cart]);
  const deliveryFee = subtotal > 0 ? 5 : 0; // Flat dummy fee or calculate dynamically
  const total = subtotal + deliveryFee;

  // ==========================================================================
  // 💾 SUBMIT ORDER
  // ==========================================================================
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.address) {
      setError("Please fill in all required details (Name, Phone, Address).");
      return;
    }

    setError(null);
    setStep(2); // Show Processing Screen

    try {
      // Format items for the API
      const orderItems = cart.map(item => ({
        productId: item.id,
        quantity: item.cartQty
      }));

      // Call the Public Orders API
      const res = await fetch('/api/orders/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: storeId,
          customer: {
            name: formData.name,
            phone: formData.phone,
            address: formData.address
          },
          items: orderItems,
          currency: currency,
          notes: formData.notes,
          paymentMethod: formData.paymentMethod
        })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to place order.");

      // Success! Clear cart and move to success screen
      setOrderId(data.orderId);
      localStorage.removeItem(`hantikaab_cart_${storeId}`);
      setCart([]);
      
      // Artificial delay just for UX smoothness
      setTimeout(() => setStep(3), 800);

    } catch (err: any) {
      console.error(err);
      setError(err.message);
      setStep(1); // Go back to form if error
    }
  };

  // ==========================================================================
  // 💬 WHATSAPP HANDOFF (The UX Trick)
  // ==========================================================================
  const handleContactSeller = () => {
    if (!store || !orderId) return;

    const phoneNum = store.phone.replace(/[^0-9+]/g, '');
    const message = `Hello ${store.name}! 👋\n\nI just placed an order on your website.\n\n🧾 *Order ID:* ${orderId}\n👤 *Name:* ${formData.name}\n💰 *Total:* ${currency} ${total.toLocaleString()}\n📍 *Delivery:* ${formData.address}\n\nPlease confirm when my order is ready for delivery!`;

    const whatsappUrl = `https://wa.me/${phoneNum}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    // Redirect customer back to shop homepage after opening WhatsApp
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#020617] text-slate-900 dark:text-slate-50 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      
      {/* --- NAVBAR --- */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {step === 1 && (
              <button onClick={() => router.back()} className="p-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-all">
                <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
              </button>
            )}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push(`/shop/${storeId}`)}>
              <div className="w-10 h-10 bg-indigo-600 rounded-[12px] flex items-center justify-center text-white font-black shadow-lg">
                <Globe className="w-5 h-5" />
              </div>
              <span className="text-xl font-black tracking-tight hidden sm:block">{store?.name || "Checkout"}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm font-bold text-green-600 bg-green-50 dark:bg-green-900/30 px-4 py-2 rounded-xl">
              <ShieldCheck className="w-4 h-4" /> SSL Secured
            </div>
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors">
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        
        {/* ===================================================================
            STEP 1: CHECKOUT FORM & CART SUMMARY
            =================================================================== */}
        {step === 1 && (
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* LEFT: FORM (70%) */}
            <div className="flex-1">
              <h1 className="text-3xl lg:text-4xl font-black mb-8 tracking-tight">Checkout</h1>
              
              {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-3">
                  <Info className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-red-700 dark:text-red-400 text-sm font-medium">{error}</p>
                </div>
              )}

              <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-8">
                
                {/* Contact Info Block */}
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800">
                  <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-500" /> Contact Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 dark:text-slate-400 ml-1">Full Name *</label>
                      <input 
                        type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                        placeholder="Ali Hassan"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 dark:text-slate-400 ml-1">Phone Number *</label>
                      <input 
                        type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                        placeholder="+252 63 XXX XXXX"
                      />
                    </div>
                  </div>
                </div>

                {/* Delivery Info Block */}
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800">
                  <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-indigo-500" /> Delivery Details
                  </h2>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 dark:text-slate-400 ml-1">Full Address / Location *</label>
                      <textarea 
                        required rows={3} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium resize-none"
                        placeholder="Street name, neighborhood, city, nearest landmark..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 dark:text-slate-400 ml-1">Order Notes (Optional)</label>
                      <input 
                        type="text" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                        placeholder="e.g. Please deliver after 3 PM"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method Block */}
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800">
                  <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-indigo-500" /> Payment Method
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {["Cash on Delivery", "Mobile Money (ZAAD/EDAHAB)"].map((method) => (
                      <label 
                        key={method} 
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.paymentMethod === method ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20" : "border-slate-200 dark:border-slate-700 bg-transparent hover:border-indigo-300"}`}
                      >
                        <input 
                          type="radio" name="paymentMethod" value={method}
                          checked={formData.paymentMethod === method}
                          onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                          className="w-5 h-5 text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                        />
                        <span className={`font-bold ${formData.paymentMethod === method ? "text-indigo-700 dark:text-indigo-400" : "text-slate-700 dark:text-slate-300"}`}>
                          {method}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

              </form>
            </div>

            {/* RIGHT: ORDER SUMMARY (30%) */}
            <div className="w-full lg:w-[400px] xl:w-[450px] flex-shrink-0">
              <div className="sticky top-28 bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-2xl shadow-indigo-500/5 border border-slate-100 dark:border-slate-800">
                <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-indigo-500" /> Order Summary
                </h2>

                {/* Items List */}
                <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                  {cart.length === 0 ? (
                    <p className="text-slate-500 text-center py-4">Your cart is empty.</p>
                  ) : (
                    cart.map((item) => (
                      <div key={item.id} className="flex gap-4 items-center">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex-shrink-0">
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
                    ))
                  )}
                </div>

                <hr className="border-slate-200 dark:border-slate-800 mb-6" />

                {/* Totals */}
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                    <span>Subtotal</span>
                    <span>{currency} {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                    <span>Delivery Fee</span>
                    <span>{currency} {deliveryFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-lg font-bold text-slate-900 dark:text-white">Total</span>
                    <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{currency} {total.toLocaleString()}</span>
                  </div>
                </div>

                {/* Trust Elements */}
                <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 mb-8 border border-slate-100 dark:border-slate-800/50">
                  <div className="flex items-center gap-3 mb-2 text-sm text-slate-700 dark:text-slate-300 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-green-500" /> Buyer Protection Guarantee
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Your data is strictly used for order fulfillment. It is securely encrypted and never shared.
                  </p>
                </div>

                {/* Submit Button */}
                <button 
                  type="submit" form="checkout-form"
                  disabled={cart.length === 0}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-black rounded-2xl transition-all shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-2"
                >
                  Place Secure Order <ArrowRight className="w-5 h-5" />
                </button>

              </div>
            </div>

          </div>
        )}

        {/* ===================================================================
            STEP 2: PROCESSING (Loading State)
            =================================================================== */}
        {step === 2 && (
          <div className="min-h-[60vh] flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 rounded-3xl flex items-center justify-center mb-8 relative">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin absolute" />
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
            </div>
            <h2 className="text-3xl font-black mb-2">Securing Your Order...</h2>
            <p className="text-slate-500 font-medium">Please wait while we connect with the merchant's POS system.</p>
          </div>
        )}

        {/* ===================================================================
            STEP 3: SUCCESS & WHATSAPP HANDOFF
            =================================================================== */}
        {step === 3 && (
          <div className="min-h-[70vh] flex flex-col items-center justify-center animate-in slide-in-from-bottom-8 duration-700 max-w-2xl mx-auto text-center">
            
            {/* Animated Success Icon */}
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-green-500/20">
              <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>

            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-slate-900 dark:text-white">
              Order Successfully Placed!
            </h1>
            
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
              Thank you, <span className="font-bold text-slate-900 dark:text-white">{formData.name}</span>. Your order has been sent directly to the merchant's system and is currently <strong className="text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 rounded-md">Pending Approval</strong>.
            </p>

            {/* Receipt Box */}
            <div className="w-full bg-white dark:bg-slate-900 rounded-[2rem] p-8 border border-slate-200 dark:border-slate-800 shadow-xl mb-10 text-left relative overflow-hidden">
              {/* Decorative receipt zig-zag top */}
              <div className="absolute top-0 inset-x-0 h-2 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxwb2x5Z29uIGZpbGw9IiNmOGZhZmMiIHBvaW50cz0iMCwwIDQsOCA4LDAiLz48L3N2Zz4=')] dark:bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxwb2x5Z29uIGZpbGw9IiMwMjA2MTciIHBvaW50cz0iMCwwIDQsOCA4LDAiLz48L3N2Zz4=')] bg-repeat-x" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pt-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Order Reference</p>
                  <p className="text-xl font-black text-indigo-600 dark:text-indigo-400">{orderId}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Amount Due</p>
                  <p className="text-xl font-black text-slate-900 dark:text-white">{currency} {total.toLocaleString()}</p>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 border border-slate-100 dark:border-slate-800/50">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">Delivery Address</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{formData.address}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* --- THE WHATSAPP TRICK CTA --- */}
            <div className="w-full bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-[2rem] p-8">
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

          </div>
        )}

      </main>
    </div>
  );
}