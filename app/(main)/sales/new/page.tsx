"use client";

import React, { useState, useEffect, Suspense, useMemo, Fragment, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import useSWR, { useSWRConfig } from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { useSettings } from "@/app/contexts/SettingsContext"; //
import { QuickPickModal } from '../QuickPickModal';

import {
  DollarSign, Receipt, Plus, Search, ChevronLeft,
  ChevronRight, X, Save, Trash2,
  Download, Printer, ChevronDown, LayoutGrid, CheckCircle,
  ChevronsUpDown, Loader2, Calendar as CalendarIconLucide,
  MapPin, Phone, Check, FileText, ClipboardList, Clock, ArrowRight, AlertCircle, FileBox, Zap,
  AlertTriangle
} from "lucide-react";
import { Dialog, Transition, Combobox } from "@headlessui/react";
import { type DateRange } from "react-day-picker";
import { useBranch } from "@/app/contexts/BranchContext";
//import { Modal } from "@/app/components/ui/Modal";
// --- PDF Imports ---
import { PDFDownloadLink } from '@react-pdf/renderer';
import { getTemplateComponent, ReportType } from '@/lib/pdfService'; 

// --- Import Product Modal ---
import { ProductFormModal } from '../../products/ProductFormModal'; 

// --- HELPERS ---
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover";
import { Button } from "@/app/components/ui/Button";
import { 
  add, format, startOfWeek, startOfMonth, endOfMonth, endOfWeek, 
  isSameDay, isSameMonth, isToday, sub, isAfter, isBefore, eachDayOfInterval
} from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// =============================================================================
// 💰 API Fetcher & Utilities
// =============================================================================
const fetcher = async (url: string) => {
  const { auth } = await import("@/lib/firebaseConfig");
  const firebaseUser = auth.currentUser;
  if (!firebaseUser) throw new Error("User is not authenticated.");
  const token = await firebaseUser.getIdToken();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || `API Error: ${res.status}`);
  }
  return res.json();
};

const formatCurrency = (amount: number | undefined | null, currency: string): string => {
  if (amount == null) amount = 0;
  const displayCurrency = currency === "EURO" ? "EUR" : currency;
  const style = (displayCurrency === "USD" || displayCurrency === "EUR") ? "currency" : "decimal";
  const options: Intl.NumberFormatOptions = {
    style: style,
    minimumFractionDigits: (currency === "SLSH" || currency === "SOS" || currency === "BIRR") ? 0 : 2,
    maximumFractionDigits: (currency === "SLSH" || currency === "SOS" || currency === "BIRR") ? 0 : 2,
  };
  if (style === "currency") {
    options.currency = displayCurrency;
    options.currencyDisplay = "symbol";
  }
  const formatter = new Intl.NumberFormat("en-US", options);
  let formatted = formatter.format(amount);
  if (style === "decimal") {
    formatted = `${currency} ${formatted}`; 
  }
  return formatted;
};

// =============================================================================
// 🛠️ Debounce Hook
// =============================================================================
function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

// =============================================================================
// 💰 Currency & Payment Constants
// =============================================================================
const PAYMENT_PROVIDERS = {
  CASH: { label: "Cash" },
  BANK: { label: "Bank Transfer" },
  ZAAD: { label: "ZAAD" },
  EDAHAB: { label: "E-Dahab" },
  EVC_PLUS: { label: "EVC Plus" },
  SAHAL: { label: "Sahal (Golis)" },
  SOMNET: { label: "Somnet" },
  E_BIRR: { label: "E-Birr" },
  M_PESA: { label: "M-Pesa" },
  OTHER: { label: "Other" },
};

const paymentMethodsByCurrency: { [key: string]: (keyof typeof PAYMENT_PROVIDERS)[] } = {
  USD: ["CASH", "BANK", "ZAAD", "EDAHAB", "SOMNET", "EVC_PLUS", "SAHAL", "OTHER"],
  SOS: ["CASH", "BANK", "OTHER"],
  SLSH: ["CASH", "BANK", "EDAHAB", "ZAAD", "OTHER"],
  BIRR: ["CASH", "BANK", "E_BIRR", "OTHER"],
  KSH: ["BANK", "CASH", "M_PESA", "OTHER"],
  EUR: ["CASH", "BANK", "OTHER"],
};

// =============================================================================
// 📝 Types
// =============================================================================
interface LineItem {
  id: string; 
  productId: string; 
  productName: string;
  quantity: string;
  pricePerUnit: string;
  costPrice: number; // <-- FIX: Changed to track actual cost in invoice currency
  stock: number;
  discount: string;
  selectedVariants?: Record<string, string>;
  manualPrice: boolean;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string; 
  whatsapp: string;
  notes: string;
  saveToContacts?: boolean;
  searchName?: string; 
}

interface PaymentLine {
  id: string; 
  method: keyof typeof PAYMENT_PROVIDERS | "";
  amount: string;
  currency: string;
  valueInInvoiceCurrency: string;
}

interface ProductForPricing {
  product: any;
  manualPrice: string;
}

interface DraftSale {
    id: string;
    customer: Customer;
    items: LineItem[];
    paymentLines: PaymentLine[];
    invoiceCurrency: string;
    notes: string;
    totalAmount: number;
    updatedAt: string;
    savedBy: string;
}

// =============================================================================
// 🧑‍💼 CustomerSearch (With Manual Creation & Smart Search)
// =============================================================================
const CustomerSearch = ({ customer, onCustomerSelect }: { customer: Customer | null, onCustomerSelect: (customer: Customer) => void }) => {
  const [query, setQuery] = useState(customer?.name || "Walk-in Customer");
  const debouncedQuery = useDebounce(query, 300);
  
  useEffect(() => {
    if (customer?.name) setQuery(customer.name);
  }, [customer]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({ name: "", phone: "", address: "" });

  const cleanQuery = debouncedQuery?.trim().toLowerCase() || "";

  const { data, error, isLoading } = useSWR(
    (debouncedQuery && debouncedQuery !== customer?.name) 
      ? `/api/sales?view=search_customers&searchQuery=${encodeURIComponent(cleanQuery)}` 
      : null, 
    fetcher
  );

  const customers: Customer[] = data?.customers || [];
  const showCreateOption = customers.length === 0 && debouncedQuery && !isLoading && debouncedQuery !== "Walk-in Customer";
  
  const handleSelect = (selected: Customer | string | null) => {
    if (selected === null) return; 
    
    if (typeof selected === "string") {
      setNewCustomerData({ name: selected, phone: "", address: "" });
      setIsCreateModalOpen(true);
    } else {
      onCustomerSelect(selected);
      setQuery(selected.name);
    }
  };

  const handleCreateConfirm = () => {
    const newCustomer: Customer = {
      id: `new_${crypto.randomUUID()}`,
      name: newCustomerData.name,
      phone: newCustomerData.phone,
      address: newCustomerData.address,
      whatsapp: "",
      notes: "New customer added from POS",
      saveToContacts: true,
      searchName: newCustomerData.name.toLowerCase(),
    };
    onCustomerSelect(newCustomer);
    setQuery(newCustomer.name);
    setIsCreateModalOpen(false);
  };

  return (
    <>
    <Combobox value={customer} onChange={handleSelect}>
      <div className="relative flex-1">
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">2. Search or Create Customer</label>
        <Combobox.Input
          className="w-full rounded-lg border border-gray-300 bg-white p-2.5 pl-3 pr-10 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or phone..."
          value={query}
          onFocus={() => { if (query === "Walk-in Customer") setQuery("") }}
          onBlur={() => { 
            if (!query && !isCreateModalOpen) {
              setQuery("Walk-in Customer");
              onCustomerSelect({ id: "walkin", name: "Walk-in Customer", phone: "", whatsapp: "", notes: "" });
            }
          }}
        />
        <Combobox.Button className="absolute inset-y-0 right-0 top-6 flex items-center pr-2">
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-gray-400" /> : <ChevronsUpDown className="h-5 w-5 text-gray-400" aria-hidden="true" />}
        </Combobox.Button>
        <Transition
          as={Fragment}
          leave="transition ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <Combobox.Options className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:bg-gray-800 sm:text-sm">
            {showCreateOption ? (
              <Combobox.Option value={query} className={({ active }) => `relative cursor-pointer select-none py-2 pl-10 pr-4 ${active ? 'bg-blue-600 text-white' : 'text-gray-900 dark:text-gray-200'}`}>
                <span className="font-semibold text-green-500 mr-2">+</span> 
                Create new customer: "{query}"
              </Combobox.Option>
            ) : (
              customers.map((cust) => (
                <Combobox.Option key={cust.id} className={({ active }) => `relative cursor-pointer select-none py-2 pl-10 pr-4 ${active ? 'bg-blue-600 text-white' : 'text-gray-900 dark:text-gray-200'}`} value={cust}>
                  {({ selected, active }) => (
                    <>
                      <span className={`block truncate ${selected ? 'font-medium' : 'font-normal'}`}>{cust.name}</span>
                      <span className={`block truncate text-sm ${active ? 'text-blue-100' : 'text-gray-500'}`}>{cust.phone}</span>
                      {selected && <span className={`absolute inset-y-0 left-0 flex items-center pl-3 ${active ? 'text-white' : 'text-blue-600'}`}><Check className="h-5 w-5" aria-hidden="true" /></span>}
                    </>
                  )}
                </Combobox.Option>
              ))
            )}
          </Combobox.Options>
        </Transition>
      </div>
    </Combobox>

    {/* --- QUICK CUSTOMER MODAL --- */}
    <TransitionedModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} size="md">
        <Dialog.Title className="text-lg font-medium dark:text-white">Create New Customer</Dialog.Title>
        <div className="mt-4 space-y-4">
          <FormInput 
             label="Customer Name"
             value={newCustomerData.name}
             onChange={(v: string) => setNewCustomerData({...newCustomerData, name: v})}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput 
              label="Phone Number"
              icon={<Phone className="h-4 w-4" />}
              value={newCustomerData.phone}
              onChange={(v: string) => setNewCustomerData({...newCustomerData, phone: v})}
              placeholder="e.g. 252..."
            />
            <FormInput 
              label="Address (Optional)"
              icon={<MapPin className="h-4 w-4" />}
              value={newCustomerData.address}
              onChange={(v: string) => setNewCustomerData({...newCustomerData, address: v})}
              placeholder="City, District..."
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:border-gray-600 dark:text-white dark:hover:bg-gray-700">Cancel</button>
          <button onClick={handleCreateConfirm} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save & Select</button>
        </div>
    </TransitionedModal>
    </>
  );
};

// =============================================================================
// 📦 ProductSearch Component (With Smart Lowercase Search)
// =============================================================================
const ProductSearch = ({ onProductSelect, invoiceCurrency }: { onProductSelect: (product: any) => void, invoiceCurrency: string }) => {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300); 

  const cleanQuery = debouncedQuery?.trim().toLowerCase() || "";

  const { currentBranchId } = useBranch();
const { data, error, isLoading } = useSWR(
    cleanQuery ? `/api/sales?view=search_products&searchQuery=${encodeURIComponent(cleanQuery)}&branchId=${currentBranchId}` : null, 
    fetcher
  );

  const products = data?.products || [];
  
  const handleSelect = (product: any | null) => {
    if (product === null) return;
    onProductSelect(product);
    setQuery("");
  };
  
  return (
    <Combobox onChange={handleSelect} value={null}>
      <div className="relative flex-1">
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">3. Search Product</label>
        <Combobox.Input
          className="w-full rounded-lg border border-gray-300 bg-white p-2.5 pl-3 pr-10 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or barcode..."
          value={query}
        />
        <Combobox.Button className="absolute inset-y-0 right-0 top-6 flex items-center pr-2">
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-gray-400" /> : <ChevronsUpDown className="h-5 w-5 text-gray-400" aria-hidden="true" />}
        </Combobox.Button>
        <Transition
          as={Fragment}
          leave="transition ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:bg-gray-800 sm:text-sm">
            {products.length === 0 && query !== "" && !isLoading ? (
                <div className="py-2 px-4 text-sm text-gray-500">
                    {error ? "Error loading products" : "No products found."}
                </div>
            ) : (
                products.map((product: any) => (
                <Combobox.Option key={product.id} className={({ active }) => `relative cursor-pointer select-none py-2 pl-4 pr-4 ${active ? 'bg-blue-600 text-white' : 'text-gray-900 dark:text-gray-200'}`} value={product}>
                    <div className="flex justify-between">
                    <span className="block truncate font-medium">{product.name}</span>
                    <span className="text-sm">
                        {product.salePrices?.[invoiceCurrency] 
                        ? formatCurrency(product.salePrices[invoiceCurrency], invoiceCurrency)
                        : (product.salePrices?.USD ? `(No ${invoiceCurrency} Price)` : "No Price")
                        }
                    </span>
                    </div>
                    <span className="block truncate text-sm text-gray-500">{product.quantity} in stock</span>
                </Combobox.Option>
                ))
            )}
          </Combobox.Options>
        </Transition>
      </div>
    </Combobox>
  );
};

// =============================================================================
// 🛒 Main POS Form
// =============================================================================
export default function AddNewSalePage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <PosForm />
    </Suspense>
  );
}

function PosForm() {
  const { user, subscription } = useAuth();
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { currencies, primaryCurrency } = useSettings(); // <-- HOOK ADDED
  const { currentBranchId } = useBranch();
  const isGlobal = currentBranchId === 'all';

 // --- STATE FOR QUICK SELL MODAL ---
// --- STATE FOR QUICK PICK & QUICK SELL ---
  const [isQuickPickOpen, setIsQuickPickOpen] = useState(false);

  const [fastSaleModal, setFastSaleModal] = useState<{
    isOpen: boolean;
    items: Array<{ product: any; qty: string; price: string; currency: string; }>;
  }>({ isOpen: false, items: [] });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Variant Modal State
  const [variantModal, setVariantModal] = useState<{ isOpen: boolean; product: any | null }>({ isOpen: false, product: null });
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});

  // Main Form State
  const [invoiceCurrency, setInvoiceCurrency] = useState(primaryCurrency || "USD"); // <-- DYNAMIC DEFAULT
  const [items, setItems] = useState<LineItem[]>([]);
  const [customer, setCustomer] = useState<Customer | null>({ id: "walkin", name: "Walk-in Customer", phone: "", whatsapp: "", notes: "" });
  const [paymentLines, setPaymentLines] = useState<PaymentLine[]>([]);
  const [saleDate, setSaleDate] = useState<DateRange | undefined>({ from: new Date(), to: new Date() });
  
  // Modals
  const [productForPricing, setProductForPricing] = useState<ProductForPricing | null>(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [saleToPrint, setSaleToPrint] = useState<any | null>(null);
  const [PdfTemplate, setPdfTemplate] = useState<React.ElementType | null>(null);

  const [salesperson, setSalesperson] = useState(user?.name || "Web Staff");
  const [additionalNotes, setAdditionalNotes] = useState("");
  
  // --- ⚡ NEW: FAST SALE INTERCEPTOR EFFECT ---
  const searchParams = useSearchParams();
  const processingRef = useRef(false);

  useEffect(() => {
    const fastIds = searchParams.get("addToCart");
    const fastQty = searchParams.get("qty") || "1";

    if (fastIds) {
      if (processingRef.current) return;
      processingRef.current = true;

      const loadFastItems = async () => {
         try {
            const ids = fastIds.split(',');
            const fetchPromises = ids.map(id => 
              fetcher(`/api/products/${id}`).catch(err => {
                console.error(`Failed to fetch product ${id}:`, err.message);
                setError(`Couldn't add one of the selected products: ${err.message}`);
                return null;
              })
            );
            
            const results = await Promise.all(fetchPromises);
            const autoAddItems: LineItem[] = [];
            const manualPriceItems: any[] = [];

            results.forEach(data => {
                if (data && data.product) {
                   const p = data.product;
                   const currentPrice = p.salePrices?.[invoiceCurrency];
                   
                   if (currentPrice && currentPrice > 0) {
                       // Has price -> Auto add to cart instantly
                       autoAddItems.push({
                         id: crypto.randomUUID(),
                         productId: p.id,
                         productName: p.name,
                         quantity: fastQty,
                         pricePerUnit: currentPrice.toString(),
                         costPrice: p.costPrices?.[invoiceCurrency] || p.costPrices?.USD || 0, // <-- FIX: Capture active cost
                         stock: p.quantity,
                         discount: "0",
                         manualPrice: false,
                         selectedVariants: {}
                       });
                   } else {
                       // Missing price -> Add to modal list
                       manualPriceItems.push({
                           product: p,
                           qty: fastQty,
                           price: "", // Empty to force user to type
                           currency: invoiceCurrency
                       });
                   }
                }
            });

            if (autoAddItems.length > 0) {
                setItems(prev => [...prev, ...autoAddItems]);
            }

            if (manualPriceItems.length > 0) {
                setFastSaleModal({ isOpen: true, items: manualPriceItems });
            }
            
            router.replace('/sales/new');
         } catch(e) {
            console.error("Fast Sale Error:", e);
         } finally {
            setTimeout(() => { processingRef.current = false; }, 500);
         }
      };
      loadFastItems();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, invoiceCurrency, router]);
  
  // --- DRAFT STATE & LOGIC ---
  const [showDraftsModal, setShowDraftsModal] = useState(false);
  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null);
  
  // --- DEBT PROTECTION STATE ---
  const [showMissingInfoModal, setShowMissingInfoModal] = useState(false);
  const [tempCustomerDetails, setTempCustomerDetails] = useState({ name: "", phone: "", address: "" });
  
  useEffect(() => {
    if (user?.name) {
      setSalesperson(user.name);
    }
  }, [user]);

  // Calculations
  const totalAmount = useMemo(() => {
    return items.reduce((sum, item) => {
      const qty = Number(item.quantity) || 0;
      const price = Number(item.pricePerUnit) || 0;
      const disc = Number(item.discount) || 0;
      return sum + qty * price * (1 - disc / 100);
    }, 0);
  }, [items]);
  
  const totalPaid = useMemo(() => {
    return paymentLines.reduce((sum, line) => {
      return sum + (Number(line.valueInInvoiceCurrency) || 0);
    }, 0);
  }, [paymentLines]);

  const debtRemaining = totalAmount - totalPaid;
  const isOverpaid = totalPaid > totalAmount + 0.01; 
  
  const resetForm = () => {
    setItems([]);
    setCustomer({ id: "walkin", name: "Walk-in Customer", phone: "", whatsapp: "", notes: "" });
    setInvoiceCurrency("USD");
    setPaymentLines([]);
    setSalesperson(user?.name || "Web Staff"); // Reset to current user
    setAdditionalNotes("");
    setError(null);
    setIsSaving(false);
    setCurrentDraftId(null); 
  };

  const handleProductSelect = (product: any) => {
    if (!product || !product.id) return;
    if (product.options && product.options.length > 0) {
      setVariantModal({ isOpen: true, product });
      setSelectedChoices({});
      return;
    }
    const price = product.salePrices?.[invoiceCurrency];
    if (price === undefined || price === null || price === 0) {
      setProductForPricing({ product, manualPrice: "" });
    } else {
      addItemToCart(product, price.toString(), false, {}, "1");
    }
  };

  const addItemToCart = (product: any, price: string, manualPrice: boolean, variants: Record<string, string> = {}, qty: string = "1") => {
    setItems(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        productId: product.id,
        productName: product.name,
        quantity: qty,
        pricePerUnit: price,
        costPrice: product.costPrices?.[invoiceCurrency] || product.costPrices?.USD || 0, // <-- FIX: Capture active cost
        stock: product.quantity,
        discount: "0",
        manualPrice: manualPrice,
        selectedVariants: variants,
      },
    ]);
  };
  
  const handleUpdateItem = (id: string, field: 'quantity' | 'pricePerUnit' | 'discount', value: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };
  
  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };
  
  const handleAddPaymentLine = () => {
    setPaymentLines(prev => [...prev, { id: crypto.randomUUID(), method: '', amount: "", currency: invoiceCurrency, valueInInvoiceCurrency: "" }]);
  };
  
  const handleUpdatePaymentLine = (id: string, field: keyof PaymentLine, value: string) => {
    setPaymentLines(prev => prev.map(line => {
      if (line.id !== id) return line;
      let updatedLine = { ...line, [field]: value };
      if (field === 'currency') {
        updatedLine.method = ""; 
        updatedLine.valueInInvoiceCurrency = updatedLine.currency === invoiceCurrency ? updatedLine.amount : "";
      }
      if (field === 'amount') {
        updatedLine.valueInInvoiceCurrency = updatedLine.currency === invoiceCurrency ? updatedLine.amount : "";
      }
      if (field === 'valueInInvoiceCurrency') {
         updatedLine.valueInInvoiceCurrency = value;
      }
      return updatedLine;
    }));
  };
  
  const handleRemovePaymentLine = (id: string) => {
    setPaymentLines(prev => prev.filter(line => line.id !== id));
  };
  
  // --- HANDLE SAVE DRAFT ---
  const handleSaveDraft = async () => {
      setError(null);
      if (items.length === 0 && !customer && !additionalNotes) return setError("Draft is empty.");
      
      setIsSaving(true);
      try {
          if (!user?.firebaseUser) throw new Error("Authentication error.");
          const token = await user.firebaseUser.getIdToken();

          const draftData = {
              id: currentDraftId || undefined,
              branchId: currentBranchId,
              customer: customer,
              items: items,
              paymentLines: paymentLines,
              invoiceCurrency: invoiceCurrency,
              notes: additionalNotes,
              totalAmount: totalAmount
          };

          const res = await fetch("/api/drafts", {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify(draftData),
          });

          if (!res.ok) throw new Error("Failed to save draft");
          const data = await res.json();
          
          if (data.success && data.id) {
              setCurrentDraftId(data.id);
              alert("Draft Saved Successfully");
          }
      } catch (err: any) {
          setError(err.message);
      } finally {
          setIsSaving(false);
      }
  };

  // --- HANDLE LOAD DRAFT ---
  const handleLoadDraft = (draft: DraftSale) => {
      setInvoiceCurrency(draft.invoiceCurrency);
      setAdditionalNotes(draft.notes || "");
      setCurrentDraftId(draft.id);
      if (draft.customer) setCustomer(draft.customer);
      if (draft.items) setItems(draft.items);
      if (draft.paymentLines) setPaymentLines(draft.paymentLines);
      setShowDraftsModal(false);
  };

 const handleSaveSale = async (action: 'save' | 'save_print') => {
    setError(null); 
    if (isOverpaid) return setError("Overpayment is not allowed.");
    
    // --- 🛑 DEBT PROTECTION CHECK 🛑 ---
    if (debtRemaining > 0 && (!customer?.phone || customer.id === 'walkin')) {
      setTempCustomerDetails({
        name: customer?.name === "Walk-in Customer" ? "" : customer?.name || "",
        phone: customer?.phone || "",
        address: customer?.address || ""
      });
      setShowMissingInfoModal(true);
      return; 
    }
    
    if (items.length === 0) return setError("Please add at least one item.");
    if (!customer) return setError("Please select or create a customer.");
    if (paymentLines.some(line => (Number(line.amount) > 0) && !line.method)) return setError("Please select a payment method.");
    
    setIsSaving(true);

    // Calculate Costs & Profit (Just like Flutter)
    const calcTotalCost = items.reduce((sum, item) => sum + ((Number(item.costPrice) || 0) * (Number(item.quantity) || 0)), 0);
    const calcTotalProfit = totalAmount - calcTotalCost;

   const transaction = {
      branchId: currentBranchId,
      customer, 
      invoiceCurrency: invoiceCurrency,
      totalCost: calcTotalCost,       // <-- NEW: Send Total Cost to DB
      totalProfit: calcTotalProfit,   // <-- NEW: Send Net Profit to DB
      items: items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: Number(item.quantity) || 0,
        discount: Number(item.discount) || 0,
        pricePerUnit: item.manualPrice ? (Number(item.pricePerUnit) || 0) : null,
        costPrice: item.costPrice,    // <-- NEW: Send individual Cost to DB
        selectedVariants: item.selectedVariants || {}, 
      })),
      paymentLines: paymentLines
        .filter(line => (Number(line.amount) || 0) > 0 && line.method)
        .map(line => ({
          method: line.method,
          amount: Number(line.amount) || 0,
          currency: line.currency,
<<<<<<< HEAD
          valueInInvoiceCurrency: line.currency === invoiceCurrency ? (Number(line.amount) || 0) : (Number(line.valueInInvoiceCurrency) || 0),
=======
          valueInInvoiceCurrency: Number(line.valueInInvoiceCurrency) || 0,
>>>>>>> origin/main
        })),
      saleDate: saleDate?.from ? format(saleDate.from, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      salesperson: salesperson, 
      userId: user?.uid, 
      notes: additionalNotes,
    };
    
    try {
      if (!user?.firebaseUser) throw new Error("Authentication error.");
      const token = await user.firebaseUser.getIdToken();

      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(transaction),
      });

      if (!res.ok) { const err = await res.json(); throw new Error(err.error || "Failed to save sale."); }
      const data = await res.json();
      
      // --- CLEANUP: If this was a draft, delete it now ---
      if (currentDraftId) {
          await fetch(`/api/drafts?id=${currentDraftId}`, { 
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` }
          });
      }

      if (action === 'save_print') {
        const storeInfo = {
          name: subscription?.storeName || "My Store",
          address: subscription?.storeAddress || "123 Main St",
          phone: subscription?.storePhone || "555-1234",
          logoUrl: subscription?.logoUrl,
          planId: subscription?.planId,
        };
        
        const printData = {
            ...data.sale,
            customer: { 
                ...data.sale.customer, 
                name: customer.name || data.sale.customer?.name,
                phone: customer.phone || data.sale.customer?.phone || "",
                address: customer.address || data.sale.customer?.address || ""
            }
        };

        const TemplateComponent = getTemplateComponent('invoice' as ReportType, subscription);
        setPdfTemplate(() => TemplateComponent); 
        setSaleToPrint({ data: printData, store: storeInfo }); 
        resetForm(); 
      } else {
        resetForm();
        router.push('/sales?view=history');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

 const handleUpdateFastSaleItem = (index: number, field: string, value: string) => {
      setFastSaleModal(prev => {
          const newItems = [...prev.items];
          newItems[index] = { ...newItems[index], [field]: value };
          if (field === 'currency') {
              newItems[index].price = (newItems[index].product.salePrices?.[value] || "").toString();
          }
          return { ...prev, items: newItems };
      });
  };

  const handleConfirmFastSale = () => {
     if (fastSaleModal.items.length === 0) return;

     const newCartItems = fastSaleModal.items.map(item => ({
         id: crypto.randomUUID(),
         productId: item.product.id,
         productName: item.product.name,
         quantity: item.qty,
         pricePerUnit: item.price || "0",
         costPrice: item.product.costPrices?.[invoiceCurrency] || item.product.costPrices?.USD || 0, // <-- FIX: Capture active cost
         stock: item.product.quantity,
         discount: "0",
         manualPrice: true,
         selectedVariants: {}
     }));

     setItems(prev => [...prev, ...newCartItems]);
     setFastSaleModal({ isOpen: false, items: [] });
  
  };

  return (
    <>
      {/* --- GLOBAL READ-ONLY BLOCKER MODAL --- */}
      <TransitionedModal isOpen={isGlobal} onClose={() => router.push('/dashboard')} size="md">
        <div className="flex flex-col items-center justify-center py-8 text-center animate-in fade-in zoom-in duration-300">
          <div className="bg-red-100 dark:bg-red-900/30 p-5 rounded-full mb-5 border border-red-200 dark:border-red-800">
            <AlertTriangle className="h-12 w-12 text-red-600 dark:text-red-400" />
          </div>
          <h4 className="text-2xl font-black text-gray-900 dark:text-white mb-3">POS is Read-Only Globally</h4>
          <p className="text-base text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-8 leading-relaxed">
            You cannot process new sales while viewing <strong>All Branches</strong>. Please switch to a specific branch storefront from the sidebar to open the register.
          </p>
          <button 
            type="button"
            onClick={() => router.push('/dashboard')}
            className="rounded-xl bg-gray-900 px-8 py-3 text-base font-bold text-white hover:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 shadow-lg shadow-gray-900/20 transition-all hover:scale-105 active:scale-95"
          >
            Return to Dashboard
          </button>
        </div>
      </TransitionedModal>

      <form onSubmit={(e) => { e.preventDefault(); handleSaveSale('save'); }}>
        {/* --- Header with Drafts Button --- */}
        <div className="mb-4 flex items-center justify-between">
           <h2 className="text-xl font-bold dark:text-white">New Sale</h2>
           <button 
             type="button" 
             onClick={() => setShowDraftsModal(true)}
             className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
           >
              <ClipboardList className="h-4 w-4" /> View Drafts
           </button>
        </div>

        <div className="mb-24 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormSelect 
                  label="1. Set Invoice Currency"
                  value={invoiceCurrency}
                  onChange={(val: string) => setInvoiceCurrency(val)}
                  disabled={items.length > 0} // Lock currency if items exist
                >
                  {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                </FormSelect>
                <CustomerSearch customer={customer} onCustomerSelect={setCustomer} />
              </div>
              {items.length > 0 && <p className="text-xs text-orange-600 mt-2">Invoice currency is locked because items are in the cart.</p>}
            </Card>
            
           <Card>
              <div className="flex items-start gap-2 w-full">
                <div className="flex-1">
                  <ProductSearch onProductSelect={handleProductSelect} invoiceCurrency={invoiceCurrency} />
                </div>
                <div className="flex-shrink-0">
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">&nbsp;</label>
                    <div className="flex items-center gap-2">
                      <button 
                        type="button" 
                        onClick={() => setIsQuickPickOpen(true)} 
                        className="flex h-[42px] items-center justify-center gap-2 rounded-lg border-2 border-blue-500 bg-blue-50/50 px-4 font-bold text-blue-700 shadow-sm hover:bg-blue-100 dark:border-blue-600 dark:bg-blue-900/20 dark:text-blue-400 transition-colors"
                      >
                        <LayoutGrid className="h-5 w-5" /> 
                        <span className="hidden sm:inline">Browse Catalog</span>
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setShowAddProductModal(true)} 
                        className="flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-gray-300 bg-white shadow-sm hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700"
                      >
                        <Plus className="h-5 w-5" />
                      </button>
                    </div>
                </div>
              </div>
              
              <div className="mt-4 flow-root">
                <div className="-mx-4 overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                      <tr>
                        <th className="py-3 pl-4 text-left text-xs font-medium uppercase text-gray-500">Product</th>
                        <th className="px-2 py-3 text-left text-xs font-medium uppercase text-gray-500">Qty</th>
                        <th className="px-2 py-3 text-left text-xs font-medium uppercase text-gray-500">Price</th>
                        <th className="px-2 py-3 text-left text-xs font-medium uppercase text-gray-500">Disc %</th>
                        <th className="px-2 py-3 text-left text-xs font-medium uppercase text-gray-500">Subtotal</th>
                        <th className="py-3 pr-4 text-right text-xs font-medium uppercase text-gray-500">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {items.length === 0 && (
                          <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-500">Add products using the search bar above.</td></tr>
                      )}
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2 pl-4 text-sm font-medium dark:text-white">
                            {item.productName}
                            {item.manualPrice && <span className="ml-1 text-orange-400">*</span>}
                          </td>
                          <td className="px-2 py-2 w-20">
                            <FormInput type="number" value={item.quantity} onChange={(val: string) => handleUpdateItem(item.id, 'quantity', val)} />
                          </td>
                          <td className="px-2 py-2 w-28">
                            <FormInput type="number" value={item.pricePerUnit} onChange={(val: string) => handleUpdateItem(item.id, 'pricePerUnit', val)} />
                          </td>
                          <td className="px-2 py-2 w-20">
                            <FormInput type="number" value={item.discount} onChange={(val: string) => handleUpdateItem(item.id, 'discount', val)} />
                          </td>
                          <td className="px-2 py-2 text-sm dark:text-white">{formatCurrency((Number(item.quantity) || 0) * (Number(item.pricePerUnit) || 0) * (1 - (Number(item.discount) || 0) / 100), invoiceCurrency)}</td>
                          <td className="py-2 pr-4 text-right">
                            <button type="button" onClick={() => handleDeleteItem(item.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="mb-4 text-lg font-semibold dark:text-white">5. Additional Info</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput label="Salesperson" value={salesperson} readOnly className="[&_input]:bg-gray-100 dark:[&_input]:bg-gray-700/50" />
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Sale Date</label>
                  <NewDateRangePicker date={saleDate} onApply={(newDate) => setSaleDate(newDate)} singleDateMode={true} />
                </div>
                <div className="sm:col-span-2">
                  <FormInput label="Additional Notes" value={additionalNotes} onChange={setAdditionalNotes} placeholder="Details..." />
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-1 lg:sticky top-24 h-fit">
            <Card>
              <h3 className="mb-4 text-lg font-semibold dark:text-white">4. Payment Details</h3>
             <div className="space-y-4">
                {paymentLines.map((line, index) => {
                  const validMethods = paymentMethodsByCurrency[line.currency] || ["CASH", "BANK", "OTHER"]; // <-- SAFE FALLBACK FOR CUSTOM CURRENCIES
                  return (
                    <div key={line.id} className="space-y-3 rounded-lg border border-gray-300 p-3 dark:border-gray-600">
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium dark:text-white">Payment #{index + 1}</h4>
                        <button type="button" onClick={() => handleRemovePaymentLine(line.id)} className="text-red-500 hover:text-red-700"><X className="h-4 w-4" /></button>
                      </div>
                      <FormSelect label="Method" value={line.method} onChange={(val: string) => handleUpdatePaymentLine(line.id, 'method', val)}>
                        <option value="" disabled>Select a method</option>
                        {validMethods.map(methodKey => <option key={methodKey} value={methodKey}>{PAYMENT_PROVIDERS[methodKey].label}</option>)}
                      </FormSelect>
                      <div className="grid grid-cols-2 gap-2">
                        <FormInput label="Amount" type="number" value={line.amount} onChange={(val: string) => handleUpdatePaymentLine(line.id, 'amount', val)} />
                       <FormSelect label="Currency" value={line.currency} onChange={(val: string) => handleUpdatePaymentLine(line.id, 'currency', val)}>
                          {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                        </FormSelect>
                      </div>
                      {line.currency !== invoiceCurrency && (
                        <div className="border-t border-dashed border-blue-400 pt-3">
                          <FormInput label={`Value in ${invoiceCurrency}`} type="number" value={line.valueInInvoiceCurrency} onChange={(val: string) => handleUpdatePaymentLine(line.id, 'valueInInvoiceCurrency', val)} className="[&_input]:border-blue-500" />
                        </div>
                      )}
                    </div>
                  );
                })}
                <button type="button" onClick={handleAddPaymentLine} className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-gray-400 px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700">
                  <Plus className="h-4 w-4" /> Add Payment
                </button>
              </div>
            </Card>
            
            <Card>
              <h3 className="mb-3 text-lg font-semibold dark:text-white">Summary</h3>
              <div className="space-y-2 pt-2">
                <TotalRow label="Total Amount" value={formatCurrency(totalAmount, invoiceCurrency)} isBold={true} />
                <TotalRow label="Total Paid" value={formatCurrency(totalPaid, invoiceCurrency)} isDebt={isOverpaid} />
                <hr className="my-2 dark:border-gray-600" />
                <TotalRow label={isOverpaid ? `Change Due` : `Debt Remaining`} value={formatCurrency(isOverpaid ? totalPaid - totalAmount : debtRemaining, invoiceCurrency)} isDebt={!isOverpaid && debtRemaining > 0} isBold={true} className="text-2xl" />
              </div>
            </Card>
          </div>
        </div>

        <div className="sticky bottom-0 left-0 right-0 z-10 mt-6 border-t border-gray-200 bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          {isOverpaid && <p className="mb-2 text-center text-sm text-red-600">Overpayment is not allowed.</p>}
          {error && <p className="mb-2 text-center text-sm text-red-600">{error}</p>}
          <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row">
            <button type="submit" disabled={isSaving || items.length === 0 || !customer || isOverpaid} className="flex-2 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
              {isSaving ? "Saving..." : `Save Sale (${formatCurrency(totalAmount, invoiceCurrency)})`}
            </button>
            <button type="button" onClick={() => handleSaveSale('save_print')} disabled={isSaving || items.length === 0 || !customer || isOverpaid} className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gray-600 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50">
              <Printer className="h-4 w-4" /> Save & Print
            </button>
            
             {/* --- SAVE AS DRAFT BUTTON --- */}
             <button 
              type="button" 
              onClick={handleSaveDraft} 
              disabled={isSaving || (items.length === 0 && !customer?.name)} 
              className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-amber-500 text-amber-600 px-4 py-2 text-sm font-medium hover:bg-amber-50 disabled:opacity-50 dark:hover:bg-amber-900/20"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} 
              {currentDraftId ? "Update Draft" : "Save as Draft"}
            </button>

            <button type="button" onClick={resetForm} disabled={isSaving} className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-red-500 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-900/50">
              <X className="h-4 w-4" /> Cancel
            </button>
          </div>
        </div>
      </form>

      {/* --- Quick Pick Modal --- */}
      <QuickPickModal 
        isOpen={isQuickPickOpen}
        onClose={() => setIsQuickPickOpen(false)}
        branchId={currentBranchId}
        invoiceCurrency={invoiceCurrency}
        onAddItems={(selectedItems) => {
          selectedItems.forEach(item => {
            const price = item.product.salePrices?.[invoiceCurrency] || item.product.salePrices?.USD || 0;
            addItemToCart(item.product, price.toString(), false, {}, item.qty.toString());
          });
        }}
      />

      {/* --- Add Product Modal --- */}
      {showAddProductModal && (
        <ProductFormModal
          productToEdit={null}
          onClose={() => { setShowAddProductModal(false); mutate((key: any) => typeof key === 'string' && key.startsWith('/api/products'), undefined, { revalidate: true }); }}
          storeId={subscription?.storeId || user?.storeId || ""}
        />
      )}

      {/* --- DRAFTS MODAL --- */}
      <DraftsModal 
          isOpen={showDraftsModal} 
          onClose={() => setShowDraftsModal(false)}
          onLoadDraft={handleLoadDraft}
      />

      {/* --- PDF Download Modal --- */}
      {saleToPrint && PdfTemplate && (
        <TransitionedModal isOpen={true} onClose={() => setSaleToPrint(null)} size="md">
          <Dialog.Title className="text-lg font-medium dark:text-white"><CheckCircle className="h-6 w-6 text-green-500 inline-block mr-2" /> Sale Saved Successfully!</Dialog.Title>
          <div className="mt-4 space-y-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">Your sale ({saleToPrint.data.invoiceId}) has been saved. Download PDF below.</p>
            <PDFDownloadLink
              document={React.createElement(PdfTemplate, { data: saleToPrint.data, store: saleToPrint.store })}
              fileName={`${saleToPrint.data.invoiceId || 'invoice'}.pdf`}
              className="w-full flex justify-center items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
            >
              {({ loading }) => loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Download className="h-4 w-4" /> Download PDF Now</>}
            </PDFDownloadLink>
          </div>
          <div className="mt-6 flex justify-end"><button type="button" className="rounded-lg border px-4 py-2" onClick={() => setSaleToPrint(null)}>Close</button></div>
        </TransitionedModal>
      )}

      {/* --- Missing Price Modal --- */}
      <TransitionedModal isOpen={!!productForPricing} onClose={() => setProductForPricing(null)}>
        <Dialog.Title className="text-lg font-medium dark:text-white">Price Not Found</Dialog.Title>
        <div className="mt-4 space-y-4">
          <p className="text-sm text-gray-500">Price for "{productForPricing?.product.name}" is missing in {invoiceCurrency}.</p>
          <FormInput label={`Price in ${invoiceCurrency}`} type="number" value={productForPricing?.manualPrice || ""} onChange={(val: string) => setProductForPricing(prev => prev ? ({ ...prev, manualPrice: val }) : null)} placeholder="0.00" />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="rounded-lg border px-4 py-2" onClick={() => setProductForPricing(null)}>Cancel</button>
          <button type="button" className="rounded-lg bg-blue-600 px-4 py-2 text-white" onClick={() => { if(Number(productForPricing?.manualPrice)>0){ addItemToCart(productForPricing?.product, productForPricing!.manualPrice, true, {}); setProductForPricing(null); } }}>Add to Cart</button>
        </div>
      </TransitionedModal>

      {/* --- Variant Modal --- */}
      <TransitionedModal isOpen={variantModal.isOpen} onClose={() => setVariantModal({ isOpen: false, product: null })} size="md">
        <Dialog.Title className="text-lg font-medium dark:text-white">Select Options</Dialog.Title>
        <div className="mt-4 space-y-4">
          {variantModal.product?.options?.map((opt: any, idx: number) => (
            <div key={idx}>
              <label className="block text-sm font-medium mb-1">{opt.name}</label>
              <select className="w-full rounded-lg border p-2.5 dark:bg-gray-700" value={selectedChoices[opt.name] || ""} onChange={(e) => setSelectedChoices(prev => ({ ...prev, [opt.name]: e.target.value }))}>
                <option value="">Not Included</option>
                {opt.values.map((val: string) => <option key={val} value={val}>{val}</option>)}
              </select>
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setVariantModal({ isOpen: false, product: null })} className="rounded-lg border px-4 py-2">Cancel</button>
          <button type="button" onClick={() => {
              const product = variantModal.product;
              const price = product.salePrices?.[invoiceCurrency];
              if (price === undefined || price === null || price === 0) {
                 setVariantModal({ isOpen: false, product: null });
                 setProductForPricing({ product, manualPrice: "" });
              } else {
                 addItemToCart(product, price.toString(), false, selectedChoices);
                 setVariantModal({ isOpen: false, product: null });
              }
            }} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Confirm & Add</button>
        </div>
      </TransitionedModal>
      
      {/* --- MISSING INFO MODAL (DEBT PROTECTION) --- */}
      <TransitionedModal isOpen={showMissingInfoModal} onClose={() => setShowMissingInfoModal(false)} size="md">
        <div className="text-center mb-4">
          <div className="bg-orange-100 p-3 rounded-full inline-block mb-2">
            <AlertCircle className="h-8 w-8 text-orange-600" />
          </div>
          <Dialog.Title className="text-xl font-bold text-gray-900 dark:text-white">Customer Details Required</Dialog.Title>
          <p className="text-sm text-gray-500 mt-1">
            This sale has an unpaid balance of <span className="font-bold text-red-600">{formatCurrency(debtRemaining, invoiceCurrency)}</span>.
            <br />You must record the customer's phone number to track this debt.
          </p>
        </div>

        <div className="space-y-4">
          <FormInput 
            label="Customer Name" 
            value={tempCustomerDetails.name} 
            onChange={(v: string) => setTempCustomerDetails(prev => ({ ...prev, name: v }))}
            placeholder="Enter full name"
          />
          <FormInput 
            label="Phone Number (Required)" 
            icon={<Phone className="h-4 w-4" />}
            value={tempCustomerDetails.phone} 
            onChange={(v: string) => setTempCustomerDetails(prev => ({ ...prev, phone: v }))}
            placeholder="e.g. 063..."
            autoFocus
          />
          <FormInput 
            label="Address" 
            icon={<MapPin className="h-4 w-4" />}
            value={tempCustomerDetails.address} 
            onChange={(v: string) => setTempCustomerDetails(prev => ({ ...prev, address: v }))}
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button 
            type="button"
            onClick={() => setShowMissingInfoModal(false)} 
            className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:text-white dark:border-gray-600"
          >
            Cancel
          </button>
          <button 
            type="button"
            disabled={!tempCustomerDetails.phone || !tempCustomerDetails.name}
            onClick={() => {
               // Update the main customer state
               setCustomer(prev => ({
                 ...prev!, 
                 id: prev?.id === 'walkin' ? `new_${crypto.randomUUID()}` : prev!.id,
                 name: tempCustomerDetails.name,
                 phone: tempCustomerDetails.phone,
                 address: tempCustomerDetails.address,
                 searchName: tempCustomerDetails.name.toLowerCase()
               }));
               setShowMissingInfoModal(false);
            }} 
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Update Customer
          </button>
        </div>
      </TransitionedModal>

    {/* --- QUICK SELL MODAL (MULTI-ITEM) --- */}
      <TransitionedModal 
        isOpen={fastSaleModal.isOpen} 
        onClose={() => setFastSaleModal({ isOpen: false, items: [] })}
        size="md"
      >
        <div className="text-center mb-4">
          <div className="bg-blue-100 p-3 rounded-full inline-block mb-3 dark:bg-blue-900/30">
            <Zap className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <Dialog.Title className="text-xl font-bold text-gray-900 dark:text-white">
            Missing Prices ({fastSaleModal.items.length})
          </Dialog.Title>
          <p className="text-sm text-gray-500 mt-1">Please set the price for these items to add them to the cart.</p>
        </div>

        <div className="max-h-[55vh] overflow-y-auto space-y-4 px-1 text-left custom-scrollbar">
          {fastSaleModal.items.map((item, index) => (
             <div key={index} className="p-4 bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl space-y-3">
                <h4 className="font-bold text-blue-700 dark:text-blue-400">Quick Sell: {item.product.name}</h4>
                
                {/* 1. Currency */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    1. Select Currency
                  </label>
                  <select
                    className="w-full rounded-lg border border-gray-300 p-2 dark:bg-gray-700"
                    value={item.currency}
                    onChange={(e) => handleUpdateFastSaleItem(index, 'currency', e.target.value)}
                  >
                    {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* 2. Price Input */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    2. Price ({item.currency})
                  </label>
                  <input
                    type="number"
                    className="w-full rounded-lg border border-gray-300 p-2 dark:bg-gray-700"
                    value={item.price}
                    onChange={(e) => handleUpdateFastSaleItem(index, 'price', e.target.value)}
                  />
                </div>
                
                 {/* 3. Quantity */}
                 <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    3. Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="w-full rounded-lg border border-gray-300 p-2 dark:bg-gray-700"
                    value={item.qty}
                    onChange={(e) => handleUpdateFastSaleItem(index, 'qty', e.target.value)}
                  />
                </div>
             </div>
          ))}
        </div>

        <div className="mt-6 flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
           <button
             type="button"
             onClick={() => setFastSaleModal({ isOpen: false, items: [] })}
             className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700 shadow-sm transition-colors"
           >
             Cancel
           </button>
           <button
             type="button"
             onClick={handleConfirmFastSale}
             className="flex-1 rounded-lg bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700 shadow-sm transition-colors"
           >
             Continue to POS
           </button>
        </div>
      </TransitionedModal>
    </>
  );
}

// =============================================================================
// 🌀 Helpers & UI Components
// =============================================================================

// --- NEW DRAFTS MODAL COMPONENT (MODERNIZED & FIXED) ---
function DraftsModal({ isOpen, onClose, onLoadDraft }: { isOpen: boolean, onClose: () => void, onLoadDraft: (draft: any) => void }) {
    const { data, error, isLoading, mutate } = useSWR(isOpen ? "/api/drafts" : null, fetcher);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const { user } = useAuth();

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!confirm("Delete this draft permanently?")) return;
        setDeletingId(id);
        try {
            const token = await user?.firebaseUser?.getIdToken();
            await fetch(`/api/drafts?id=${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            mutate(); // Refresh list
        } catch(err) {
            console.error(err);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <TransitionedModal isOpen={isOpen} onClose={onClose} size="lg">
             <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-4 mb-4">
                 <div className="flex items-center gap-2">
                     <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-lg">
                         <ClipboardList className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                     </div>
                     <div>
                         <Dialog.Title className="text-lg font-bold text-gray-900 dark:text-white">Saved Drafts</Dialog.Title>
                         <p className="text-xs text-gray-500 dark:text-gray-400">
                             {data?.drafts?.length ? `${data.drafts.length} drafts available` : 'Manage your unfinished sales'}
                         </p>
                     </div>
                 </div>
                 <button onClick={onClose} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
                     <X className="h-5 w-5" />
                 </button>
             </div>
             
             <div className="min-h-[300px] max-h-[600px] overflow-y-auto -mx-2 px-2 custom-scrollbar">
                 {/* 1. Show Error with Clear Instructions */}
                 {error ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                        <div className="bg-red-100 p-3 rounded-full mb-3 dark:bg-red-900/30">
                            <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">Unable to load drafts</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mb-4">{error.message}</p>
                        <div className="text-xs bg-gray-50 border border-gray-200 rounded p-2 text-gray-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400">
                            Developer Note: Check if <code>api/drafts/route.ts</code> is deployed and accessible.
                        </div>
                    </div>
                 ) : isLoading ? (
                     /* 2. Modern Loader */
                     <div className="flex flex-col items-center justify-center py-20">
                         <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
                         <span className="text-xs text-gray-400">Loading drafts...</span>
                     </div>
                 ) : data?.drafts?.length === 0 ? (
                     /* 3. Modern Empty State */
                     <div className="flex flex-col items-center justify-center py-20 text-center">
                         <div className="bg-gray-100 p-4 rounded-full mb-3 dark:bg-gray-700/50">
                             <FileBox className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                         </div>
                         <h3 className="text-sm font-medium text-gray-900 dark:text-white">No drafts found</h3>
                         <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                             Save a sale as a draft to finish it later. It will appear here.
                         </p>
                     </div>
                 ) : (
                     /* 4. Modern List Grid */
                     <div className="grid grid-cols-1 gap-3">
                        {data?.drafts?.map((draft: any) => (
                            <div key={draft.id} className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-semibold text-gray-900 dark:text-white truncate">
                                                {draft.customer?.name || "Unknown Customer"}
                                            </h4>
                                            {draft.items?.length > 0 && (
                                                <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300 ring-1 ring-inset ring-gray-500/10">
                                                    {draft.items.length} Items
                                                </span>
                                            )}
                                        </div>
                                        
                                        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-2">
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {new Date(draft.updatedAt).toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span>•</span>
                                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                                    {formatCurrency(draft.totalAmount, draft.invoiceCurrency)}
                                                </span>
                                            </div>
                                        </div>

                                        {draft.notes && (
                                            <p className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-700/50 p-2 rounded-md italic truncate max-w-md">
                                                "{draft.notes}"
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2 self-start sm:self-center w-full sm:w-auto mt-2 sm:mt-0">
                                        <button 
                                            onClick={(e) => handleDelete(e, draft.id)}
                                            disabled={deletingId === draft.id}
                                            className="flex-1 sm:flex-none justify-center rounded-lg px-3 py-2 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 border border-transparent transition-colors flex items-center gap-1"
                                            title="Delete Draft"
                                        >
                                            {deletingId === draft.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                                            <span className="sm:hidden">Delete</span>
                                        </button>
                                        <button 
                                            onClick={() => onLoadDraft(draft)}
                                            className="flex-2 sm:flex-none justify-center flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all"
                                        >
                                            Open Draft <ArrowRight className="h-3 w-3" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                     </div>
                 )}
             </div>
             
             <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                <button onClick={onClose} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors">
                    Close
                </button>
             </div>
        </TransitionedModal>
    );
}

const LoadingSpinner = () => <div className="flex h-screen w-full items-center justify-center"><div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" /></div>;
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <div className={`rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 ${className}`}>{children}</div>;

// --- FormInput with Scroll Safety ---
const FormInput = React.forwardRef(({ label, type = "text", className = "", onChange, icon, ...props }: any, ref) => (
  <div className={className}>
    {label && <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <div className="relative">
      {icon && <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">{icon}</div>}
      <input 
        type={type} 
        ref={ref} 
        {...props} 
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        onWheel={(e) => type === 'number' && (e.target as HTMLInputElement).blur()} // SCROLL SAFETY FIX
        className={`w-full rounded-lg border border-gray-300 bg-white p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white ${icon ? 'pl-10' : ''}`}
      />
    </div>
  </div>
));
FormInput.displayName = "FormInput";

const FormSelect = ({ label, value, onChange, children, className = "", ...props }: any) => (
  <div className={className}>
    {label && <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props} className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
      {children}
    </select>
  </div>
);

const TotalRow = ({ label, value, isDebt = false, isBold = false, className = "" }: any) => (
  <div className={`flex justify-between text-sm ${isBold ? 'font-semibold' : ''} ${isDebt ? 'text-red-600 dark:text-red-500' : 'text-gray-900 dark:text-white'} ${className}`}>
    <span className="text-gray-600 dark:text-gray-300">{label}:</span>
    <span className={isBold ? 'text-lg' : ''}>{value}</span>
  </div>
);

const TransitionedModal = ({ isOpen, onClose, children, size = 'md' }: any) => {
  const sizeClasses: Record<string, string> = { md: 'max-w-md', lg: 'max-w-3xl', xl: 'max-w-5xl' };
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <div className="fixed inset-0 bg-black/60 dark:bg-black/80" />
        <div className="fixed inset-0 overflow-y-auto"><div className="flex min-h-full items-center justify-center p-4 text-center">
          <Dialog.Panel className={`w-full ${sizeClasses[size]} transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all dark:bg-gray-800`}>{children}</Dialog.Panel>
        </div></div>
      </Dialog>
    </Transition>
  );
}

// --- FULLY RESTORED DATE PICKER (No Truncation) ---
function NewDateRangePicker({
  date,
  onApply,
  className,
  singleDateMode = false,
}: {
  date: DateRange | undefined;
  onApply: (date: DateRange | undefined) => void;
  className?: string;
  singleDateMode?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(date?.from || new Date());
  const [selectedDate, setSelectedDate] = useState<DateRange | undefined>(date);
  const [hoveredDate, setHoveredDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    setSelectedDate(date);
    setCurrentMonth(date?.from || new Date());
  }, [date]);

  const handleApply = () => {
    onApply(selectedDate);
    setIsOpen(false);
  };
  const handleCancel = () => {
    setSelectedDate(date); 
    setCurrentMonth(date?.from || new Date()); 
    setIsOpen(false);
  };
  const handleOpenChange = (open: boolean) => {
    if (!open) handleCancel(); 
    setIsOpen(open);
  };
  
  const handleDayClick = (day: Date) => {
    if (singleDateMode) {
      setSelectedDate({ from: day, to: day });
      onApply({ from: day, to: day }); 
      setIsOpen(false); 
    } else {
      const { from, to } = selectedDate || {};
      if (!from) {
        setSelectedDate({ from: day, to: undefined });
      } else if (from && !to) {
        if (isAfter(day, from)) {
          setSelectedDate({ from, to: day });
        } else {
          setSelectedDate({ from: day, to: from }); 
        }
      } else if (from && to) {
        setSelectedDate({ from: day, to: undefined });
      }
    }
  };

  const displayedDate = date; 
  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal shadow-sm bg-white dark:bg-gray-700",
              !displayedDate && "text-muted-foreground"
            )}
          >
            <CalendarIconLucide className="mr-2 h-4 w-4" />
            {displayedDate?.from ? (
              (displayedDate.to && !singleDateMode) ? (
                <>
                  {format(displayedDate.from, "LLL dd, y")} -{" "}
                  {format(displayedDate.to, "LLL dd, y")}
                </>
              ) : (
                format(displayedDate.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-white dark:bg-gray-800 border dark:border-gray-700" align="start">
          <CalendarGrid
            month={currentMonth}
            selectedDate={selectedDate}
            onDayClick={handleDayClick}
            hoveredDate={hoveredDate}
            setHoveredDate={setHoveredDate}
            onMonthChange={setCurrentMonth}
            singleDateMode={singleDateMode}
          />
          {!singleDateMode && (
            <div className="flex justify-end gap-2 p-4 border-t dark:border-gray-600">
              <Button variant="ghost" size="sm" onClick={handleCancel}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleApply}>
                Apply
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

function CalendarGrid({
  month,
  selectedDate,
  onDayClick,
  hoveredDate,
  setHoveredDate,
  onMonthChange,
  singleDateMode,
}: {
  month: Date;
  selectedDate: DateRange | undefined;
  onDayClick: (date: Date) => void;
  hoveredDate: Date | undefined;
  setHoveredDate: (date: Date | undefined) => void;
  onMonthChange: (date: Date) => void;
  singleDateMode: boolean;
}) {
  const firstDay = startOfMonth(month);
  const lastDay = endOfMonth(month);
  const startDate = startOfWeek(firstDay);
  const endDate = endOfWeek(lastDay);
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  
  const nextMonth = () => onMonthChange(add(month, { months: 1 }));
  const prevMonth = () => onMonthChange(sub(month, { months: 1 }));

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-lg font-semibold dark:text-white">
          {format(month, "MMMM yyyy")}
        </span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400">
            {day}
          </div>
        ))}
      </div>
      <div 
        className="grid grid-cols-7 gap-1 mt-2"
        onMouseLeave={() => !singleDateMode && setHoveredDate(undefined)}
      >
      {days.map(day => {
          const isCurrentMonth = isSameMonth(day, month);
          const isSelectedStart = !!selectedDate?.from && isSameDay(day, selectedDate.from);
          const isSelectedEnd = !!selectedDate?.to && isSameDay(day, selectedDate.to);
          const isInRange = !!(selectedDate?.from && selectedDate?.to) && 
                            !singleDateMode &&
                            isAfter(day, selectedDate.from) && 
                            isBefore(day, selectedDate.to);
          const isHovering = !!(selectedDate?.from && !selectedDate.to && hoveredDate) && !singleDateMode;

          const isHoverStart = isHovering && hoveredDate && selectedDate.from && isBefore(hoveredDate, selectedDate.from)
            ? hoveredDate 
            : selectedDate?.from;

          const isHoverEnd = isHovering && hoveredDate && selectedDate.from && isAfter(hoveredDate, selectedDate.from)
            ? hoveredDate 
            : selectedDate?.from;

          const isInHoverRange = isHovering && isHoverStart && isHoverEnd && isAfter(day, isHoverStart) && isBefore(day, isHoverEnd);
   return (
            <button
              key={day.toString()}
              type="button"
              onClick={() => onDayClick(day)}
              onMouseEnter={() => !singleDateMode && setHoveredDate(day)}
              className={cn(
                "h-9 w-9 flex items-center justify-center rounded-lg text-sm",
                !isCurrentMonth && "text-gray-400 dark:text-gray-600",
                isCurrentMonth && "text-gray-800 dark:text-gray-200",
                isToday(day) && "font-bold text-blue-600",
                (isSelectedStart || isSelectedEnd) && "bg-blue-600 text-white hover:bg-blue-700",
                isInRange && "bg-blue-100 dark:bg-blue-900/50 rounded-none",
                isSelectedStart && !singleDateMode && "rounded-l-lg",
                isSelectedEnd && !singleDateMode && "rounded-r-lg",
                isHovering && (isSameDay(day, isHoverStart!) || isSameDay(day, isHoverEnd!)) && "bg-blue-600/50 text-white",
                isInHoverRange && "bg-blue-100/50 dark:bg-blue-900/20",
                !isSelectedStart && !isSelectedEnd && !isInRange && isCurrentMonth && "hover:bg-gray-100 dark:hover:bg-gray-700"
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}