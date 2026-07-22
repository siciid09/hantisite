"use client";

import React, { useState, useEffect, Suspense, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation"; // Added useRouter
import useSWR, { useSWRConfig } from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import dayjs from "dayjs";
import { useSettings } from "@/app/contexts/SettingsContext"; // <-- NEW IMPORT
import {
  AdvancedFilterBar,
  LoadingSpinner,
  ErrorDisplay,
  fetcher,
  ViewSaleModal,
  NewReturnModal,
  CreateInvoiceModal,
  SalesDashboard,
  SalesDataContainer,
  SalesReturns,
  TransitionedModal
} from "./components";
import { Dialog } from "@headlessui/react";
import { 
  Download, Loader2, FileText, Plus, Trash2, X, Save, 
  Printer, ClipboardList, MapPin, Phone, AlertCircle 
} from "lucide-react";

// --- PDF Imports ---
import { PDFDownloadLink } from "@react-pdf/renderer";
import { getTemplateComponent, ReportType } from "@/lib/pdfService";

// --- Import Product Modal (Ensure path is correct) ---

import { ProductFormModal } from './../products/ProductFormModal'; 
// OR if it's in the same folder: iport { ProductFormModal } from "./components";

// --- HELPERS ---
import { type DateRange } from "react-day-picker";
import { format } from "date-fns";

// --- Form Components Helpers (Internal) ---
const FormInput = ({ label, value, onChange, ...props }: any) => (
  <div className="w-full">
    {label && <label className="mb-1 block text-sm font-medium">{label}</label>}
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-gray-300 p-2 dark:bg-gray-700 dark:border-gray-600"
      {...props}
    />
  </div>
);

const FormSelect = ({ label, value, onChange, children, ...props }: any) => (
  <div className="w-full">
    {label && <label className="mb-1 block text-sm font-medium">{label}</label>}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-gray-300 p-2 dark:bg-gray-700 dark:border-gray-600"
      {...props}
    >
      {children}
    </select>
  </div>
);

// =============================================================================
// ⚡ POS FORM COMPONENT (The Missing Piece)
// =============================================================================
function PosForm() {
  const { user, subscription } = useAuth();
  const { primaryCurrency } = useSettings(); // <-- HOOK ADDED
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate } = useSWRConfig();

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Variant Modal State
  const [variantModal, setVariantModal] = useState<{ isOpen: boolean; product: any | null }>({ isOpen: false, product: null });
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});

  // Main Form State
  const [invoiceCurrency, setInvoiceCurrency] = useState(primaryCurrency || "USD"); // <-- DYNAMIC DEFAULT
  const [items, setItems] = useState<any[]>([]);
  const [customer, setCustomer] = useState<any | null>({ id: "walkin", name: "Walk-in Customer", phone: "", whatsapp: "", notes: "" });
  const [paymentLines, setPaymentLines] = useState<any[]>([]);
  const [saleDate, setSaleDate] = useState<DateRange | undefined>({ from: new Date(), to: new Date() });
  
  // Modals
  const [productForPricing, setProductForPricing] = useState<any | null>(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [saleToPrint, setSaleToPrint] = useState<any | null>(null);
  const [PdfTemplate, setPdfTemplate] = useState<React.ElementType | null>(null);

  const [salesperson, setSalesperson] = useState(user?.name || "Web Staff");
  const [additionalNotes, setAdditionalNotes] = useState("");
  
  // --- DEBT PROTECTION STATE ---
  const [showMissingInfoModal, setShowMissingInfoModal] = useState(false);
  const [tempCustomerDetails, setTempCustomerDetails] = useState({ name: "", phone: "", address: "" });

  // --- ⚡ FAST SALE AUTO-ADD EFFECT ---
  useEffect(() => {
    const fastId = searchParams.get("addToCart");
    // Parse the string quantity parameter safely to prevent string concatenation bugs
    const fastQty = Math.max(1, parseInt(searchParams.get("qty") || "1", 10)).toString();

    if (fastId) {
      const loadFastItem = async () => {
         try {
            // Re-using your global fetcher
            const data = await fetcher(`/api/products/${fastId}`);
            if (data && data.product) {
               const p = data.product;
               const price = p.salePrices?.[invoiceCurrency] || 0;
               // Add to cart with specific qty
               addItemToCart(p, price.toString(), false, {}, fastQty);
               // Clear URL so refreshing doesn't re-add
               router.replace('/sales?view=pos'); 
            }
         } catch(e) {
            console.error("Fast Sale Error:", e);
         }
      };
      loadFastItem();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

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
    setSalesperson(user?.name || "Web Staff");
    setAdditionalNotes("");
    setError(null);
    setIsSaving(false);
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
        costPriceUsd: product.costPrices?.USD || 0,
        stock: product.quantity,
        discount: "0",
        manualPrice: manualPrice,
        selectedVariants: variants,
      },
    ]);
  };

  const handleSaveSale = async (action: 'save' | 'save_print') => {
    // ... (Simplified save logic for brevity - ensure this matches your backend)
    setError(null); 
    if (isOverpaid) return setError("Overpayment is not allowed.");
    if (items.length === 0) return setError("Please add items.");
    
    setIsSaving(true);
    
    const transaction = {
      customer, 
      invoiceCurrency,
      items: items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: Number(item.quantity) || 0,
        discount: Number(item.discount) || 0,
        pricePerUnit: Number(item.pricePerUnit) || 0,
        selectedVariants: item.selectedVariants || {}, 
      })),
      paymentLines: paymentLines.map(line => ({
          method: line.method,
          amount: Number(line.amount),
          currency: line.currency,
          valueInInvoiceCurrency: Number(line.valueInInvoiceCurrency)
      })),
      saleDate: saleDate?.from ? format(saleDate.from, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      salesperson, 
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
      
      if (action === 'save_print') {
        // ... (Print logic)
        resetForm(); 
      } else {
        resetForm();
        router.push('/sales?view=history');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h2 className="text-xl font-bold dark:text-white">New Sale (POS)</h2>
         <button 
           type="button" 
           onClick={() => router.push('/sales?view=dashboard')}
           className="text-sm text-blue-600 hover:underline"
         >
            Back to Dashboard
         </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT: Cart */}
          <div className="lg:col-span-2 space-y-4">
             {/* Product Search & Cart Table Here */}
             <div className="rounded-lg border bg-white p-4 shadow-sm dark:bg-gray-800">
                <p className="text-gray-500 text-sm mb-4">Cart ({items.length} items)</p>
                <div className="space-y-2">
                    {items.map(item => (
                        <div key={item.id} className="flex justify-between border-b pb-2">
                            <span>{item.productName} (x{item.quantity})</span>
                            <span className="font-bold">{item.pricePerUnit} {invoiceCurrency}</span>
                        </div>
                    ))}
                    {items.length === 0 && <p className="text-center text-gray-400 py-4">Cart is empty</p>}
                </div>
             </div>
          </div>

          {/* RIGHT: Totals & Actions */}
          <div className="space-y-4">
             <div className="rounded-lg border bg-white p-4 shadow-sm dark:bg-gray-800">
                <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{totalAmount.toFixed(2)} {invoiceCurrency}</span>
                </div>
                <button 
                    onClick={() => handleSaveSale('save')}
                    disabled={isSaving || items.length === 0}
                    className="mt-4 w-full rounded-lg bg-blue-600 py-3 text-white font-bold hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSaving ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "Complete Sale"}
                </button>
             </div>
          </div>
      </div>
      
      {/* Modals */}
      {showAddProductModal && (
        <ProductFormModal
          productToEdit={null}
          onClose={() => { setShowAddProductModal(false); mutate((key: any) => typeof key === 'string' && key.startsWith('/api/products'), undefined, { revalidate: true }); }}
          storeId={subscription?.storeId || user?.storeId || ""}
        />
      )}
    </div>
  );
}

// =============================================================================
// 📝 Main Sales Page Component
// =============================================================================
function SalesPage() {
  const { user, loading: authLoading, subscription } = useAuth();
  const { primaryCurrency } = useSettings(); // <-- HOOK ADDED
  const searchParams = useSearchParams();
  const view = searchParams.get("view") || "dashboard";

  // ⚡ LOGIC: If URL has 'addToCart' OR view is 'pos', render the POS Form
  const isPosMode = view === 'pos' || searchParams.has('addToCart');

  // Global filters
  const [filters, setFilters] = useState({
    currency: primaryCurrency || "USD", // <-- DYNAMIC DEFAULT
    startDate: dayjs().startOf("month").format("YYYY-MM-DD"),
    endDate: dayjs().endOf("month").format("YYYY-MM-DD"),
    searchQuery: "",
    status: "",
    paymentMethod: "",
    salespersonId: "",
    tag: "",
    amountMin: "",
    amountMax: "",
    customerId: "",
    productId: "",
    branch: "",
  });

  // --- Modal State ---
  const [viewingSale, setViewingSale] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isNewReturnModalOpen, setIsNewReturnModalOpen] = useState(false);
  const [isCreateInvoiceModalOpen, setIsCreateInvoiceModalOpen] = useState(false);
  const [saleToReturn, setSaleToReturn] = useState<any | null>(null);

  // --- PDF Modal State ---
  const [saleToPrint, setSaleToPrint] = useState<any | null>(null);
  const [PdfTemplate, setPdfTemplate] = useState<React.ElementType | null>(null);
  
  // --- PDF state for single RETURN ---
  const [returnToPrint, setReturnToPrint] = useState<any | null>(null);
  const [ReturnPdfTemplate, setReturnPdfTemplate] = useState<React.ElementType | null>(null);

  // --- SWR Data Fetching (Returns View) ---
  const returnsQueryString = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    params.set("view", "returns");
    return params.toString();
  }, [filters]);

  const returnsApiUrl = `/api/returns?${returnsQueryString}`;
  const {
    data: returnsApiData,
    error: returnsApiError,
    isLoading: returnsApiIsLoading,
    mutate: mutateReturns,
  } = useSWR(
    !authLoading && view === 'returns' ? returnsApiUrl : null,
    fetcher
  );
  
  // --- Handlers ---
  const handleApplyFilters = (newFilters: any) => setFilters(newFilters);
  const handleViewSale = (sale: any) => { setViewingSale(sale); setIsViewModalOpen(true); };
  const handleOpenReturnModal = (sale: any | null = null) => { setSaleToReturn(sale); setIsNewReturnModalOpen(true); };
  const handleCloseReturnModal = () => { setIsNewReturnModalOpen(false); setSaleToReturn(null); };

  const handlePrintSale = (sale: any) => {
    const storeInfo = {
      name: subscription?.storeName || "My Store",
      address: subscription?.storeAddress || "123 Main St",
      phone: subscription?.storePhone || "555-1234",
      logoUrl: subscription?.logoUrl, 
      planId: subscription?.planId,   
    };
    
    const fullSaleData = {
        ...sale,
        customer: {
            ...sale.customer,
            name: sale.customer?.name || "Walk-in Customer",
            phone: sale.customer?.phone || "",
            address: sale.customer?.address || "",
        }
    };

    const TemplateComponent = getTemplateComponent('invoice' as ReportType, subscription);
    setPdfTemplate(() => TemplateComponent); 
    setSaleToPrint({ data: fullSaleData, store: storeInfo }); 
  };
  
  const handlePrintReturn = (ret: any) => {
    const storeInfo = {
      name: subscription?.storeName || "My Store",
      address: subscription?.storeAddress || "123 Main St",
      phone: subscription?.storePhone || "555-1234",
      logoUrl: subscription?.logoUrl, 
      planId: subscription?.planId,   
    };
    const TemplateComponent = getTemplateComponent('refund' as ReportType, subscription);
    setReturnPdfTemplate(() => TemplateComponent); 
    setReturnToPrint({ data: ret, store: storeInfo }); 
  };

  // ---------------------------------
  // 🎨 Main Render
  // ---------------------------------
  
  // ⚡ FIX: Render ONLY PosForm when in POS mode
  if (isPosMode) {
    return <PosForm />;
  }

  return (
    <>
      <AdvancedFilterBar
        initialFilters={filters}
        onApplyFilters={handleApplyFilters}
      />

      {authLoading && <LoadingSpinner />}
      
      {view === 'dashboard' && (
        <SalesDashboard
          filters={filters}
          onViewSale={handleViewSale}
          onPrintSale={handlePrintSale}
          onRefund={handleOpenReturnModal}
        />
      )}
      
      {view === 'history' && (
        <SalesDataContainer
          filters={filters}
          view="history"
          onViewSale={handleViewSale}
          onPrintSale={handlePrintSale}
          onRefund={handleOpenReturnModal}
        />
      )}
      
      {view === 'returns' && (
        <>
          {returnsApiError && <ErrorDisplay error={returnsApiError} />}
          <SalesReturns
            data={returnsApiData}
            isLoading={returnsApiIsLoading}
            currency={filters.currency}
            onPageChange={() => {}} 
            onNewReturn={() => handleOpenReturnModal(null)} 
            onViewReturn={(ret: any) => console.log("View Return:", ret)}
            onPrintReturn={handlePrintReturn} 
          />
        </>
      )}
      
      {view === 'invoices' && (
         <SalesDataContainer
          filters={filters}
          view="invoices"
          onViewSale={handleViewSale}
          onPrintSale={handlePrintSale}
          onRefund={handleOpenReturnModal}
          onCreateInvoice={() => setIsCreateInvoiceModalOpen(true)}
        />
      )}
      
      {/* --- Standard Modals --- */}
      <ViewSaleModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        sale={viewingSale}
        onPrint={handlePrintSale}
      />
      
      <NewReturnModal
        isOpen={isNewReturnModalOpen}
        onClose={handleCloseReturnModal}
        onSuccess={mutateReturns} 
        saleToReturn={saleToReturn} 
      />
      
      <CreateInvoiceModal
        isOpen={isCreateInvoiceModalOpen}
        onClose={() => setIsCreateInvoiceModalOpen(false)}
        onPrint={handlePrintSale}
        globalFilters={filters}
      />

      {/* --- PDF Download Modal for INVOICES --- */}
      {saleToPrint && PdfTemplate && (
        <TransitionedModal isOpen={true} onClose={() => setSaleToPrint(null)} size="md">
          <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900 dark:text-white flex items-center">
            <FileText className="h-6 w-6 text-blue-500 inline-block mr-2" />
            PDF Ready for Download
          </Dialog.Title>
          <div className="mt-4 space-y-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Your invoice ({saleToPrint.data.invoiceId}) is ready.
            </p>
            
            <PDFDownloadLink
              document={React.createElement(PdfTemplate, { data: saleToPrint.data, store: saleToPrint.store })}
              fileName={`${saleToPrint.data.invoiceId || 'invoice'}.pdf`}
              className="w-full flex justify-center items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {({ loading }) => 
                loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Download className="h-4 w-4" /> Download PDF Now</>
              }
            </PDFDownloadLink>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              onClick={() => setSaleToPrint(null)}
            >
              Close
            </button>
          </div>
        </TransitionedModal>
      )}
      
      {/* --- PDF Download Modal for REFUNDS --- */}
      {returnToPrint && ReturnPdfTemplate && (
        <TransitionedModal isOpen={true} onClose={() => setReturnToPrint(null)} size="md">
          <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900 dark:text-white flex items-center">
            <FileText className="h-6 w-6 text-blue-500 inline-block mr-2" />
            Credit Note Ready
          </Dialog.Title>
          <div className="mt-4 space-y-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Your credit note (ID: {returnToPrint.data.id.slice(0, 8)}...) is ready.
            </p>
            
            <PDFDownloadLink
              document={React.createElement(ReturnPdfTemplate, { data: returnToPrint.data, store: returnToPrint.store })}
              fileName={`CreditNote_${returnToPrint.data.id.slice(0, 6)}.pdf`}
              className="w-full flex justify-center items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {({ loading }) => 
                loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Download className="h-4 w-4" /> Download Credit Note</>
              }
            </PDFDownloadLink>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              onClick={() => setReturnToPrint(null)}
            >
              Close
            </button>
          </div>
        </TransitionedModal>
      )}
    </>
  );
}

// =============================================================================
// 📦 Suspense Wrapper
// =============================================================================
export default function SalesPageWrapper() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <SalesPage />
    </Suspense>
  );
}