"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag, Minus, Plus, ShieldCheck, Truck } from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;
  const productId = params.productId as string;

  const [product, setProduct] = useState<any>(null);
  const [store, setStore] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // In a real scenario, you'd have a `/api/shop/product?id=` endpoint.
    // For now, we fetch the shop data and filter it.
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/shop?storeId=${storeId}`);
        const data = await res.json();
        if (data.products) {
          const foundItem = data.products.find((p: any) => p.id === productId);
          setProduct(foundItem);
          setStore(data.store);
        }
      } catch (error) {
        console.error("Error fetching product", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (storeId && productId) fetchProduct();
  }, [storeId, productId]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found.</div>;

  const price = product.salePrices[store?.primaryCurrency || "USD"] || 0;
  const isOutOfStock = product.quantity <= 0;

  const handleAddToCart = () => {
    // Implement your cart logic here (e.g., Zustand, Context, or LocalStorage)
    alert(`Added ${quantity} of ${product.name} to cart!`);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-sans selection:bg-blue-500 selection:text-white pb-24">
      
      {/* Top Navigation */}
      <nav className="p-6 max-w-7xl mx-auto flex items-center justify-between">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" /> Back to Shop
        </button>
        <button className="relative p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition">
          <ShoppingBag className="w-6 h-6" />
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-6 mt-8 lg:mt-16 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Left: Product Imagery */}
        <div className="relative aspect-square w-full bg-slate-100 dark:bg-slate-900 rounded-[2.5rem] flex items-center justify-center p-12 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-200/50 dark:shadow-none">
          {/* Subtle background glow effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-purple-500/10 dark:from-blue-500/5 dark:to-purple-500/5" />
          
          {product.imageUrl ? (
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="relative z-10 w-full h-full object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-700" 
            />
          ) : (
            <div className="relative z-10 text-center">
              <ShoppingBag className="w-32 h-32 mx-auto text-slate-300 dark:text-slate-700 mb-6" />
              <p className="text-slate-400 font-medium">No Image Available</p>
            </div>
          )}
        </div>

        {/* Right: Product Details */}
        <div className="flex flex-col justify-center">
          <div className="mb-4 flex items-center gap-4">
            <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">
              {product.category}
            </span>
            {isOutOfStock ? (
              <span className="text-red-500 font-bold text-sm flex items-center gap-1">Out of Stock</span>
            ) : (
              <span className="text-green-500 font-bold text-sm flex items-center gap-1">In Stock ({product.quantity})</span>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight mb-6">
            {product.name}
          </h1>

          <p className="text-4xl font-black text-slate-900 dark:text-white mb-8">
            {store?.primaryCurrency} {price.toLocaleString()}
          </p>

          <p className="text-lg text-slate-600 dark:text-slate-400 mb-10 leading-relaxed">
            {product.description || "No description provided for this item. Contact the store for more details."}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            {/* Quantity Selector */}
            <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-900 rounded-2xl p-2 w-full sm:w-40 border border-slate-200 dark:border-slate-800">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-12 h-12 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded-xl transition shadow-sm"
              >
                <Minus className="w-5 h-5" />
              </button>
              <span className="font-bold text-lg">{quantity}</span>
              <button 
                onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                className="w-12 h-12 flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 rounded-xl transition shadow-sm"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {/* Add to Cart Button */}
            <button 
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:cursor-not-allowed rounded-2xl flex items-center justify-center gap-3 py-4 font-bold text-lg transition-all shadow-xl shadow-blue-600/20 active:scale-95"
            >
              <ShoppingBag className="w-5 h-5" />
              {isOutOfStock ? "Sold Out" : "Add to Cart"}
            </button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-800 pt-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold mb-1">Secure Checkout</h4>
                <p className="text-sm text-slate-500">Your data is safe with us.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center flex-shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold mb-1">Fast Delivery</h4>
                <p className="text-sm text-slate-500">Fulfilled by {store?.name}.</p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}