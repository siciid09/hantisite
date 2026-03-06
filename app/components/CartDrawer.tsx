"use client";

import React, { useMemo } from "react";
import { X, ShoppingCart, Minus, Plus, Trash2, ArrowRight } from "lucide-react";

interface CartItem {
  id: string;
  name: string;
  price: number;
  cartQty: number;
  imageUrl: string | null;
  storeId: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  currency: string;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => void;
}

export default function CartDrawer({ 
  isOpen, onClose, cartItems, currency, onUpdateQty, onRemoveItem, onCheckout 
}: CartDrawerProps) {
  
  const cartTotal = useMemo(() => cartItems.reduce((sum, item) => sum + (item.price * item.cartQty), 0), [cartItems]);
  
  // Free Shipping Logic
  const freeShippingThreshold = 50;
  const progressPercent = Math.min((cartTotal / freeShippingThreshold) * 100, 100);
  const amountToFreeShipping = freeShippingThreshold - cartTotal;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      
      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white dark:bg-slate-950 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-black flex items-center gap-2 text-slate-900 dark:text-white">
            <ShoppingCart className="w-5 h-5 text-indigo-600" /> Your Cart
          </h2>
          <button onClick={onClose} className="p-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {cartItems.length > 0 && (
          <div className="px-6 py-4 bg-indigo-50 dark:bg-indigo-900/20 border-b border-slate-100 dark:border-slate-800">
            <p className="text-sm font-bold text-indigo-900 dark:text-indigo-300 mb-2">
              {amountToFreeShipping > 0 
                ? `Add ${currency} ${amountToFreeShipping.toFixed(2)} more to get Free Shipping! 🚚` 
                : "You've unlocked Free Shipping! 🎉"}
            </p>
            <div className="w-full h-2 bg-indigo-200 dark:bg-indigo-950 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-600 transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <ShoppingCart className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-bold text-slate-900 dark:text-white mb-2">Cart is empty</p>
              <button onClick={onClose} className="mt-4 text-indigo-600 font-bold hover:underline">Continue Shopping</button>
            </div>
          ) : (
            cartItems.map(item => (
              <div key={item.id} className="flex gap-4 items-center group">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-2xl overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-800">
                  {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm line-clamp-1 mb-1 text-slate-900 dark:text-white">{item.name}</h4>
                  <p className="text-indigo-600 font-black text-sm mb-2">{currency} {item.price.toLocaleString()}</p>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex items-center bg-slate-100 dark:bg-slate-900 rounded-lg p-1">
                      <button onClick={() => onUpdateQty(item.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-600 dark:text-slate-400 shadow-sm"><Minus className="w-3 h-3" /></button>
                      <span className="w-8 text-center text-xs font-bold text-slate-900 dark:text-white">{item.cartQty}</span>
                      <button onClick={() => onUpdateQty(item.id, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded-md text-slate-600 dark:text-slate-400 shadow-sm"><Plus className="w-3 h-3" /></button>
                    </div>
                    <button onClick={() => onRemoveItem(item.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer actions */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
             <div className="flex justify-between items-center mb-4 text-slate-900 dark:text-white">
                <span className="text-slate-500 font-bold uppercase text-sm">Subtotal</span>
                <span className="text-2xl font-black">{currency} {cartTotal.toLocaleString()}</span>
              </div>
            <button 
              onClick={onCheckout}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-xl shadow-indigo-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}