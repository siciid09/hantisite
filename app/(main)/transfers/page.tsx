"use client";

<<<<<<< HEAD
import React, { useState } from "react";
import useSWR from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { useBranch } from "@/app/contexts/BranchContext";
import { auth } from "@/lib/firebaseConfig";
import dayjs from "dayjs";
import { 
  ArrowRightLeft, Plus, CheckCircle, Clock, 
  XCircle, Truck, Package, Loader2, Check, X
} from "lucide-react";
=======
import React, { useState, useMemo } from "react";
import useSWR from "swr";
import { auth } from "@/lib/firebaseConfig";
import Image from "next/image";
import {
  ArrowRightLeft, Truck, Search, Plus, Trash2,
  AlertTriangle, Package, Loader2, Info, CheckCircle2,
  MapPin, Box, X
} from "lucide-react";
import { cn } from "@/lib/utils";
>>>>>>> origin/main

// --- Fetcher ---
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated.");
  const token = await user.getIdToken();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
<<<<<<< HEAD
  if (!res.ok) throw new Error("API Error");
  return res.json();
};

export default function TransfersPage() {
  const { user } = useAuth();
  const { currentBranchId } = useBranch();
  const isAdminOrManager = user?.role === "admin" || user?.role === "manager";
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Fetch transfers based on the user's active branch view
  const { data, error, isLoading, mutate } = useSWR(
    `/api/transfers?branchId=${currentBranchId || "all"}`, 
    fetcher
  );

  const handleAction = async (transferId: string, action: "approve" | "reject" | "receive") => {
    const verb = action === "approve" ? "approve and dispatch" : action === "reject" ? "reject" : "receive";
    if (!window.confirm(`Are you sure you want to ${verb} this transfer?`)) return;

    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch("/api/transfers", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ transferId, action })
      });
      if (!res.ok) throw new Error((await res.json()).error);
      mutate();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"><Clock className="h-3.5 w-3.5"/> Pending</span>;
      case "in_transit": return <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"><Truck className="h-3.5 w-3.5"/> In Transit</span>;
      case "completed": return <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"><CheckCircle className="h-3.5 w-3.5"/> Completed</span>;
      case "rejected": return <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700 dark:bg-red-900/30 dark:text-red-400"><XCircle className="h-3.5 w-3.5"/> Rejected</span>;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pt-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100 md:p-8">
      {isModalOpen && <NewTransferRequestModal onClose={() => setIsModalOpen(false)} onComplete={() => mutate()} />}
      
      <header className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <ArrowRightLeft className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            Inventory Transfers
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Request, dispatch, and receive stock securely.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" /> New Request
        </button>
      </header>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase text-gray-500">Product</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase text-gray-500">Route</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase text-gray-500">Requested By</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase text-gray-500">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold uppercase text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 bg-white dark:bg-gray-800">
              {isLoading && <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600"/></td></tr>}
              {error && <tr><td colSpan={5} className="p-8 text-center text-red-500">Failed to load transfers.</td></tr>}
              {!isLoading && data?.transfers?.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500">No transfer requests found.</td></tr>
              )}
              
              {data?.transfers?.map((transfer: any) => (
                <tr key={transfer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700"><Package className="h-5 w-5 text-gray-500"/></div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">{transfer.productName}</p>
                        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{transfer.quantity} units</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-medium bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md">{transfer.fromWarehouseName}</span>
                      <ArrowRightLeft className="h-4 w-4 text-gray-400" />
                      <span className="font-medium bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md">{transfer.toWarehouseName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{transfer.requestedBy}</p>
                    <p className="text-xs text-gray-500">{dayjs(transfer.createdAt?.seconds * 1000).format("MMM D, YYYY")}</p>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(transfer.status)}</td>
                  <td className="px-6 py-4 text-right">
                    
                    {/* MANAGER ACTIONS: Approve / Reject Pending Requests */}
                    {isAdminOrManager && transfer.status === "pending" && (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleAction(transfer.id, "approve")} className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 dark:hover:bg-indigo-900/50 transition-colors">
                          <Check className="h-4 w-4"/> Dispatch
                        </button>
                        <button onClick={() => handleAction(transfer.id, "reject")} className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors">
                          <X className="h-4 w-4"/> Reject
                        </button>
                      </div>
                    )}

                    {/* RECEIVING ACTION: Accessible by Destination Branch */}
                    {transfer.status === "in_transit" && (isAdminOrManager || currentBranchId === transfer.toWarehouseId || currentBranchId === "all") && (
                      <button onClick={() => handleAction(transfer.id, "receive")} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors ml-auto">
                        <Truck className="h-4 w-4"/> Receive Stock
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
=======
  if (!res.ok) {
    const errorBody = await res.json();
    throw new Error(errorBody.error || `API Error`);
  }
  return res.json();
};
// --- Product Selection Modal Component ---
function ProductSelectionModal({ cart, onAdd, onClose }: any) {
  const [search, setSearch] = useState("");
  
  // Use paginated or search-bounded queries to protect against massive read costs
  const [searchQuery, setSearchQuery] = useState("");
  const { data: prodData, isLoading } = useSWR(
    `/api/products?tab=products&limit=30&search=${encodeURIComponent(searchQuery)}`, 
    fetcher
  );

  const products = prodData?.products || [];

  const searchResults = useMemo(() => {
    if (!search.trim()) return products;
    return products.filter((p: any) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.searchName?.includes(search.toLowerCase())
    );
  }, [products, search]);

  const isSelected = (productId: string) => cart.some((c: any) => c.productId === productId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-5xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl flex flex-col h-[85vh] border border-gray-200 dark:border-gray-800 overflow-hidden">
        
        {/* Header & Search */}
        <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Box className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              Select Products to Transfer
            </h3>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors">
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              autoFocus
              type="text" 
              placeholder="Search products by name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:text-white shadow-sm transition-shadow outline-none"
            />
          </div>
        </div>

        {/* Grid List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-white dark:bg-gray-900">
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <Loader2 className="h-8 w-8 animate-spin mb-3 text-indigo-600" />
              <p className="font-medium">Loading catalog...</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <Package className="h-16 w-16 mb-4 opacity-20" />
              <p className="font-medium">No products found matching "{search}".</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {searchResults.map((product: any) => {
                const selected = isSelected(product.id);
                // Note: Showing global quantity here. Backend transaction will catch insufficient local stock.
                const hasStock = product.quantity > 0;

                return (
                  <div 
                    key={product.id} 
                    onClick={() => onAdd(product)}
                    className={cn(
                      "cursor-pointer group flex flex-col items-center text-center p-3 rounded-xl border transition-all duration-200",
                      selected 
                        ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-900/20" 
                        : "border-gray-200 dark:border-gray-800 hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-700 dark:bg-gray-800/50"
                    )}
                  >
                    <div className="w-full aspect-square rounded-lg bg-gray-100 dark:bg-gray-900 mb-3 relative overflow-hidden flex items-center justify-center border border-gray-100 dark:border-gray-700">
                      {product.imageUrl ? (
                        <Image src={product.imageUrl} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform" sizes="(max-width: 768px) 50vw, 33vw" />
                      ) : (
                        <Package className="h-8 w-8 text-gray-300 dark:text-gray-700 group-hover:scale-110 transition-transform" />
                      )}
                      
                      {selected && (
                        <div className="absolute inset-0 bg-indigo-600/10 flex items-center justify-center backdrop-blur-[1px]">
                          <div className="bg-indigo-600 text-white rounded-full p-1.5 shadow-lg scale-110 animate-in zoom-in duration-200">
                            <CheckCircle2 className="h-6 w-6" />
                          </div>
                        </div>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight mb-2 w-full">
                      {product.name}
                    </h4>
                    <p className={cn(
                      "text-xs font-semibold mt-auto px-2 py-1 rounded-md w-full",
                      hasStock ? "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30" : "text-red-700 bg-red-50 dark:text-red-400 dark:bg-red-900/30"
                    )}>
                      {product.quantity} global stock
                    </p>
                  </div>
                )
              })}
            </div>
          )}
>>>>>>> origin/main
        </div>
      </div>
    </div>
  );
}

<<<<<<< HEAD
// --- Request Modal Component ---
function NewTransferRequestModal({ onClose, onComplete }: { onClose: () => void, onComplete: () => void }) {
  const { user } = useAuth();
  const { currentBranchId } = useBranch();
  const isAdminOrManager = user?.role === "admin" || user?.role === "manager";

  const { data: stockData } = useSWR(`/api/products?tab=warehouses`, fetcher);
  const { data: productsData } = useSWR(`/api/products?tab=products&noLimit=true`, fetcher);
  
  const [product, setProduct] = useState("");
  // Non-managers are locked into requesting items TO their branch.
  const [toLocation, setToLocation] = useState(isAdminOrManager ? "" : (currentBranchId === "all" ? "" : currentBranchId || ""));
  const [fromLocation, setFromLocation] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !fromLocation || !toLocation || !quantity) return alert("Please fill all required fields.");
    if (fromLocation === toLocation) return alert("Source and destination cannot be the same.");
    
    setIsSubmitting(true);
    try {
      const pData = productsData.products.find((p: any) => p.id === product);
      const fData = stockData.warehouses.find((l: any) => l.id === fromLocation);
      const tData = stockData.warehouses.find((l: any) => l.id === toLocation);

      const token = await auth.currentUser?.getIdToken();
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          productId: product, productName: pData.name,
          fromWarehouseId: fromLocation, fromWarehouseName: fData.name,
          toWarehouseId: toLocation, toWarehouseName: tData.name,
          quantity, notes
        })
      });

      if (!res.ok) throw new Error((await res.json()).error);
      onComplete();
      onClose();
    } catch (err: any) {
      alert(err.message);
=======
// --- Main Page ---
export default function TransfersPage() {
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: locData } = useSWR("/api/products?tab=warehouses", fetcher);
  const locations = locData?.warehouses || [];

  const handleAddToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.filter(item => item.productId !== product.id);
      }
      return [...prev, { 
        productId: product.id, 
        productName: product.name, 
        imageUrl: product.imageUrl,
        maxQty: product.quantity, // Setting max to global temporarily
        transferQty: 1 
      }];
    });
  };

  const handleUpdateQty = (productId: string, qtyStr: string) => {
    const qty = parseInt(qtyStr) || 0;
    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        // Enforce minimum of 1
        const validQty = Math.max(qty, 1);
        return { ...item, transferQty: validQty };
      }
      return item;
    }));
  };

  const handleRemove = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const handleDispatch = async () => {
    setError(""); setSuccess("");
    if (!fromLocation || !toLocation) return setError("Please select both Source and Destination locations.");
    if (fromLocation === toLocation) return setError("Source and Destination cannot be the same.");
    if (cart.length === 0) return setError("Transfer cart is empty. Add items to move.");

    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      const token = await user?.getIdToken();

      const payload = {
        fromLocationId: fromLocation,
        toLocationId: toLocation,
        items: cart.map(item => ({ 
          productId: item.productId, 
          productName: item.productName,
          quantity: item.transferQty 
        }))
      };

      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error((await res.json()).error || "Transfer failed");

      setSuccess("Transfer successfully dispatched!");
      setCart([]); setFromLocation(""); setToLocation("");
    } catch (err: any) {
      setError(err.message);
>>>>>>> origin/main
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
<<<<<<< HEAD
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-800">
        <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-indigo-600" /> Request Stock Transfer
          </h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"><X className="h-5 w-5"/></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-bold text-gray-700 dark:text-gray-300">Product <span className="text-red-500">*</span></label>
            <select value={product} onChange={(e) => setProduct(e.target.value)} className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none" required>
              <option value="">Select Product...</option>
              {productsData?.products?.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-700 dark:text-gray-300">Request From <span className="text-red-500">*</span></label>
              <select value={fromLocation} onChange={(e) => setFromLocation(e.target.value)} className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none" required>
                <option value="">Source...</option>
                {stockData?.warehouses?.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-700 dark:text-gray-300">Deliver To <span className="text-red-500">*</span></label>
              <select 
                value={toLocation} 
                onChange={(e) => setToLocation(e.target.value)} 
                disabled={!isAdminOrManager}
                className={`w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none ${!isAdminOrManager ? "bg-gray-100 cursor-not-allowed opacity-80" : ""}`} 
                required
              >
                <option value="">Destination...</option>
                {stockData?.warehouses?.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-700 dark:text-gray-300">Quantity <span className="text-red-500">*</span></label>
            <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none" placeholder="e.g. 50" required />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-700 dark:text-gray-300">Notes (Optional)</label>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none" placeholder="Reason for transfer..." />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-700">
            <button type="button" onClick={onClose} className="rounded-xl px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex min-w-[140px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 transition-colors">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin"/> : "Submit Request"}
            </button>
          </div>
        </form>
=======
    <div className="min-h-screen bg-gray-50/50 p-4 pt-6 dark:bg-gray-900 md:p-8">
      {isModalOpen && (
        <ProductSelectionModal 
          cart={cart} 
          onAdd={handleAddToCart} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}

      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <ArrowRightLeft className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            Stock Transfers
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Move inventory safely between branches and warehouses.
          </p>
        </div>
      </header>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-100 dark:border-red-800">
          <AlertTriangle className="h-5 w-5 flex-shrink-0" /> <p className="font-bold">{error}</p>
        </div>
      )}
      {success && (
        <div className="mb-6 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" /> <p className="font-bold">{success}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Setup */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <MapPin className="h-5 w-5 text-gray-400" /> 1. Select Route
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">From (Source)</label>
                <select 
                  value={fromLocation} 
                  onChange={(e) => { setFromLocation(e.target.value); setCart([]); }}
                  className="w-full h-11 rounded-xl border border-gray-300 bg-gray-50 px-4 text-sm shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none transition-all cursor-pointer"
                >
                  <option value="">-- Select Source Location --</option>
                  {locations.map((loc: any) => (
                    <option key={loc.id} value={loc.id}>{loc.name} {loc.type === 'prolocation' ? '(Warehouse)' : ''}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center -my-2 relative z-10">
                <div className="rounded-full bg-indigo-50 p-2 text-indigo-600 border border-indigo-100 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-400 shadow-sm">
                  <ArrowRightLeft className="h-4 w-4 rotate-90" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">To (Destination)</label>
                <select 
                  value={toLocation} 
                  onChange={(e) => setToLocation(e.target.value)}
                  className="w-full h-11 rounded-xl border border-gray-300 bg-gray-50 px-4 text-sm shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white outline-none transition-all cursor-pointer"
                >
                  <option value="">-- Select Destination --</option>
                  {locations.map((loc: any) => (
                    <option key={loc.id} value={loc.id} disabled={loc.id === fromLocation}>
                      {loc.name} {loc.type === 'prolocation' ? '(Warehouse)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Transfer Cart */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-gray-200 bg-white p-0 shadow-sm dark:border-gray-700 dark:bg-gray-800 h-full flex flex-col overflow-hidden min-h-[500px]">
            
            <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Truck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" /> 
                Transfer Cart
              </h3>
              
              <button 
                onClick={() => setIsModalOpen(true)}
                disabled={!fromLocation}
                className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <Plus className="h-4 w-4" /> Add Items
              </button>
            </div>

            <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-gray-400 space-y-4 py-10">
                  <div className="rounded-full bg-gray-50 p-6 dark:bg-gray-800/50 border-2 border-dashed border-gray-200 dark:border-gray-700">
                    <Package className="h-10 w-10 text-gray-300 dark:text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-500">Cart is empty</p>
                    <p className="text-xs mt-1">Select a Source location, then click "Add Items"</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item, index) => (
                    <div key={item.productId} className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 hover:border-indigo-200 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden relative border border-gray-200 dark:border-gray-700 hidden sm:block">
                           {item.imageUrl ? <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" sizes="48px" /> : <Package className="w-full h-full p-3 text-gray-300" />}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white line-clamp-1">{item.productName}</p>
                          <p className="text-xs text-gray-500">Qty to transfer:</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 sm:gap-4">
                        <div className="flex items-center">
                          <input
                            type="number"
                            min="1"
                            value={item.transferQty}
                            onChange={(e) => handleUpdateQty(item.productId, e.target.value)}
                            className="w-16 sm:w-24 rounded-lg border border-gray-300 px-3 py-2 text-center text-sm font-bold shadow-sm focus:border-indigo-500 outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                        <button
                          onClick={() => handleRemove(item.productId)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-800 mt-auto">
              <button
                onClick={handleDispatch}
                disabled={isSubmitting || cart.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 dark:bg-indigo-600 py-4 text-sm font-bold text-white shadow-lg transition-all hover:bg-black dark:hover:bg-indigo-700 disabled:opacity-50 active:scale-[0.98]"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Truck className="h-5 w-5" /> Dispatch Transfer</>}
              </button>
            </div>
          </div>
        </div>
>>>>>>> origin/main
      </div>
    </div>
  );
}