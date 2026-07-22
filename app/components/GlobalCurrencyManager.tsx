"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, X, Check, Loader2, DollarSign, AlertCircle } from "lucide-react";
import { auth } from "@/lib/firebaseConfig";

interface Currency {
  id: string;
  code: string;
}

export default function GlobalCurrencyManager() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  // Add State
  const [newCurrency, setNewCurrency] = useState("");

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  // Fetch Currencies
  const fetchCurrencies = async () => {
    try {
      const res = await fetch("/api/currencies");
      const data = await res.json();
      if (data.currencies) setCurrencies(data.currencies);
    } catch (err) {
      console.error("Failed to load currencies", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrencies();
  }, []);

  // Auto-uppercase and clean input (Letters only, max 5 chars)
  const formatCurrency = (val: string) => val.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

  // Add Handler
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCurrency) return;
    if (currencies.some(c => c.code === newCurrency)) {
      setError("Currency already exists!");
      return;
    }

    setIsProcessing(true);
    setError("");
    try {
      const user = auth.currentUser;
      const token = await user?.getIdToken();
      
      const res = await fetch("/api/currencies", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: newCurrency }),
      });
      
      if (!res.ok) throw new Error("Failed to add currency");
      
      setNewCurrency("");
      await fetchCurrencies(); // Refresh list
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Update Handler
  const handleUpdate = async (id: string) => {
    if (!editValue) return;
    setIsProcessing(true);
    try {
      const user = auth.currentUser;
      const token = await user?.getIdToken();

      await fetch(`/api/currencies?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: editValue }),
      });
      
      setEditingId(null);
      await fetchCurrencies();
    } catch (err: any) {
      setError("Failed to update currency");
    } finally {
      setIsProcessing(false);
    }
  };

  // Delete Handler
  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this currency from the global list?")) return;
    setIsProcessing(true);
    try {
      const user = auth.currentUser;
      const token = await user?.getIdToken();

      await fetch(`/api/currencies?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      
      await fetchCurrencies();
    } catch (err: any) {
      setError("Failed to delete currency");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 max-w-lg">
      <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4 dark:border-gray-700">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
          <DollarSign className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Global Currencies</h2>
          <p className="text-xs text-gray-500">Manage the master list of available currencies.</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      )}

      {/* Add New Currency Form */}
      <form onSubmit={handleAdd} className="mb-6 flex gap-2">
        <input
          type="text"
          placeholder="e.g. USD, EUR"
          value={newCurrency}
          onChange={(e) => setNewCurrency(formatCurrency(e.target.value))}
          disabled={isProcessing}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-bold shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white placeholder:font-normal"
        />
        <button
          type="submit"
          disabled={!newCurrency || isProcessing}
          className="flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isProcessing && !editingId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add
        </button>
      </form>

      {/* Currency List */}
      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>
      ) : (
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
          {currencies.length === 0 ? (
            <p className="text-center text-sm text-gray-500 py-4">No currencies found.</p>
          ) : (
            currencies.map((currency) => (
              <div key={currency.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-900/50">
                
                {/* Editing Mode */}
                {editingId === currency.id ? (
                  <div className="flex w-full items-center gap-2">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(formatCurrency(e.target.value))}
                      className="w-24 rounded-md border border-blue-300 px-2 py-1 text-sm font-bold focus:outline-none dark:bg-gray-800 dark:text-white"
                      autoFocus
                    />
                    <div className="ml-auto flex gap-1">
                      <button onClick={() => handleUpdate(currency.id)} className="rounded p-1.5 text-green-600 hover:bg-green-100 dark:text-green-400 dark:hover:bg-green-900/30">
                        <Check className="h-4 w-4" />
                      </button>
                      <button onClick={() => setEditingId(null)} className="rounded p-1.5 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  
                  /* Normal View Mode */
                  <>
                    <span className="font-bold text-gray-900 dark:text-white tracking-wider">{currency.code}</span>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => { setEditingId(currency.id); setEditValue(currency.code); }} 
                        className="rounded p-1.5 text-gray-400 hover:bg-gray-200 hover:text-blue-600 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(currency.id)} 
                        className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}