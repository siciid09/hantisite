"use client";

import React, { useState, Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import useSWR, { useSWRConfig } from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { auth } from "@/lib/firebaseConfig";
import dayjs from "dayjs";
import { cn } from "@/lib/utils";
import { useBranch } from "@/app/contexts/BranchContext";
import {
  Briefcase, DollarSign, Plus, Search, ChevronLeft,
  ChevronRight, X, Loader2, Phone, MessageSquare, AlertOctagon,
  Eye, Building2, User, MessageCircle, Mail, MapPin,
  TrendingUp, AlertCircle, Save, Calendar, CreditCard,
  Pencil, CheckCircle2, BadgeDollarSign, AlertTriangle
} from "lucide-react";

// -----------------------------------------------------------------------------
// 💰 API Fetcher & Utilities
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

const formatCurrency = (amount: number | undefined | null, currency: string = "USD"): string => {
  if (amount == null) return "N/A";
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  }
  return `${currency} ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount)}`;
};

// -----------------------------------------------------------------------------
// 🎁 Suspense Wrapper
// -----------------------------------------------------------------------------
export default function SuppliersPageWrapper() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <SuppliersPage />
    </Suspense>
  );
}

// -----------------------------------------------------------------------------
// 📝 Main Suppliers Page Component
// -----------------------------------------------------------------------------
const navLinks = [
  { id: "list", label: "All Suppliers", icon: Briefcase },
  { id: "payables", label: "Supplier Payments", icon: DollarSign },
];

function SuppliersPage() {
  const { user, loading: authLoading } = useAuth();
  const { currentBranchId } = useBranch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate } = useSWRConfig();

  const isGlobal = currentBranchId === 'all';
  const [showGlobalBlocker, setShowGlobalBlocker] = useState(false);

  // The Magic Interceptor: Wraps button clicks!
  const runLocalAction = (action: any) => {
    if (isGlobal) setShowGlobalBlocker(true);
    else action();
  };

  // State
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);
  const [supplierForm, setSupplierForm] = useState<{ open: boolean; data: any | null }>({ open: false, data: null });
  const [isPayModalOpen, setIsPayModalOpen] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState<any | null>(null);

  const view = searchParams.get("view") || "list";
  const page = parseInt(searchParams.get("page") || "1");
  const searchQuery = searchParams.get("searchQuery") || "";

  // --- SWR Data Fetching ---
  const getApiUrl = () => {
    const params = new URLSearchParams();
    params.append("page", String(page));
    params.append("searchQuery", searchQuery);
    if (currentBranchId && currentBranchId !== "all") params.append("branchId", currentBranchId);
    
    if (view === 'list') return `/api/suppliers?${params.toString()}`;
    if (view === 'payables') {
      params.append("status", "pending");
      return `/api/purchases?${params.toString()}`;
    }
    return null;
  };

  const apiUrl = getApiUrl();
  const { data: apiData, error, isLoading: dataIsLoading } = useSWR(!authLoading && user ? apiUrl : null, fetcher);
  const isLoading = authLoading || dataIsLoading;

  // --- Handlers ---
  const handleTabChange = (newView: string) => router.push(`/suppliers?view=${newView}&page=1&searchQuery=${searchQuery}`);
  const handlePageChange = (newPage: number) => router.push(`/suppliers?view=${view}&page=${newPage}&searchQuery=${searchQuery}`);
  
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newSearch = formData.get("search") as string;
    router.push(`/suppliers?view=${view}&page=1&searchQuery=${newSearch}`);
  };

  const handleActionSuccess = (msg?: string) => {
    mutate(apiUrl); 
    setSupplierForm({ open: false, data: null });
    setIsPayModalOpen(null);
    if (msg) {
      setGlobalSuccess(msg);
      setTimeout(() => setGlobalSuccess(null), 4000);
    }
  };

  if (!user && !authLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 rounded-full bg-red-50 p-4 dark:bg-red-900/20"><AlertTriangle className="h-8 w-8 text-red-500" /></div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Authentication Required</h2>
        <p className="mt-2 text-gray-500 dark:text-gray-400">Please log in to manage your suppliers.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 pt-6 text-gray-900 dark:bg-[#0B0E14] dark:text-gray-100 md:p-8">
      
      {/* Global Toasts */}
      <GlobalToast message={globalError} type="error" onClose={() => setGlobalError(null)} />
      <GlobalToast message={globalSuccess} type="success" onClose={() => setGlobalSuccess(null)} />

      {/* --- GLOBAL BLOCKER MODAL --- */}
      {showGlobalBlocker && (
        <ModalBase title="Action Blocked" onClose={() => setShowGlobalBlocker(false)} size="md">
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-full mb-4 border border-red-200 dark:border-red-800">
              <AlertTriangle className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Global View is Read-Only</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
              You cannot add, edit, or pay suppliers while viewing <strong>All Branches</strong>. Please switch to a specific branch storefront from the sidebar to make changes.
            </p>
            <button onClick={() => setShowGlobalBlocker(false)} className="rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 shadow-sm w-full">
              Understood
            </button>
          </div>
        </ModalBase>
      )}

      {/* --- Header --- */}
      <header className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Suppliers</h1>
          <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
            Manage vendor relations, tracking, and outstanding payables.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {view === 'list' && (
            <button
              onClick={() => runLocalAction(() => setSupplierForm({ open: true, data: null }))}
              className="group relative flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/40 active:scale-[0.98] border border-white/10 overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Plus className="h-5 w-5 drop-shadow-sm z-10" /> 
              <span className="drop-shadow-sm tracking-wide z-10">Add Supplier</span>
            </button>
          )}
        </div>
      </header>

      {/* --- Modern Tabs --- */}
      <div className="mb-6 flex gap-3 overflow-x-auto pb-4 hide-scrollbar">
        {navLinks.map((link) => (
          <button
            key={link.id}
            onClick={() => handleTabChange(link.id)}
            className={cn(
              "group relative flex flex-shrink-0 items-center gap-2.5 px-5 py-3 text-sm font-bold rounded-xl transition-all duration-300 shadow-sm",
              view === link.id 
                ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/30 border border-white/10" 
                : "bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
            )}
          >
            <link.icon className={cn("h-5 w-5 transition-colors", view === link.id ? "text-white drop-shadow-sm" : "text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300")} />
            <span className={view === link.id ? "drop-shadow-sm" : ""}>{link.label}</span>
          </button>
        ))}
      </div>

      {/* --- Search Bar --- */}
      <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            name="search"
            defaultValue={searchQuery}
            placeholder={view === 'list' ? "Search suppliers by name or phone..." : "Search pending orders..."}
            className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-800 dark:bg-[#11151C] dark:text-white dark:focus:border-blue-400"
          />
        </div>
        <button type="submit" className="h-11 rounded-xl bg-gray-900 px-6 text-sm font-bold text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200">
          Search
        </button>
      </form>

      {/* --- Main Content Area --- */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {isLoading && <LoadingSpinner />}
        {error && <ErrorDisplay error={error} />}
        
        {apiData && !isLoading && !error && (
          <Card className="p-0 overflow-hidden">
            {view === 'list' && (
              <SupplierList
                suppliers={apiData.suppliers || apiData.data || []}
                onView={setIsViewModalOpen}
                onEdit={(s: any) => runLocalAction(() => setSupplierForm({ open: true, data: s }))}
              />
            )}

            {view === 'payables' && (
              <SupplierPayablesList
                payables={apiData.purchases || []}
                onRecordPayment={(po: any) => runLocalAction(() => setIsPayModalOpen(po))}
              />
            )}

            {apiData.pagination && (
              <div className="border-t border-gray-100 p-4 dark:border-gray-800/60">
                <Pagination currentPage={apiData.pagination.currentPage} hasMore={apiData.pagination.hasMore} onPageChange={handlePageChange} />
              </div>
            )}
          </Card>
        )}
      </div>

      {/* --- Modals --- */}
      {supplierForm.open && (
        <SupplierFormModal
          supplierToEdit={supplierForm.data}
          onClose={() => setSupplierForm({ open: false, data: null })}
          onSuccess={() => handleActionSuccess(supplierForm.data ? "Supplier updated successfully!" : "Supplier created successfully!")}
          onError={setGlobalError}
        />
      )}
      
      {isPayModalOpen && (
        <RecordPaymentModal
          purchaseOrder={isPayModalOpen}
          onClose={() => setIsPayModalOpen(null)}
          onSuccess={() => handleActionSuccess("Payment recorded successfully!")}
          onError={setGlobalError}
        />
      )}
      
      {isViewModalOpen && (
        <ViewSupplierModal
          supplier={isViewModalOpen}
          onClose={() => setIsViewModalOpen(null)}
        />
      )}

      <ConfirmModalController />
    </div>
  );
}

// -----------------------------------------------------------------------------
// 🧩 Tab 1: All Suppliers List
// -----------------------------------------------------------------------------
const SupplierList = ({ suppliers, onView, onEdit }: { suppliers: any[], onView: (s: any) => void, onEdit: (s: any) => void }) => {
  if (!suppliers?.length) return <TableEmptyState icon={<Briefcase className="h-10 w-10 text-gray-400" />} title="No Suppliers Found" message="You haven't added any suppliers to your directory yet." />;
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/60">
        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
          <tr>
            <Th>Supplier Details</Th>
            <Th>Contact</Th>
            <Th>Total Owed</Th>
            <Th>Total Spent</Th>
            <Th align="right">Actions</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800/60 dark:bg-[#11151C]">
          {suppliers.map((s) => (
            <tr key={s.id} className="group transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/30">
              <Td>
                <div className="flex items-center gap-4">
                  <Avatar name={s.name} />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-900 dark:text-white">{s.name}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                      <User className="h-3 w-3" /> {s.contactPerson || 'No contact person'}
                    </span>
                  </div>
                </div>
              </Td>
              <Td>
                <div className="flex flex-col gap-1.5">
                  {s.phone ? <span className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300"><Phone className="h-3.5 w-3.5 text-gray-400" /> {s.phone}</span> : <span className="text-sm text-gray-400 italic">No phone</span>}
                  {s.email && <span className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400"><Mail className="h-3.5 w-3.5 opacity-70" /> {s.email}</span>}
                </div>
              </Td>
              <Td>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-gradient-to-br from-rose-500 to-red-600 px-3 py-1.5 text-base font-black text-white shadow-sm drop-shadow-sm">
                  {formatCurrency(s.totalOwed, "USD")}
                </span>
              </Td>
              <Td>
                <span className="text-sm font-black text-green-600 dark:text-green-400">
                  {formatCurrency(s.totalSpent, "USD")}
                </span>
              </Td>
              <Td align="right">
                <div className="flex items-center justify-end gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                  <ActionBtn icon={Eye} onClick={() => onView(s)} title="View Profile" />
                  <ActionBtn icon={Pencil} onClick={() => onEdit(s)} title="Edit Supplier" color="text-blue-600" hover="hover:bg-blue-50 dark:hover:bg-blue-900/20" />
                  {s.phone && <ActionLink icon={Phone} href={`tel:${s.phone}`} title="Call" color="text-green-600" hover="hover:bg-green-50 dark:hover:bg-green-900/20" />}
                  {(s.whatsapp || s.phone) && <ActionLink icon={MessageSquare} href={`https://wa.me/${s.whatsapp || s.phone}`} title="WhatsApp" color="text-green-600" hover="hover:bg-green-50 dark:hover:bg-green-900/20" target="_blank" />}
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// -----------------------------------------------------------------------------
// 💳 Tab 2: Supplier Payables List
// -----------------------------------------------------------------------------
const SupplierPayablesList = ({ payables, onRecordPayment }: { payables: any[], onRecordPayment: (po: any) => void }) => {
  if (!payables?.length) return <TableEmptyState icon={<BadgeDollarSign className="h-10 w-10 text-gray-400" />} title="All Clear!" message="There are no pending payments to any suppliers." />;
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/60">
        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
          <tr>
            <Th>Order ID</Th>
            <Th>Supplier</Th>
            <Th>Purchase Date</Th>
            <Th>Amount Owed</Th>
            <Th align="right">Action</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800/60 dark:bg-[#11151C]">
          {payables.map((po) => (
            <tr key={po.id} className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/30">
              <Td><span className="font-bold text-gray-900 dark:text-white uppercase">#{po.id.substring(0, 8)}</span></Td>
              <Td>
                <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-gray-200">
                  <Building2 className="h-4 w-4 text-gray-400" /> {po.supplierName}
                </div>
              </Td>
              <Td>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <Calendar className="h-4 w-4" /> {dayjs(po.purchaseDate).format("DD MMM YYYY")}
                </div>
              </Td>
              <Td>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-gradient-to-br from-rose-500 to-red-600 px-3 py-1.5 text-base font-black text-white shadow-sm drop-shadow-sm">
                  {formatCurrency(po.remainingAmount, po.currency)}
                </span>
              </Td>
              <Td align="right">
                <button
                  onClick={() => onRecordPayment(po)}
                  className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/40 active:scale-[0.98] border border-white/10 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CreditCard className="h-4 w-4 drop-shadow-sm z-10" /> 
                  <span className="drop-shadow-sm z-10">Settle Debt</span>
                </button>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// -----------------------------------------------------------------------------
// 📝 Modals
// -----------------------------------------------------------------------------

// --- Add/Edit Supplier Form Modal ---
const SupplierFormModal = ({ onClose, onSuccess, supplierToEdit, onError }: any) => {
  const { currentBranchId } = useBranch();
  const isEditMode = !!supplierToEdit;
  const [formData, setFormData] = useState({
    name: supplierToEdit?.name || "",
    contactPerson: supplierToEdit?.contactPerson || "",
    phone: supplierToEdit?.phone || "",
    whatsapp: supplierToEdit?.whatsapp || "",
    email: supplierToEdit?.email || "",
    address: supplierToEdit?.address || ""
  });
  const [isSaving, setIsSaving] = useState(false);
  const [localError, setLocalError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return setLocalError("Supplier Name and Phone are mandatory.");
    setIsSaving(true); setLocalError("");

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated.");
      const token = await user.getIdToken();
      
      const payload = isEditMode ? { ...formData, id: supplierToEdit.id } : { ...formData, branchId: currentBranchId };
      const res = await fetch("/api/suppliers", {
        method: isEditMode ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error((await res.json()).error || `Failed to ${isEditMode ? 'update' : 'save'} supplier.`);
      onSuccess();
    } catch (err: any) {
      setLocalError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ModalBase title={isEditMode ? "Update Supplier Profile" : "Register New Supplier"} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} className="mt-2 space-y-6">
        
        <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-5 dark:border-gray-800/60 dark:bg-gray-800/20">
          <h4 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            <Building2 className="h-4 w-4" /> Business Identity
          </h4>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormInput label="Supplier / Company Name *" name="name" icon={Briefcase} placeholder="e.g. Global Trading Co." value={formData.name} onChange={handleChange} required autoFocus />
            </div>
            <div className="sm:col-span-2">
              <FormInput label="Primary Contact Person" name="contactPerson" icon={User} placeholder="e.g. Ahmed Ali" value={formData.contactPerson} onChange={handleChange} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-5 dark:border-gray-800/60 dark:bg-gray-800/20">
          <h4 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            <Phone className="h-4 w-4" /> Contact Information
          </h4>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormInput label="Phone Number *" name="phone" icon={Phone} placeholder="e.g. 063..." value={formData.phone} onChange={handleChange} required />
            <FormInput label="WhatsApp Number" name="whatsapp" icon={MessageCircle} placeholder="e.g. +252..." value={formData.whatsapp} onChange={handleChange} />
            <div className="sm:col-span-2">
              <FormInput label="Email Address" name="email" type="email" icon={Mail} placeholder="info@example.com" value={formData.email} onChange={handleChange} />
            </div>
            <div className="sm:col-span-2">
              <FormInput label="Physical Address" name="address" icon={MapPin} placeholder="Street, City, Region" value={formData.address} onChange={handleChange} />
            </div>
          </div>
        </div>

        {localError && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-600 dark:bg-red-900/20 dark:text-red-400">
            <AlertCircle className="h-5 w-5" /> {localError}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-6 dark:border-gray-800">
          <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
            Cancel
          </button>
          <button type="submit" disabled={isSaving} className="flex min-w-[140px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50">
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Save className="h-4 w-4" /> {isEditMode ? "Update" : "Save"} Supplier</>}
          </button>
        </div>
      </form>
    </ModalBase>
  );
};

// --- Record Payment Modal ---
const RecordPaymentModal = ({ purchaseOrder: po, onClose, onSuccess, onError }: any) => {
  const [amountPaid, setAmountPaid] = useState(po.remainingAmount.toString());
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
  const [isSaving, setIsSaving] = useState(false);
  const [localError, setLocalError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const paid = parseFloat(amountPaid);
    if (!paid || paid <= 0) return setLocalError("Please enter a valid amount greater than 0.");
    if (paid > po.remainingAmount + 0.01) return setLocalError("Payment cannot exceed the remaining debt.");

    setIsSaving(true); setLocalError("");
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated.");
      const token = await user.getIdToken();
      const res = await fetch(`/api/purchases`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ purchaseId: po.id, paymentAmount: paid }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to record payment.");
      onSuccess();
    } catch (err: any) {
      setLocalError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ModalBase title={`Issue Payment: PO #${po.id.substring(0, 8).toUpperCase()}`} onClose={onClose} size="md">
      <form onSubmit={handleSubmit} className="mt-2 space-y-5">
        <div className="flex items-center justify-between rounded-2xl border border-blue-100 bg-blue-50 p-5 dark:border-blue-900/30 dark:bg-blue-900/10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Supplier</p>
            <p className="mt-1 font-bold text-gray-900 dark:text-white">{po.supplierName}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Remaining Debt</p>
            <p className="mt-1 text-2xl font-black text-gray-900 dark:text-white">{formatCurrency(po.remainingAmount, po.currency)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <FormInput label="Amount to Pay *" name="amountPaid" type="number" step="0.01" icon={DollarSign} value={amountPaid} onChange={(e: any) => setAmountPaid(e.target.value)} required autoFocus />
          <div>
            <label className="mb-1.5 block text-sm font-bold text-gray-800 dark:text-gray-200">Payment Method *</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="h-11 w-full rounded-xl border border-gray-300 bg-white px-4 text-sm text-gray-900 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800/50 dark:text-white"
            >
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
              <option value="Zaad">Zaad</option>
              <option value="eDahab">eDahab</option>
            </select>
          </div>
        </div>

        {localError && <div className="rounded-xl bg-red-50 p-4 text-sm font-bold text-red-600 dark:bg-red-900/20 dark:text-red-400">{localError}</div>}

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-6 dark:border-gray-800">
          <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">Cancel</button>
          <button type="submit" disabled={isSaving} className="flex min-w-[140px] items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:bg-green-700 active:scale-[0.98] disabled:opacity-50">
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <><CheckCircle2 className="h-4 w-4" /> Confirm Payment</>}
          </button>
        </div>
      </form>
    </ModalBase>
  );
};

// --- View Supplier Modal ---
const ViewSupplierModal = ({ supplier, onClose }: { supplier: any, onClose: () => void }) => {
  const { data: purchaseData, error, isLoading } = useSWR(supplier ? `/api/purchases?supplierId=${supplier.id}` : null, fetcher);

  return (
    <ModalBase title="Supplier Overview" onClose={onClose} size="xl">
      <div className="mt-2">
        {/* Hero Section */}
        <div className="flex flex-col gap-6 rounded-3xl border border-gray-100 bg-gradient-to-br from-white to-blue-50/50 p-6 shadow-sm dark:border-gray-800/60 dark:from-[#11151C] dark:to-blue-900/10 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-3xl font-extrabold text-white shadow-lg ring-4 ring-white dark:ring-gray-900">
            {supplier.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">{supplier.name}</h2>
            <div className="mt-3 flex flex-wrap gap-4">
              <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-semibold text-gray-600 shadow-sm ring-1 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700">
                <User className="h-4 w-4 text-blue-500" /> {supplier.contactPerson || "No contact person"}
              </span>
              {supplier.address && (
                <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-semibold text-gray-600 shadow-sm ring-1 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700">
                  <MapPin className="h-4 w-4 text-red-500" /> {supplier.address}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Contact Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InfoCard icon={Phone} label="Phone" value={supplier.phone || "N/A"} color="text-gray-500" />
          <InfoCard icon={MessageSquare} label="WhatsApp" value={supplier.whatsapp || "N/A"} color="text-green-500" />
          <InfoCard icon={Mail} label="Email" value={supplier.email || "N/A"} color="text-blue-500" />
        </div>

        {/* Financial Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-red-100 bg-red-50 p-6 dark:border-red-900/30 dark:bg-red-900/10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">Total Outstanding</p>
              <p className="mt-1 text-3xl font-black text-red-700 dark:text-red-400">{formatCurrency(supplier.totalOwed, "USD")}</p>
            </div>
            <div className="rounded-full bg-white p-3 shadow-sm dark:bg-red-900/30"><AlertOctagon className="h-8 w-8 text-red-500" /></div>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-green-100 bg-green-50 p-6 dark:border-green-900/30 dark:bg-green-900/10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-green-600 dark:text-green-400">Lifetime Spent</p>
              <p className="mt-1 text-3xl font-black text-green-700 dark:text-green-400">{formatCurrency(supplier.totalSpent, "USD")}</p>
            </div>
            <div className="rounded-full bg-white p-3 shadow-sm dark:bg-green-900/30"><TrendingUp className="h-8 w-8 text-green-500" /></div>
          </div>
        </div>

        {/* Purchase History */}
        <div className="mt-8">
          <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Purchase History</h3>
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800/60 dark:bg-[#11151C]">
            {isLoading && <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>}
            {error && <div className="p-4"><ErrorDisplay error={error} /></div>}
            {purchaseData && (
              <div className="max-h-64 overflow-y-auto custom-scrollbar">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/60">
                  <thead className="sticky top-0 bg-gray-50/90 backdrop-blur-md dark:bg-gray-800/90">
                    <tr>
                      <Th>Date</Th>
                      <Th align="right">Total</Th>
                      <Th align="right">Remaining</Th>
                      <Th align="center">Status</Th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60">
                    {purchaseData.purchases.length === 0 ? (
                      <tr><td colSpan={4} className="p-8 text-center text-sm font-medium text-gray-500">No purchase records found.</td></tr>
                    ) : (
                      purchaseData.purchases.map((po: any) => (
                        <tr key={po.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                          <Td><span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-gray-400" /> {dayjs(po.purchaseDate).format("DD MMM YY")}</span></Td>
                          <Td align="right"><span className="font-bold text-gray-900 dark:text-white">{formatCurrency(po.totalAmount, po.currency)}</span></Td>
                          <Td align="right"><span className={cn("font-bold", po.remainingAmount > 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400")}>{formatCurrency(po.remainingAmount, po.currency)}</span></Td>
                          <Td align="center">
                            <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide", 
                              po.status === 'received' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                              po.status === 'ordered' ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                              "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                            )}>
                              {po.status}
                            </span>
                          </Td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalBase>
  );
};

// -----------------------------------------------------------------------------
// 🧩 UI Utilities & Base Components
// -----------------------------------------------------------------------------

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800/60 dark:bg-[#11151C]", className)}>
    {children}
  </div>
);

const Avatar = ({ name }: { name: string }) => (
  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-extrabold text-white shadow-inner ring-2 ring-white dark:ring-[#11151C]">
    {name ? name.charAt(0).toUpperCase() : '?'}
  </div>
);

const InfoCard = ({ icon: Icon, label, value, color }: any) => (
  <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800/60 dark:bg-gray-900/50">
    <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
      <Icon className={cn("h-4 w-4", color)} /> {label}
    </div>
    <p className="truncate text-base font-semibold text-gray-900 dark:text-white">{value}</p>
  </div>
);

const ActionBtn = ({ icon: Icon, onClick, title, color = "text-gray-500", hover = "hover:bg-gray-100 dark:hover:bg-gray-800" }: any) => (
  <button onClick={onClick} title={title} className={cn("rounded-lg p-2 transition-colors dark:text-gray-400 dark:hover:text-white", color, hover)}>
    <Icon className="h-4.5 w-4.5" />
  </button>
);

const ActionLink = ({ icon: Icon, href, title, target, color = "text-gray-500", hover = "hover:bg-gray-100 dark:hover:bg-gray-800" }: any) => (
  <a href={href} title={title} target={target} rel={target === "_blank" ? "noopener noreferrer" : undefined} className={cn("rounded-lg p-2 transition-colors dark:text-gray-400 dark:hover:text-white", color, hover)}>
    <Icon className="h-4.5 w-4.5" />
  </a>
);

const Th = ({ children, align = "left" }: { children: React.ReactNode, align?: "left" | "center" | "right" }) => (
  <th className={cn("px-6 py-4 text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400", `text-${align}`)}>
    {children}
  </th>
);

const Td = ({ children, align = "left" }: { children: React.ReactNode, align?: "left" | "center" | "right" }) => (
  <td className={cn("whitespace-nowrap px-6 py-5 text-sm", `text-${align}`)}>
    {children}
  </td>
);

const FormInput = ({ label, name, icon: Icon, value, onChange, ...props }: any) => (
  <div>
    <label htmlFor={name} className="mb-1.5 block text-sm font-bold text-gray-800 dark:text-gray-200">{label}</label>
    <div className="relative">
      {Icon && <Icon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />}
      <input id={name} name={name} value={value} onChange={onChange} className={cn("h-11 w-full rounded-xl border border-gray-300 bg-white text-sm text-gray-900 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800/50 dark:text-white dark:focus:border-blue-400", Icon ? "pl-10 pr-4" : "px-4")} {...props} />
    </div>
  </div>
);

const ModalBase = ({ title, onClose, children, size = "md" }: { title: string, onClose: () => void, children: React.ReactNode, size?: "sm" | "md" | "lg" | "xl" }) => {
  const sizes = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div className={cn("w-full rounded-3xl bg-white p-6 shadow-2xl dark:border dark:border-gray-800 dark:bg-[#11151C] animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto custom-scrollbar", sizes[size])} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800/60">
          <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
};

// Global Store for Confirm Modal (Simple Implementation without Context for single file)
let setConfirmModal: any;
const ConfirmModalController = () => {
  const [modal, setModal] = useState<any>({ isOpen: false });
  setConfirmModal = setModal;
  if (!modal.isOpen) return null;
  return (
    <ModalBase title={modal.title} onClose={() => setModal({ isOpen: false })}>
      <div className="flex flex-col items-center pt-2 text-center">
        <div className="mb-4 rounded-full bg-red-50 p-4 ring-8 ring-red-50 dark:bg-red-900/20 dark:ring-red-900/10">
          <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />
        </div>
        <p className="text-base font-medium text-gray-600 dark:text-gray-300">{modal.message}</p>
        <div className="mt-8 flex w-full gap-3">
          <button onClick={() => setModal({ isOpen: false })} className="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">Cancel</button>
          <button onClick={modal.onConfirm} className="flex-1 rounded-xl bg-red-600 py-3 text-sm font-bold text-white shadow-md transition-all active:scale-[0.98] hover:bg-red-700">Confirm</button>
        </div>
      </div>
    </ModalBase>
  );
};

const GlobalToast = ({ message, type, onClose }: { message: string | null, type: "success" | "error", onClose: () => void }) => {
  useEffect(() => { if (message) { const timer = setTimeout(onClose, 4000); return () => clearTimeout(timer); } }, [message, onClose]);
  if (!message) return null;
  const isError = type === "error";
  return (
    <div className={cn("fixed left-1/2 top-6 z-[200] flex -translate-x-1/2 items-center gap-3 rounded-2xl px-5 py-3 text-white shadow-2xl animate-in fade-in slide-in-from-top-4", isError ? "bg-red-600" : "bg-green-600")}>
      {isError ? <AlertCircle className="h-5 w-5 flex-shrink-0" /> : <CheckCircle2 className="h-5 w-5 flex-shrink-0" />}
      <span className="text-sm font-bold">{message}</span>
      <button onClick={onClose} className="ml-2 rounded-full p-1 opacity-80 transition-opacity hover:opacity-100"><X className="h-4 w-4" /></button>
    </div>
  );
};

const TableEmptyState = ({ icon, title, message }: { icon: React.ReactNode, title: string, message: string }) => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    <div className="mb-4 rounded-full bg-gray-50 p-4 ring-8 ring-gray-50/50 dark:bg-gray-800/50 dark:ring-gray-800/20">{icon}</div>
    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{title}</h3>
    <p className="max-w-sm text-sm font-medium text-gray-500 dark:text-gray-400">{message}</p>
  </div>
);

const TableLoader = () => <div className="flex w-full justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
const LoadingSpinner = () => <div className="flex min-h-[60vh] w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-blue-600" /></div>;

const ErrorDisplay = ({ error }: { error: Error }) => {
  const urlMatch = error.message.match(/(https:\/\/console\.firebase\.google\.com[^\s]+)/);
  const indexUrl = urlMatch ? urlMatch[0] : null;
  const cleanMessage = indexUrl ? error.message.replace(indexUrl, '').trim() : error.message;

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400 mt-8">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-6 w-6 flex-shrink-0" />
        <div>
          <h3 className="font-bold text-lg">Failed to load data</h3>
          <p className="text-sm font-medium mt-1">{cleanMessage}</p>
        </div>
      </div>
      {indexUrl && (
        <a href={indexUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center justify-center rounded-lg bg-red-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition-all hover:bg-red-700 active:scale-95">
          Fix this in Firebase Console 🚀
        </a>
      )}
    </div>
  );
};

const Pagination = ({ currentPage, hasMore, onPageChange }: any) => (
  <div className="flex items-center justify-between">
    <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"><ChevronLeft className="h-4 w-4" /> Previous</button>
    <span className="text-sm font-bold text-gray-500 dark:text-gray-400">Page {currentPage}</span>
    <button onClick={() => onPageChange(currentPage + 1)} disabled={!hasMore} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">Next <ChevronRight className="h-4 w-4" /></button>
  </div>
);