"use client";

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

// --- Fetcher ---
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated.");
  const token = await user.getIdToken();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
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
        </div>
      </div>
    </div>
  );
}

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
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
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
      </div>
    </div>
  );
}