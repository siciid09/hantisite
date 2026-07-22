"use client";

import React, { useState, useEffect } from "react";
import useSWR, { useSWRConfig } from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { auth } from "@/lib/firebaseConfig";
import dayjs from "dayjs";
import Link from "next/link";
import { useBranch } from "@/app/contexts/BranchContext"; // <-- ADD THIS
// --- Modern Icons ---
import {
  Users, CreditCard, Plus, Trash2, Edit3, X, Loader2,
  AlertTriangle, CheckCircle2, AlertCircle, Search, Mail, Phone, MapPin, 
  BadgeDollarSign, Calendar
} from "lucide-react";
import { cn } from "@/lib/utils";

// -----------------------------------------------------------------------------
// 💰 API Fetcher
// -----------------------------------------------------------------------------
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not authenticated.");
  const token = await user.getIdToken();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    const errorBody = await res.json();
    throw new Error(errorBody.error || `API Error: ${res.status}`);
  }
  return res.json();
};

// -----------------------------------------------------------------------------
// 🎁 Main Customers Page Component
// -----------------------------------------------------------------------------
export default function CustomersModulePage() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("All Customers");
  const [globalError, setGlobalError] = useState<string | null>(null);

  if (authLoading) return <LoadingSpinner />;
  
  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 rounded-full bg-red-50 p-4 dark:bg-red-900/20">
          <AlertTriangle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Authentication Required</h2>
        <p className="mt-2 text-gray-500 dark:text-gray-400">Please log in to manage your customers.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 pt-6 text-gray-900 dark:bg-[#0B0E14] dark:text-gray-100 md:p-8">
      <GlobalErrorToast error={globalError} onClose={() => setGlobalError(null)} />

      {/* --- Header --- */}
      <header className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Customers</h1>
          <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
            Manage your client relationships, details, and outstanding balances.
          </p>
        </div>
      </header>

      {/* --- Modern Tab Navigation --- */}
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* --- Tab Content with Animation --- */}
      <div className="mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeTab === "All Customers" && <CustomerListTab setGlobalError={setGlobalError} />}
        {activeTab === "Customer Balances" && <CustomerBalancesTab setGlobalError={setGlobalError} />}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 🧭 Tab Navigation
// -----------------------------------------------------------------------------
const TABS = [
  { name: "All Customers", icon: Users },
  { name: "Customer Balances", icon: CreditCard },
];

const TabNav = ({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) => (
  <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar">
    {TABS.map((tab) => (
      <button
        key={tab.name}
        onClick={() => onTabChange(tab.name)}
        className={cn(
          "group relative flex flex-shrink-0 items-center gap-2.5 px-5 py-3 text-sm font-bold rounded-xl transition-all duration-300 shadow-sm",
          activeTab === tab.name 
            ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/30 border border-white/10" 
            : "bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
        )}
      >
        <tab.icon className={cn("h-5 w-5 transition-colors", activeTab === tab.name ? "text-white drop-shadow-sm" : "text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300")} />
        <span className={activeTab === tab.name ? "drop-shadow-sm" : ""}>{tab.name}</span>
      </button>
    ))}
  </div>
);

// -----------------------------------------------------------------------------
// 👥 Tab 1: All Customers
// -----------------------------------------------------------------------------
function CustomerListTab({ setGlobalError }: { setGlobalError: (err: string) => void }) {
  const { currentBranchId } = useBranch(); // <-- GET THE ACTIVE BRANCH
  // <-- FIX: Pass branchId to the API -->
  const { data, error, isLoading, mutate } = useSWR(currentBranchId ? `/api/customers?tab=list&branchId=${currentBranchId}` : null, fetcher);
  
  const isGlobal = currentBranchId === 'all';
  const [showGlobalBlocker, setShowGlobalBlocker] = useState(false);

  const runLocalAction = (action: () => void) => {
    if (isGlobal) setShowGlobalBlocker(true);
    else action();
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<any>(null);
  const [confirmDelete, setConfirmDelete] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleDelete = async (id: string) => {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated");
      const token = await user.getIdToken();
      const res = await fetch(`/api/customers?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to delete.");
      mutate(); 
      setConfirmDelete(null); 
    } catch (err: any) {
      setGlobalError(err.message);
      setConfirmDelete(null);
    }
  };

  const filteredData = data?.filter((c: any) => 
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone?.includes(searchQuery)
  );

  return (
    <Card className="p-0">
      {/* --- GLOBAL BLOCKER MODAL --- */}
      {showGlobalBlocker && (
        <ModalBase title="Action Blocked" onClose={() => setShowGlobalBlocker(false)}>
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-full mb-4 border border-red-200 dark:border-red-800">
              <AlertTriangle className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Global View is Read-Only</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
              You cannot add, edit, or delete customers while viewing <strong>All Branches</strong>. Please switch to a specific branch storefront from the sidebar to make changes.
            </p>
            <button onClick={() => setShowGlobalBlocker(false)} className="rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 shadow-sm w-full">
              Understood
            </button>
          </div>
        </ModalBase>
      )}

      {modalOpen && (
        <AddCustomerModal 
          customer={editCustomer} 
          onClose={() => { setModalOpen(false); setEditCustomer(null); }}
          onSuccess={() => { setModalOpen(false); setEditCustomer(null); mutate(); }}
          setGlobalError={setGlobalError}
        />
      )}
      
      {confirmDelete && (
        <ConfirmModal
          title="Delete Customer"
          message={`Are you sure you want to completely remove ${confirmDelete.name} from your records? This cannot be undone.`}
          onConfirm={() => handleDelete(confirmDelete.id)}
          onClose={() => setConfirmDelete(null)}
          confirmText="Yes, Delete Customer"
        />
      )}
      
      {/* Search and Add Bar */}
      <div className="flex flex-col gap-4 border-b border-gray-100 p-5 dark:border-gray-800/60 md:flex-row md:items-center md:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by name or phone..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700/50 dark:bg-gray-800/50 dark:text-white dark:focus:border-blue-400 dark:focus:bg-gray-800"
          />
        </div>
        <button onClick={() => runLocalAction(() => { setEditCustomer(null); setModalOpen(true); })} className="group relative flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/40 active:scale-[0.98] border border-white/10 overflow-hidden">
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <Plus className="h-5 w-5 drop-shadow-sm z-10" /> 
          <span className="drop-shadow-sm tracking-wide z-10">Add Customer</span>
        </button>
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/60">
          <thead className="bg-gray-50/50 dark:bg-gray-800/30">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">Customer Profile</th>
              <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">Contact Details</th>
              <th className="px-6 py-4 text-right text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800/60 dark:bg-[#11151C]">
            {isLoading && (
              <tr>
                <td colSpan={3}><TableLoader /></td>
              </tr>
            )}
            {error && (
              <tr>
                <td colSpan={3} className="p-6"><ErrorDisplay error={error} /></td>
              </tr>
            )}
            {!isLoading && !error && filteredData?.map((c: any) => (
              <tr key={c.id} className="group transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/30">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-4">
                    <Avatar name={c.name} />
                    <div className="flex flex-col">
                      <Link href={`/customers/${c.id}`} className="text-sm font-bold text-gray-900 transition-colors hover:text-blue-600 dark:text-white dark:hover:text-blue-400">
                        {c.name}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate max-w-[200px]">{c.address || 'No address provided'}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col gap-1.5">
                    {c.phone ? (
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300"><Phone className="h-3.5 w-3.5 text-gray-400" /> {c.phone}</div>
                    ) : <span className="text-sm text-gray-400 italic">No phone</span>}
                    {c.email && (
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400"><Mail className="h-3.5 w-3.5 opacity-70" /> {c.email}</div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                    <button onClick={() => runLocalAction(() => { setEditCustomer(c); setModalOpen(true); })} className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-blue-400" title="Edit Profile">
                      <Edit3 className="h-4.5 w-4.5" />
                    </button>
                    <button onClick={() => runLocalAction(() => setConfirmDelete(c))} className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400" title="Delete">
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && filteredData?.length === 0 && (
          <TableEmptyState 
            icon={<Users className="h-10 w-10 text-gray-400" />} 
            title="No Customers Found" 
            message={searchQuery ? "No customers match your search criteria." : "You haven't added any customers to your database yet."} 
          />
        )}
      </div>
    </Card>
  );
}

// -----------------------------------------------------------------------------
// 💳 Tab 2: Customer Balances
// -----------------------------------------------------------------------------
function CustomerBalancesTab({ setGlobalError }: { setGlobalError: (err: string) => void }) {
  const { currentBranchId } = useBranch(); // <-- GET THE ACTIVE BRANCH
  // <-- FIX: Pass branchId to the API -->
  const { data, error, isLoading, mutate } = useSWR(currentBranchId ? `/api/customers?tab=balances&branchId=${currentBranchId}` : null, fetcher);
  
  const isGlobal = currentBranchId === 'all';
  const [showGlobalBlocker, setShowGlobalBlocker] = useState(false);

  const runLocalAction = (action: () => void) => {
    if (isGlobal) setShowGlobalBlocker(true);
    else action();
  };

  const [confirmPay, setConfirmPay] = useState<any | null>(null);

  const handleMarkAsPaid = async (debitId: string) => {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated");
      const token = await user.getIdToken();
      const res = await fetch("/api/customers", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "pay_balance", debitId }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to mark as paid.");
      mutate(); 
      setConfirmPay(null); 
    } catch (err: any) {
      setGlobalError(err.message);
      setConfirmPay(null); 
    }
  };

  return (
    <Card className="p-0 border-orange-200/50 shadow-orange-500/5 dark:border-orange-900/30">
      {/* --- GLOBAL BLOCKER MODAL --- */}
      {showGlobalBlocker && (
        <ModalBase title="Action Blocked" onClose={() => setShowGlobalBlocker(false)}>
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-full mb-4 border border-red-200 dark:border-red-800">
              <AlertTriangle className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Global View is Read-Only</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
              You cannot settle debts while viewing <strong>All Branches</strong>. Please switch to a specific branch storefront from the sidebar to make changes.
            </p>
            <button onClick={() => setShowGlobalBlocker(false)} className="rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 shadow-sm w-full">
              Understood
            </button>
          </div>
        </ModalBase>
      )}

      {confirmPay && (
        <ConfirmModal
          title="Resolve Outstanding Balance"
          message={`Are you confirming that ${confirmPay.clientName} has paid their outstanding debt of $${(confirmPay.amountDue || 0).toFixed(2)}?`}
          onConfirm={() => handleMarkAsPaid(confirmPay.id)}
          onClose={() => setConfirmPay(null)}
          confirmText="Yes, Mark as Paid"
          confirmColor="bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700"
          icon={<BadgeDollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />}
          iconBg="bg-green-100 dark:bg-green-900/30"
        />
      )}
      
      <div className="border-b border-gray-100 bg-orange-50/30 p-5 dark:border-gray-800/60 dark:bg-orange-900/10">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Outstanding Balances</h3>
        <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
          Monitor and resolve unpaid customer debts and credit sales.
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/60">
          <thead className="bg-gray-50/50 dark:bg-gray-800/30">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">Customer Details</th>
              <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">Amount Due</th>
              <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">Sale Date</th>
              <th className="px-6 py-4 text-right text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">Resolution</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800/60 dark:bg-[#11151C]">
            {isLoading && (
              <tr>
                <td colSpan={4}><TableLoader /></td>
              </tr>
            )}
            {error && (
              <tr>
                <td colSpan={4} className="p-6"><ErrorDisplay error={error} /></td>
              </tr>
            )}
            {!isLoading && !error && data?.map((d: any) => (
              <tr key={d.id} className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/30">
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <Avatar name={d.clientName || "Unknown"} />
                    <span className="font-bold text-gray-900 dark:text-white">{d.clientName || "Unknown"}</span>
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-gradient-to-br from-rose-500 to-red-600 px-3 py-1.5 text-base font-black text-white shadow-sm drop-shadow-sm">
                    ${(d.amountDue || 0).toFixed(2)}
                  </span>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-600 dark:text-gray-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    {dayjs(d.createdAt).format("MMM D, YYYY")}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-right">
                  <button onClick={() => setConfirmPay(d)} className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/40 active:scale-[0.98] border border-white/10 overflow-hidden">
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <CheckCircle2 className="h-4 w-4 drop-shadow-sm z-10" /> 
                    <span className="drop-shadow-sm z-10">Settle Debt</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && data?.length === 0 && (
          <TableEmptyState 
            icon={<CheckCircle2 className="h-12 w-12 text-green-500" />} 
            title="All Clear!" 
            message="There are no outstanding customer balances." 
          />
        )}
      </div>
    </Card>
  );
}

// -----------------------------------------------------------------------------
// 📝 Modern Add/Edit Modal
// -----------------------------------------------------------------------------
function AddCustomerModal({ customer, onClose, onSuccess, setGlobalError }: any) {
  const { currentBranchId } = useBranch(); // <-- ADD THIS HERE
  const isEditMode = !!customer;
  const [formData, setFormData] = useState({
    name: customer?.name || "",
    phone: customer?.phone || "",
    email: customer?.email || "",
    address: customer?.address || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!formData.name || !formData.phone) return setError("Name and Phone number are required to create a profile.");

    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated");
     const token = await user.getIdToken();
      
      // <-- FIX: We just use the 'currentBranchId' we already loaded at the top of the Modal!
      const payload = {
        type: isEditMode ? "update_customer" : "new_customer",
        branchId: currentBranchId, 
        ...formData,
        id: isEditMode ? customer.id : undefined,
      };
      const res = await fetch("/api/customers", {
        method: isEditMode ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error((await res.json()).error || "Failed to save customer.");
      onSuccess();
    } catch (err: any) {
      setGlobalError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalBase title={isEditMode ? "Update Customer Profile" : "Create New Customer"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="mt-2 space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormInput label="Full Name *" name="name" icon={Users} placeholder="e.g. Ali Ahmed" value={formData.name} onChange={handleChange} required autoFocus />
          <FormInput label="Phone Number *" name="phone" icon={Phone} placeholder="e.g. 063..." value={formData.phone} onChange={handleChange} required />
        </div>
        <FormInput label="Email Address" name="email" type="email" icon={Mail} placeholder="name@example.com" value={formData.email} onChange={handleChange} />
        <FormInput label="Physical Address" name="address" icon={MapPin} placeholder="City, District, etc." value={formData.address} onChange={handleChange} />
        
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-600 dark:bg-red-900/20 dark:text-red-400">
            <AlertCircle className="h-4 w-4" /> {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 dark:border-gray-800">
          <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="flex min-w-[140px] items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50">
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : (isEditMode ? "Save Profile" : "Create Profile")}
          </button>
        </div>
      </form>
    </ModalBase>
  );
}

// -----------------------------------------------------------------------------
// 🧩 Reusable DRY UI Components
// -----------------------------------------------------------------------------

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#11151C]", className)}>
    {children}
  </div>
);

const Avatar = ({ name }: { name: string }) => {
  const initial = name ? name.charAt(0).toUpperCase() : '?';
  return (
    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-extrabold text-white shadow-inner ring-2 ring-white dark:ring-[#11151C]">
      {initial}
    </div>
  );
};

const FormInput = ({ label, name, icon: Icon, value, onChange, ...props }: any) => (
  <div>
    <label htmlFor={name} className="mb-1.5 block text-sm font-bold text-gray-800 dark:text-gray-200">{label}</label>
    <div className="relative">
      {Icon && <Icon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />}
      <input
        id={name} name={name} value={value} onChange={onChange}
        className={cn(
          "h-11 w-full rounded-xl border border-gray-300 bg-white text-sm text-gray-900 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800/50 dark:text-white dark:focus:border-blue-400 dark:focus:bg-gray-800",
          Icon ? "pl-10 pr-4" : "px-4"
        )}
        {...props}
      />
    </div>
  </div>
);

const ModalBase = ({ title, onClose, children }: { title: string, onClose: () => void, children: React.ReactNode }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-gray-800 dark:bg-[#11151C] animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
        <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">{title}</h3>
        <button onClick={onClose} className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  </div>
);

const ConfirmModal = ({ title, message, onClose, onConfirm, confirmText = "Confirm", confirmColor = "bg-red-600 hover:bg-red-700", icon, iconBg }: any) => (
  <ModalBase title={title} onClose={onClose}>
    <div className="flex flex-col items-center pt-2 text-center">
      <div className={cn("mb-4 rounded-full p-4 ring-8", iconBg || "bg-red-50 ring-red-50 dark:bg-red-900/20 dark:ring-red-900/10")}>
        {icon || <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />}
      </div>
      <p className="text-base font-medium text-gray-600 dark:text-gray-300">{message}</p>
      <div className="mt-8 flex w-full gap-3">
        <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className={cn("flex-1 rounded-xl py-3 text-sm font-bold text-white shadow-md transition-all active:scale-[0.98]", confirmColor)}>
          {confirmText}
        </button>
      </div>
    </div>
  </ModalBase>
);

const GlobalErrorToast = ({ error, onClose }: { error: string | null, onClose: () => void }) => {
  useEffect(() => {
    if (error) { const timer = setTimeout(onClose, 5000); return () => clearTimeout(timer); }
  }, [error, onClose]);
  if (!error) return null;
  return (
    <div className="fixed left-1/2 top-6 z-[100] flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-red-600 px-5 py-3 text-white shadow-2xl animate-in fade-in slide-in-from-top-4">
      <AlertCircle className="h-5 w-5 flex-shrink-0" />
      <span className="text-sm font-bold">{error}</span>
      <button onClick={onClose} className="ml-2 rounded-full p-1 opacity-80 transition-opacity hover:opacity-100"><X className="h-4 w-4" /></button>
    </div>
  );
};

const TableEmptyState = ({ icon, title, message }: { icon: React.ReactNode, title: string, message: string }) => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    <div className="mb-4 rounded-full bg-gray-50 p-4 ring-8 ring-gray-50/50 dark:bg-gray-800/50 dark:ring-gray-800/20">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
    <p className="mt-1 max-w-sm text-sm font-medium text-gray-500 dark:text-gray-400">{message}</p>
  </div>
);

const TableLoader = () => (
  <div className="flex w-full justify-center p-12">
    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
  </div>
);

const LoadingSpinner = () => (
  <div className="flex min-h-[60vh] w-full items-center justify-center">
    <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
  </div>
);

const ErrorDisplay = ({ error }: { error: Error }) => {
  // Extract the Firebase URL if it exists in the error message
  const urlMatch = error.message.match(/(https:\/\/console\.firebase\.google\.com[^\s]+)/);
  const indexUrl = urlMatch ? urlMatch[0] : null;
  const cleanMessage = indexUrl ? error.message.replace(indexUrl, '').trim() : error.message;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-6 w-6 flex-shrink-0" />
        <div>
          <h3 className="font-bold text-lg">Failed to load data</h3>
          <p className="text-sm font-medium mt-1">{cleanMessage}</p>
        </div>
      </div>
      
      {/* If we found an index URL, show a massive button to fix it! */}
      {indexUrl && (
        <a 
          href={indexUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-red-700 active:scale-95 dark:bg-red-700 dark:hover:bg-red-800"
        >
          Fix this in Firebase Console 🚀
        </a>
      )}
    </div>
  );
};