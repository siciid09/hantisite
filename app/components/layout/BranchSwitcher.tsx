"use client";

import React, { useState, useRef, useEffect } from "react";
import { useBranch } from "@/app/contexts/BranchContext";
import { useAuth } from "@/app/contexts/AuthContext";
import { MapPin, Building2, Check, Plus, Loader2, X, AlertTriangle } from "lucide-react";
import { auth } from "@/lib/firebaseConfig";
import { useSWRConfig } from "swr";

export function BranchSwitcher() {
  const { user } = useAuth();
  const role = user?.role;
  const { branches, currentBranchId, setCurrentBranchId, isLoading, isGlobal } = useBranch();
  const { mutate } = useSWRConfig();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown if user clicks outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoading) {
    return <div className="h-6 w-6 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />;
  }

  const isAdminOrManager = role === "admin" || role === "manager";

  // Standard Cashiers / Staff View (Locked)
  if (!isAdminOrManager) {
    return (
      <div title="Your Assigned Branch" className="text-gray-600 dark:text-gray-400">
        <MapPin className="h-6 w-6" />
      </div>
    );
  }

  const currentBranchName = isGlobal ? "Global View" : branches.find(b => b.id === currentBranchId)?.name || "Select Location";

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        {/* 1. Clean Icon Button (Matches Orders, Tutorial, etc.) */}
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="flex items-center justify-center text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors focus:outline-none"
          title={currentBranchName}
        >
          {isGlobal ? <Building2 className="h-6 w-6" /> : <MapPin className="h-6 w-6" />}
        </button>

        {/* 2. Modern Dropdown Menu */}
        {isOpen && (
          <div className="absolute right-0 mt-3 w-64 origin-top-right rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 dark:bg-gray-800 dark:ring-gray-700 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
            <div className="py-1 max-h-64 overflow-y-auto custom-scrollbar">
              <button
                onClick={() => { setCurrentBranchId("all"); setIsOpen(false); }}
                className={`flex w-full items-center justify-between px-4 py-3 text-sm transition-colors ${isGlobal ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold' : 'text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700 font-medium'}`}
              >
                <div className="flex items-center gap-2"><Building2 className="h-4 w-4" /> Global View</div>
                {isGlobal && <Check className="h-4 w-4" />}
              </button>
              <div className="my-1 border-t border-gray-100 dark:border-gray-700"></div>
              {branches.map((branch) => (
                <button
                  key={branch.id}
                  onClick={() => { setCurrentBranchId(branch.id); setIsOpen(false); }}
                  className={`flex w-full items-center justify-between px-4 py-3 text-sm transition-colors ${currentBranchId === branch.id && !isGlobal ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold' : 'text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700 font-medium'}`}
                >
                  <div className="flex items-center gap-2 truncate"><MapPin className="h-4 w-4 shrink-0 text-gray-400" /> <span className="truncate">{branch.name}</span></div>
                  {currentBranchId === branch.id && !isGlobal && <Check className="h-4 w-4 shrink-0" />}
                </button>
              ))}
            </div>
            <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50 p-2">
              <button
                onClick={() => { setIsOpen(false); setIsAddModalOpen(true); }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm font-bold text-indigo-600 shadow-sm hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/30 transition-all active:scale-95"
              >
                <Plus className="h-4 w-4" /> Add New Location
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Create Branch Modal (Moved outside to prevent clipping) */}
      {isAddModalOpen && (
        <AddBranchModal onClose={() => setIsAddModalOpen(false)} onSuccess={() => mutate("/api/products?tab=warehouses")} />
      )}
    </>
  );
}

// Sub-component for creating a branch
export const AddBranchModal = ({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) => {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [locationType, setLocationType] = useState("warehouse"); // <-- THIS WAS MISSING
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSaving(true);
    setError("");

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated");
      const token = await user.getIdToken();
      
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: locationType, name: name.trim(), address: address.trim(), phone: "" }),
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to create branch");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-800 border dark:border-gray-700 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-4 mb-5">
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-5 w-5 text-indigo-600" /> New Location
          </h2>
          <button onClick={onClose} className="rounded-full bg-gray-100 p-1.5 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600 transition-colors"><X className="h-5 w-5" /></button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">Location Type <span className="text-red-500">*</span></label>
            <select 
              value={locationType} 
              onChange={(e) => setLocationType(e.target.value)} 
              className="w-full h-11 rounded-xl border border-gray-300 px-4 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white transition-all outline-none bg-white"
            >
              <option value="warehouse">Storefront (Branch)</option>
              <option value="prolocation">Internal Storage (Warehouse)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">Location Name <span className="text-red-500">*</span></label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Downtown Store or Main Backroom" className="w-full h-11 rounded-xl border border-gray-300 px-4 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white transition-all outline-none" required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">Location Address (Optional)</label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. 123 Main St" className="w-full h-11 rounded-xl border border-gray-300 px-4 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white transition-all outline-none" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-6">
            <button type="button" onClick={onClose} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">Cancel</button>
            <button type="submit" disabled={isSaving || !name.trim()} className="flex min-w-[120px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 transition-all active:scale-95">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Location"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};