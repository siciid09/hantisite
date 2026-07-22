// File: app/(main)/products/page.tsx
//

"use client";
import { useBranch } from "@/app/contexts/BranchContext";
import { motion, AnimatePresence } from 'framer-motion';
import { useSettings } from "@/app/contexts/SettingsContext"; 
import { ProductFormModal } from "./ProductFormModal";
import { 
  UploadCloud, TrendingUp, History, DollarSign, BarChart3,
  ArrowRightLeft, AlertCircle, Box, Package, Tag, GitCompare, 
  BookOpen, Plus, Trash, Edit, Search,ShoppingCart, AlertTriangle, Wallet, 
  X, PackageCheck, PackageX, Warehouse, Loader2, List, Pencil, 
  Camera, Download, Calendar as CalendarIconLucide, ChevronDown, 
  Eye, ChevronLeft, ChevronRight, Layers, Image as ImageIcon,
  Save, Building2, User, Phone, MessageCircle, Mail, MapPin,
  CreditCard, Receipt, CheckCircle2, FileText,
  Globe, Smartphone, Gamepad2, Armchair, Sparkles, 
  Trophy, Baby, Leaf, Tags, ArrowLeft, Zap
} from 'lucide-react';

import React, { useState, useEffect, useMemo } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRInfinite from "swr/infinite";
import { useAuth } from "@/app/contexts/AuthContext"; 
import { auth, storage } from "@/lib/firebaseConfig";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import dayjs from "dayjs";
import Image from "next/image";
import Link from "next/link"; 
import { useRouter, useSearchParams } from "next/navigation"; 

// --- PDF Generation ---
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer';
import { getTemplateComponent, ReportType } from '@/lib/pdfService';

// --- Excel/PDF Legacy ---
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

import { Button } from "../../components/ui/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { cn } from "@/lib/utils";
import { 
  add, addDays, format, startOfWeek, startOfMonth, endOfDay,
  eachDayOfInterval, endOfMonth, endOfWeek, isSameDay, isSameMonth,
  isToday, parse, sub, isAfter, isBefore
} from "date-fns";
import { type DateRange } from "react-day-picker";

// (A) Helpers
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not authenticated.");
  const token = await user.getIdToken();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const errorBody = await res.json();
    throw new Error(errorBody.error || `API Error: ${res.status}`);
  }
  return res.json();
};

function useDebounce(value: any, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

const formatCurrency = (amount: number | undefined | null, currency: string): string => {
  if (amount == null) return "N/A";
  const style = (currency === "USD" || currency === "EUR") ? "currency" : "decimal";
  const options: Intl.NumberFormatOptions = {
    style: style,
    minimumFractionDigits: (currency === "SLSH" || currency === "SOS" || currency === "BIRR" || currency === "KSH") ? 0 : 2,
    maximumFractionDigits: (currency === "SLSH" || currency === "SOS" || currency === "BIRR" || currency === "KSH") ? 0 : 2,
  };
  if (style === "currency") {
    options.currency = currency;
    options.currencyDisplay = "symbol";
  }
  const formatter = new Intl.NumberFormat("en-US", options);
  let formatted = formatter.format(amount);
  if (style === "decimal") {
    formatted = `${currency} ${formatted}`;
  }
  return formatted;
};

// -----------------------------------------------------------------------------
// (H) HELPER COMPONENTS
// -----------------------------------------------------------------------------
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 transition-colors duration-200", className)}>
    {children}
  </div>
);

const KpiCard = ({ title, value, icon: Icon, color = "text-gray-500", bgClass = "bg-gradient-to-br from-blue-500 to-blue-700", className = "" }: {
  title: string,
  value: string | number,
  icon: React.ElementType,
  color?: string,
  bgClass?: string,
  className?: string
}) => (
  <div className={cn(`flex flex-col justify-between rounded-xl p-5 shadow-lg transition-transform hover:-translate-y-1 duration-300 border border-white/10 ${bgClass}`, className)}>
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-white/90 drop-shadow-sm">{title}</span>
      <div className="rounded-full bg-white/20 p-2 backdrop-blur-sm">
        <Icon className="h-5 w-5 text-white drop-shadow-sm" />
      </div>
    </div>
    <div className="mt-4 truncate text-3xl font-bold leading-tight text-white drop-shadow-md">
      {value}
    </div>
  </div>
);

const LoadingSpinner = () => (
  <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900">
    <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
  </div>
);

const TableLoader = () => (
  <div className="flex w-full justify-center p-8">
    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
  </div>
);

const ErrorDisplay = ({ error }: { error: Error | string }) => (
  <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-700 dark:border-red-700 dark:bg-red-900/20 dark:text-red-400">
    <div className="flex items-center gap-3">
      <AlertTriangle className="h-5 w-5" />
      <div>
        <h3 className="font-semibold">Error</h3>
        <p className="text-sm">{typeof error === 'string' ? error : error.message}</p>
      </div>
    </div>
  </div>
);

const TableEmptyState = ({ message }: { message: string }) => (
  <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
    <List className="mx-auto mb-2 h-12 w-12 opacity-50" />
    {message}
  </div>
);

const ModalBase = ({ title, onClose, children }: { title: string, onClose: () => void, children: React.ReactNode }) => (
  <div 
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity"
    onClick={onClose}
  >
    <div 
      className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-800 transition-transform"
      onClick={(e) => e.stopPropagation()} 
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
        <button onClick={onClose} className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors">
          <X className="h-5 w-5" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const FormInput = ({ label, value, onChange, error, ...props }: {
  label: string,
  value: string | number,
  onChange: (val: string) => void,
  error?: string,
  [key: string]: any
}) => (
  <div className="w-full">
    {label && <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "w-full rounded-lg border p-2.5 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white",
        error ? "border-red-500 focus:ring-red-500" : "border-gray-300 dark:border-gray-600"
      )}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
);

const FormTextArea = ({ label, value, onChange, error, ...props }: {
  label: string,
  value: string,
  onChange: (val: string) => void,
  error?: string,
  [key: string]: any
}) => (
  <div>
    {label && <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "w-full rounded-lg border p-2.5 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white",
        error ? "border-red-500 focus:ring-red-500" : "border-gray-300 dark:border-gray-600"
      )}
      rows={3}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
);

const FormSelect = ({ label, value, onChange, children, error, className, ...props }: {
  label?: string,
  value: string | number,
  onChange: (val: string) => void,
  children: React.ReactNode,
  error?: string,
  className?: string
  [key: string]: any
}) => (
  <div className="w-full">
    {label && <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "w-full rounded-lg border p-2.5 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white",
        error ? "border-red-500 focus:ring-red-500" : "border-gray-300 dark:border-gray-600",
        className
      )}
      {...props}
    >
      {children}
    </select>
  </div>
);

// (B) Built-in Date Range Picker
function NewDateRangePicker({ date, onApply, className }: { date: DateRange | undefined; onApply: (date: DateRange | undefined) => void; className?: string; }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(date?.from || new Date());
  const [selectedDate, setSelectedDate] = useState<DateRange | undefined>(date);
  const [hoveredDate, setHoveredDate] = useState<Date | undefined>(undefined);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => { if (typeof window !== "undefined") setIsSmallScreen(window.innerWidth < 768); };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const numberOfMonths = isSmallScreen ? 1 : 2;

  useEffect(() => {
    setSelectedDate(date);
    setCurrentMonth(date?.from || new Date());
  }, [date]);

  const handleApply = () => { onApply(selectedDate); setIsOpen(false); };
  const handleCancel = () => { setSelectedDate(date); setCurrentMonth(date?.from || new Date()); setIsOpen(false); };
  const handleOpenChange = (open: boolean) => { if (!open) handleCancel(); setIsOpen(open); };

  const displayedDate = date; 
  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button id="date" variant="outline" className={cn("w-full justify-start text-left font-normal shadow-sm bg-white dark:bg-gray-800 dark:text-white dark:border-gray-700", !displayedDate && "text-muted-foreground")}>
            <CalendarIconLucide className="mr-2 h-4 w-4" />
            {displayedDate?.from ? (
              displayedDate.to ? (
                <>{format(displayedDate.from, "LLL dd, y")} - {format(displayedDate.to, "LLL dd, y")}</>
              ) : (format(displayedDate.from, "LLL dd, y"))
            ) : (<span>Pick a date</span>)}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-white dark:bg-gray-900 border dark:border-gray-700 shadow-xl" align="start">
          <div className="flex flex-col sm:flex-row">
            {Array.from({ length: numberOfMonths }).map((_, i) => (
              <CalendarGrid key={i} month={add(currentMonth, { months: i })} selectedDate={selectedDate} setSelectedDate={setSelectedDate} hoveredDate={hoveredDate} setHoveredDate={setHoveredDate} onMonthChange={setCurrentMonth} showMonthNav={i === 0} showMonthName={numberOfMonths === 1} />
            ))}
          </div>
          <div className="flex justify-end gap-2 p-4 border-t dark:border-gray-800">
            <Button variant="ghost" size="sm" onClick={handleCancel} className="dark:text-gray-300 dark:hover:bg-gray-800">Cancel</Button>
            <Button size="sm" onClick={handleApply} className="bg-blue-600 text-white hover:bg-blue-700">Apply</Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function CalendarGrid({ month, selectedDate, setSelectedDate, hoveredDate, setHoveredDate, onMonthChange, showMonthNav }: any) {
  const firstDay = startOfMonth(month);
  const lastDay = endOfMonth(month);
  const startDate = startOfWeek(firstDay);
  const endDate = endOfWeek(lastDay);
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const handleDateClick = (day: Date) => {
    const { from, to } = selectedDate || {};
    if (!from) setSelectedDate({ from: day, to: undefined });
    else if (from && !to) {
      if (isAfter(day, from)) setSelectedDate({ from, to: day });
      else setSelectedDate({ from: day, to: from });
    } else if (from && to) setSelectedDate({ from: day, to: undefined });
  };
  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold dark:text-white">{format(month, "MMMM yyyy")}</span>
        {showMonthNav && (
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7 dark:text-gray-300 dark:hover:bg-gray-800" onClick={() => onMonthChange(sub(month, { months: 1 }))}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 dark:text-gray-300 dark:hover:bg-gray-800" onClick={() => onMonthChange(add(month, { months: 1 }))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map(day => <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400">{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1 mt-2" onMouseLeave={() => setHoveredDate(undefined)}>
        {days.map(day => {
          const isCurrentMonth = isSameMonth(day, month);
          const isSelectedStart = !!selectedDate?.from && isSameDay(day, selectedDate.from);
          const isSelectedEnd = !!selectedDate?.to && isSameDay(day, selectedDate.to);
          const isInRange = !!(selectedDate?.from && selectedDate?.to) && isAfter(day, selectedDate.from) && isBefore(day, selectedDate.to);
          const isHovering = !!(selectedDate?.from && !selectedDate.to && hoveredDate);
          const isHoverStart = isHovering && hoveredDate && selectedDate.from && isBefore(hoveredDate, selectedDate.from) ? hoveredDate : selectedDate?.from;
          const isHoverEnd = isHovering && hoveredDate && selectedDate.from && isAfter(hoveredDate, selectedDate.from) ? hoveredDate : selectedDate?.from;
          const isInHoverRange = isHovering && isHoverStart && isHoverEnd && isAfter(day, isHoverStart) && isBefore(day, isHoverEnd);
          return (
            <button
              key={day.toString()} type="button" onClick={() => handleDateClick(day)} onMouseEnter={() => setHoveredDate(day)}
              className={cn(
                "h-8 w-8 flex items-center justify-center rounded-lg text-sm transition-colors duration-200",
                !isCurrentMonth && "text-gray-400 dark:text-gray-600",
                isCurrentMonth && "text-gray-800 dark:text-gray-200",
                isToday(day) && "font-bold text-blue-600 dark:text-blue-400",
                (isSelectedStart || isSelectedEnd) && "bg-blue-600 text-white hover:bg-blue-700",
                isInRange && "bg-blue-100 dark:bg-blue-900/40 rounded-none",
                isSelectedStart && "rounded-l-lg",
                isSelectedEnd && "rounded-r-lg",
                isHovering && (isSameDay(day, isHoverStart!) || isSameDay(day, isHoverEnd!)) && "bg-blue-500/50 text-white",
                isInHoverRange && "bg-blue-50/50 dark:bg-blue-900/20",
                !isSelectedStart && !isSelectedEnd && !isInRange && isCurrentMonth && "hover:bg-gray-100 dark:hover:bg-gray-800"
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

// (C) Reusable Date Preset Buttons
type DatePreset = "today" | "this_week" | "this_month" | "custom";
function DatePresetButtons({ activePreset, onPresetSelect }: { activePreset: DatePreset; onPresetSelect: (preset: DatePreset, date: DateRange | undefined) => void; }) {
  const setDatePreset = (preset: DatePreset) => {
    const today = new Date();
    let newDate: DateRange | undefined;
    if (preset === "today") newDate = { from: today, to: today };
    else if (preset === "this_week") newDate = { from: startOfWeek(today), to: endOfDay(today) };
    else if (preset === "this_month") newDate = { from: startOfMonth(today), to: endOfDay(today) };
    onPresetSelect(preset, newDate);
  };
  const PresetButton = ({ preset, label }: { preset: DatePreset, label: string }) => (
    <button
      type="button" onClick={() => setDatePreset(preset)}
      className={cn("rounded-md px-3 py-1.5 text-sm font-medium transition-colors", activePreset === preset ? "bg-blue-600 text-white shadow-sm" : "bg-transparent text-gray-700 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700")}
    >
      {label}
    </button>
  );
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800 border dark:border-gray-700">
      <PresetButton preset="today" label="Today" />
      <PresetButton preset="this_week" label="This Week" />
      <PresetButton preset="this_month" label="This Month" />
    </div>
  );
}

// (D) Global Filters Component
function GlobalFilters({ date, onDateApply, currency, setCurrency }: { date: DateRange | undefined; onDateApply: (date: DateRange | undefined) => void; currency: string; setCurrency: (currency: string) => void; }) {
  const { currencies } = useSettings(); 
  const [activePreset, setActivePreset] = useState<DatePreset>("this_month");
  return (
    <Card className="mb-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-300">Date Range</label>
            <DatePresetButtons activePreset={activePreset} onPresetSelect={(preset, newDate) => { setActivePreset(preset); onDateApply(newDate); }} />
          </div>
          <div className="w-full md:w-[280px]">
            <NewDateRangePicker date={date} onApply={(newDate) => { onDateApply(newDate); setActivePreset("custom"); }} />
          </div>
        </div>
        <div className="w-full pt-4 md:w-auto md:pt-0">
          <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-300">Display Currency</label>
          <FormSelect value={currency} onChange={setCurrency} className="w-full md:w-[150px]">
            {currencies.map((c: string) => <option key={c} value={c}>{c}</option>)}
          </FormSelect>
        </div>
      </div>
    </Card>
  );
}

// -----------------------------------------------------------------------------
// (E) Main Products Page Component
// -----------------------------------------------------------------------------
export default function ProductsModulePage() {
  const router = useRouter(); // <-- NEW: Added router for bulk sell redirect
  const { user, loading: authLoading, storeId, subscription } = useAuth();
  const { primaryCurrency } = useSettings(); 
  const { mutate } = useSWRConfig();
  const [activeTab, setActiveTab] = useState("Products");

  const { currentBranchId } = useBranch();
  const isGlobal = currentBranchId === 'all';
  const [showGlobalBlocker, setShowGlobalBlocker] = useState(false);

  // The Magic Interceptor: Wraps button clicks!
  const runLocalAction = (action: () => void) => {
    if (isGlobal) setShowGlobalBlocker(true);
    else action();
  };

  const [productForm, setProductForm] = useState<{ open: boolean; product: any | null; }>({ open: false, product: null });const [reportModalOpen, setReportModalOpen] = useState(false);
  const [viewProduct, setViewProduct] = useState<any | null>(null);

  const [date, setDate] = React.useState<DateRange | undefined>({ from: startOfMonth(new Date()), to: endOfDay(new Date()), });
  const [displayCurrency, setDisplayCurrency] = useState(primaryCurrency || "USD"); 

  const [selectedProducts, setSelectedProducts] = useState(new Set<string>());

  const handleDeleteProduct = async (product: any) => {
    if (!confirm(`Are you sure you want to delete "${product.name}"?`)) return;
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch(`/api/products?type=product&id=${product.id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to delete product.");
      
      if (product.imageUrl) {
        try {
          const imageRef = ref(storage, product.imageUrl);
          await deleteObject(imageRef);
        } catch (storageError: any) {
          console.warn(`Failed to delete image: ${storageError.message}`);
        }
      }
      mutate((key: any) => typeof key === 'string' && key.startsWith('/api/products?tab=products'), undefined, { revalidate: true });
      mutate("/api/products?tab=stock");
    } catch (error: any) {
      console.error(`Error deleting product: ${error.message}`);
    }
  };

 // <-- NEW: Bulk Sell Action
 const handleBulkSell = () => {
    const ids = Array.from(selectedProducts).join(',');
    window.location.href = `/sales/new?addToCart=${ids}&qty=1`;
};

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedProducts.size} products? This cannot be undone.`)) return;
    const token = await auth.currentUser?.getIdToken();
    if (!token) return;
    
    for (const productId of selectedProducts) {
      try {
        await fetch(`/api/products?type=product&id=${productId}`, {
          method: "DELETE", headers: { Authorization: `Bearer ${token}` },
        });
      } catch (error) { console.error(error); }
    }
    
    mutate((key: any) => typeof key === 'string' && key.startsWith('/api/products?tab=products'), undefined, { revalidate: true });
    mutate("/api/products?tab=stock");
    setSelectedProducts(new Set());
  };

  if (authLoading) return <LoadingSpinner />;
  if (!user) return <div className="p-6 text-center text-gray-500 dark:text-gray-400">Please log in to view products.</div>;

 return (
    <div className="min-h-screen bg-gray-50 p-4 pt-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100 md:p-8 transition-colors duration-200">
      
      {/* --- GLOBAL BLOCKER MODAL --- */}
      {showGlobalBlocker && (
        <ModalBase title="Action Blocked" onClose={() => setShowGlobalBlocker(false)}>
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-full mb-4 border border-red-200 dark:border-red-800">
              <AlertTriangle className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Global View is Read-Only</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
              You cannot add, edit, or delete data while viewing <strong>All Branches</strong>. Please switch to a specific branch storefront from the sidebar to make changes.
            </p>
            <button onClick={() => setShowGlobalBlocker(false)} className="rounded-lg bg-gray-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 shadow-sm w-full">
              Understood
            </button>
          </div>
        </ModalBase>
      )}

      {productForm.open && <ProductFormModal productToEdit={productForm.product} onClose={() => setProductForm({ open: false, product: null })} storeId={storeId || ""} />}
      {viewProduct && <ProductViewModal product={viewProduct} onClose={() => setViewProduct(null)} displayCurrency={displayCurrency} />}
      {reportModalOpen && <ProductReportModal onClose={() => setReportModalOpen(false)} subscription={subscription} selectedProducts={selectedProducts} />}
      
      <header className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Products & Inventory</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage all products, stock, and reports.</p>
        </div>
        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row">
          <button onClick={() => setReportModalOpen(true)} className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors">
            <Download className="h-4 w-4" /> Download Report
          </button>
          <button onClick={() => runLocalAction(() => setProductForm({ open: true, product: null }))} className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors">
            <Plus className="h-4 w-4" /> Add New Product
          </button>
        </div>
      </header>
      
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
      
 <div className="mt-6">
        {activeTab === "Products" && <ProductListTab date={date} onDateApply={setDate} displayCurrency={displayCurrency} setDisplayCurrency={setDisplayCurrency} onEditProduct={(product: any) => runLocalAction(() => setProductForm({ open: true, product }))} onDeleteProduct={(product: any) => runLocalAction(() => handleDeleteProduct(product))} onViewProduct={setViewProduct} selectedProducts={selectedProducts} setSelectedProducts={setSelectedProducts} />}
        {activeTab === "Categories" && <CategoriesBrandsTab />}
        {activeTab === "Stock" && <StockDashboardTab date={date} onDateApply={setDate} displayCurrency={displayCurrency} setDisplayCurrency={setDisplayCurrency} />}
        {activeTab === "Adjustments" && <StockAdjustmentsTab />}
        {activeTab === "Reports" && <InventoryReportsTab />}
      </div>

      {selectedProducts.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white p-4 shadow-[0_-4px_15px_rgba(0,0,0,0.1)] border-t border-gray-200 dark:border-gray-700 dark:bg-gray-800 transition-colors">
          <div className="container mx-auto flex max-w-7xl items-center justify-between">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {selectedProducts.size} {selectedProducts.size === 1 ? "product" : "products"} selected
            </span>
          <div className="flex gap-3">
              <button onClick={() => setSelectedProducts(new Set())} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700 transition-colors">
                Cancel
              </button>
              
              {/* <-- NEW: Bulk Sell Button --> */}
   {/* <-- NEW: Bulk Sell Button --> */}
              <button onClick={() => runLocalAction(handleBulkSell)} className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 shadow-sm transition-colors">
                <ShoppingCart className="h-4 w-4" /> Sell Selected
              </button>

              <button onClick={() => runLocalAction(handleBulkDelete)} className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 shadow-sm transition-colors">
                <Trash className="h-4 w-4" /> Delete Selected
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// (F) Tab Navigation Component
const TABS = [
  { name: "Products", icon: Package },
  { name: "Categories", icon: Tag },
  { name: "Stock", icon: Warehouse },
  { name: "Adjustments", icon: GitCompare },
  { name: "Reports", icon: BookOpen },
];

const TabNav = ({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void; }) => (
  <div className="border-b border-gray-200 dark:border-gray-700 overflow-x-auto scrollbar-hide">
    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
      {TABS.map((tab) => (
        <button
          key={tab.name}
          onClick={() => onTabChange(tab.name)}
          className={cn(
            "group inline-flex items-center gap-2 border-b-2 px-1 py-4 text-sm font-medium whitespace-nowrap transition-colors",
            activeTab === tab.name
              ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
              : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-300"
          )}
        >
          <tab.icon className={cn("h-4 w-4", activeTab === tab.name ? "text-blue-600 dark:text-blue-400" : "text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-400")} />
          {tab.name}
        </button>
      ))}
    </nav>
  </div>
);

// -----------------------------------------------------------------------------
// TAB 1: Product List (Modern Card Grid UI)
// -----------------------------------------------------------------------------
const formatPriceMap = (prices: Record<string, number> | null | undefined, currency: string): string | React.ReactElement => {
  if (!prices || Object.keys(prices).length === 0) return <span className="text-gray-400 dark:text-gray-500">N/A</span>;
  const price = prices[currency];
  if (price == null) {
    const fallbackCurrency = Object.keys(prices)[0];
    if (fallbackCurrency) return <span className="text-gray-400 dark:text-gray-500 text-xs" title={`Missing ${currency}`}>{formatCurrency(prices[fallbackCurrency], fallbackCurrency)}</span>;
    return <span className="text-gray-400 dark:text-gray-500">N/A</span>;
  }
  return formatCurrency(price, currency);
};

function ProductListTab({ 
  date, onDateApply, displayCurrency, setDisplayCurrency,
  onEditProduct, onDeleteProduct, onViewProduct,
  selectedProducts, setSelectedProducts
}: any) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [stockModalProductId, setStockModalProductId] = useState<string | null>(null);
  const [fastSaleProductId, setFastSaleProductId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [categoryFilter, setCategoryFilter] = useState("");

  useEffect(() => {
    const urlCategory = searchParams.get("category");
    if (urlCategory) setCategoryFilter(urlCategory);
  }, [searchParams]);

  const { currentBranchId } = useBranch();
  const { data: kpiData, mutate: mutateKPIs } = useSWR(currentBranchId ? `/api/products?tab=stock&branchId=${currentBranchId}` : null, fetcher);
  const { data: categoriesData } = useSWR("/api/products?tab=categories", fetcher);
  const { mutate } = useSWRConfig();

  const { data, error, isLoading, size, setSize } = useSWRInfinite(
    (pageIndex, previousPageData) => {
      if (previousPageData && !previousPageData.lastDocId) return null;
      const params = new URLSearchParams({ tab: "products", limit: "12" }); 
      if (pageIndex > 0 && previousPageData.lastDocId) params.set("startAfter", previousPageData.lastDocId);
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (categoryFilter) params.set("category", categoryFilter);
      if (date?.from) params.set("startDate", format(date.from, "yyyy-MM-dd"));
      if (date?.to) params.set("endDate", format(date.to, "yyyy-MM-dd"));
      if (currentBranchId) params.set("branchId", currentBranchId);
      return `/api/products?${params.toString()}`;
    },
    fetcher
  );

  const products = data ? data.map(page => page.products).flat() : [];
  const isLoadingMore = isLoading || (size > 0 && data && typeof data[size - 1] === "undefined");
  const isEmpty = data?.[0]?.products.length === 0;
  const hasMore = !error && data && data[data.length - 1]?.lastDocId;
  const pageProductIds = useMemo(() => products.map((p: any) => p.id), [products]);
  const isAllOnPageSelected = pageProductIds.length > 0 && pageProductIds.every((id: string) => selectedProducts.has(id));

 useEffect(() => {
    setSize(1);
    setSelectedProducts(new Set());
  }, [debouncedSearch, categoryFilter, date, currentBranchId, setSize, setSelectedProducts]); // <-- FIX: Added currentBranchId
  useEffect(() => { mutateKPIs(); }, [displayCurrency, mutateKPIs]);

  const handleSelectAllOnPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedProducts((prev: Set<string>) => new Set([...prev, ...pageProductIds]));
    else setSelectedProducts((prev: Set<string>) => {
      const newSet = new Set(prev);
      pageProductIds.forEach((id: string) => newSet.delete(id));
      return newSet;
    });
  };

  const handleSelectProduct = (productId: string, isSelected: boolean) => {
    setSelectedProducts((prev: Set<string>) => {
      const newSet = new Set(prev);
      if (isSelected) newSet.add(productId);
      else newSet.delete(productId);
      return newSet;
    });
  };

  const handleFastSale = (productId: string) => {
    setFastSaleProductId(productId);
  };

  const handleCategoryClick = (cat: string) => {
    setCategoryFilter(cat);
    const params = new URLSearchParams(searchParams.toString());
    if (cat) params.set("category", cat);
    else params.delete("category");
    router.replace(`?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <GlobalFilters date={date} onDateApply={onDateApply} currency={displayCurrency} setCurrency={setDisplayCurrency} />
      
      {kpiData && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard bgClass="bg-gradient-to-br from-blue-500 to-indigo-600" title="Total Products" value={kpiData.kpis.totalProducts} icon={Package} />
          <KpiCard bgClass="bg-gradient-to-br from-orange-400 to-orange-600" title="Low Stock" value={kpiData.kpis.lowStock} icon={AlertTriangle} />
          <KpiCard bgClass="bg-gradient-to-br from-rose-500 to-red-600" title="Out of Stock" value={kpiData.kpis.outOfStock} icon={PackageX} />
          <KpiCard bgClass="bg-gradient-to-br from-emerald-400 to-emerald-600" title={`Stock Value (${displayCurrency})`} value={formatCurrency(kpiData.kpis.stockValueMap?.[displayCurrency], displayCurrency)} icon={Wallet} />
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-200 dark:bg-gray-800 dark:border-gray-700 transition-colors">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search products by name..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-900 dark:text-white" 
          />
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <select 
            value={categoryFilter} 
            onChange={(e) => handleCategoryClick(e.target.value)} 
            className="w-full md:w-auto rounded-lg border border-gray-300 py-2.5 px-4 bg-white dark:bg-gray-900 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer transition-colors"
          >
            <option value="">All Categories</option>
            {categoriesData?.categories?.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {fastSaleProductId && (
        <FastSaleModal 
          productId={fastSaleProductId} 
          onClose={() => setFastSaleProductId(null)} 
         onConfirm={(qty: number) => {
      window.location.href = `/sales/new?addToCart=${fastSaleProductId}&qty=${qty}`;
      setFastSaleProductId(null);
    }}
        />
      )}
      {stockModalProductId && <StockLevelsModal productId={stockModalProductId} onClose={() => setStockModalProductId(null)} />}

      {/* Grid Selection Header */}
      {products.length > 0 && (
        <div className="flex items-center justify-between px-2">
          <label className="flex items-center gap-2 text-sm font-medium cursor-pointer text-gray-700 dark:text-gray-300 select-none">
            <input 
              type="checkbox" 
              className="h-4.5 w-4.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 cursor-pointer" 
              checked={isAllOnPageSelected} 
              onChange={handleSelectAllOnPage} 
            />
            Select All on Page
          </label>
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{products.length} products loaded</span>
        </div>
      )}

      {/* MODERN CARD GRID */}
      {isLoading && products.length === 0 ? (
        <TableLoader />
      ) : error ? (
        <ErrorDisplay error={error} />
      ) : isEmpty ? (
        <Card><TableEmptyState message="No products found matching your criteria." /></Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {products.map((product: any) => {
            const isSelected = selectedProducts.has(product.id);
            const inStock = product.quantity > 0;

            return (
              <div 
                key={product.id} 
                className={cn(
                  "relative flex flex-col rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 group", 
                  isSelected ? "ring-2 ring-blue-500 border-transparent dark:border-transparent" : "hover:border-gray-300 dark:hover:border-gray-500"
                )}
              >
                {/* Absolute Floating Elements */}
                <div className="absolute top-2 left-2 z-10">
                  <input 
                    type="checkbox" 
                    className="h-4.5 w-4.5 rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 cursor-pointer" 
                    checked={isSelected} 
                    onChange={(e) => handleSelectProduct(product.id, e.target.checked)} 
                  />
                </div>
                
                {product.category && (
                  <div className="absolute top-2 right-2 z-10">
                    <span 
                      onClick={() => handleCategoryClick(product.category)} 
                      className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200 px-2 py-1 rounded-md shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      {product.category}
                    </span>
                  </div>
                )}

                {/* Image Area */}
                <div 
                  className="relative h-36 sm:h-44 w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center border-b border-gray-100 dark:border-gray-700 group-hover:opacity-90 transition-opacity cursor-pointer" 
                  onClick={() => onViewProduct(product)}
                >
                  {product.imageUrl ? (
                    <Image src={product.imageUrl} alt={product.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
                  ) : (
                    <Package className="h-10 w-10 text-gray-300 dark:text-gray-600 stroke-[1.5]" />
                  )}
                  
                  {/* <-- NEW: Add to Cart / Sell Button --> */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleFastSale(product.id); }}
                    className="absolute bottom-2 right-2 z-20 flex items-center gap-1.5 rounded-lg bg-red-900/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-black hover:scale-105 transition-all shadow-md dark:bg-gray-800/90 dark:hover:bg-gray-700"
                    title="Add to POS"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" /> Sell
                  </button>
                </div>

                {/* Info Area */}
                <div className="flex flex-col flex-1 p-3 sm:p-4">
                  <h3 
                    className="font-bold text-gray-900 dark:text-white line-clamp-1 mb-1 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors" 
                    title={product.name} 
                    onClick={() => onViewProduct(product)}
                  >
                    {product.name}
                  </h3>
                  
                  <div className="flex items-center gap-1.5 mb-3">
                    <div className={cn("h-2 w-2 rounded-full", inStock ? "bg-green-500" : "bg-red-500")} />
                    <span className={cn("text-xs font-bold uppercase tracking-wider", inStock ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400")}>
                      {product.quantity} in stock
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-auto pt-3 border-t border-gray-50 dark:border-gray-700/50">
                    <div>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Cost</p>
                      <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm truncate">{formatPriceMap(product.costPrices, displayCurrency)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-blue-600 dark:text-blue-400 uppercase font-bold tracking-wider">Sale</p>
                      <p className="font-black text-gray-900 dark:text-white text-sm truncate">{formatPriceMap(product.salePrices, displayCurrency)}</p>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="grid grid-cols-5 border-t border-gray-100 dark:border-gray-700 divide-x divide-gray-100 dark:divide-gray-700 bg-gray-50/50 dark:bg-gray-800/80">
                  <button onClick={() => handleFastSale(product.id)} className="py-2.5 flex items-center justify-center text-amber-600 hover:bg-amber-100 dark:text-amber-400 dark:hover:bg-amber-900/30 transition-colors" title="Fast POS Sale"><Zap className="h-4 w-4" fill="currentColor" /></button>
                  <button onClick={() => onViewProduct(product)} className="py-2.5 flex items-center justify-center text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors" title="View Details"><Eye className="h-4 w-4" /></button>
                  <button onClick={() => setStockModalProductId(product.id)} className="py-2.5 flex items-center justify-center text-blue-600 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-900/30 transition-colors" title="Stock Locations"><Warehouse className="h-4 w-4" /></button>
                  <button onClick={() => onEditProduct(product)} className="py-2.5 flex items-center justify-center text-green-600 hover:bg-green-100 dark:text-green-400 dark:hover:bg-green-900/30 transition-colors" title="Edit Product"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => onDeleteProduct(product)} className="py-2.5 flex items-center justify-center text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30 transition-colors" title="Delete"><Trash className="h-4 w-4" /></button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button 
            onClick={() => setSize(size + 1)} 
            disabled={isLoadingMore} 
            className="rounded-full bg-white border border-gray-200 px-8 py-3 text-sm font-bold text-blue-600 shadow-sm hover:bg-gray-50 disabled:opacity-50 dark:bg-gray-800 dark:border-gray-700 dark:text-blue-400 dark:hover:bg-gray-700 transition-all"
          >
            {isLoadingMore ? <span className="flex items-center gap-2"><Loader2 className="animate-spin h-4 w-4"/> Loading...</span> : "Load More Products"}
          </button>
        </div>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// TAB 2: Categories & Brands 
// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// TAB 2: Categories & Brands 
// -----------------------------------------------------------------------------
function CategoriesBrandsTab() {
  const { data, error, isLoading, mutate } = useSWR("/api/products?tab=categories", fetcher);
  
  const handleAdd = async (type: "category" | "brand", name: string) => {
    if (!name) return;
    const token = await auth.currentUser?.getIdToken();
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type, name }),
    });
    mutate("/api/products?tab=categories");
    mutate("/api/products?tab=stock"); 
  };

  const handleDelete = async (type: "category" | "brand", id: string) => {
    const res = await fetch(`/api/products?type=${type}&id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${await auth.currentUser?.getIdToken()}` },
    });
    
    // Make sure we throw the error so the modal can catch and display it
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || "Failed to delete");
    }
    mutate();
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay error={error} />;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-start w-full">
      <CategoryList title="Categories" type="category" items={data?.categories || []} onAdd={handleAdd} onDelete={handleDelete} />
      <CategoryList title="Brands" type="brand" items={data?.brands || []} onAdd={handleAdd} onDelete={handleDelete} />
    </div>
  );
}

function CategoryList({ title, type, items, onAdd, onDelete }: any) {
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState(""); // <-- NEW: Tracks delete errors
  const [itemToDelete, setItemToDelete] = useState<{id: string, name: string} | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Field is empty");
      return;
    }
    setError("");
    setIsLoading(true);
    await onAdd(type, name.trim());
    setName("");
    setIsLoading(false);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    setDeleteError(""); // Clear previous errors
    try {
      await onDelete(type, itemToDelete.id);
      setItemToDelete(null); // Only close if successful
    } catch (err: any) {
      setDeleteError(err.message); // Catch the error and show it in the UI
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card>
      <h3 className="text-lg font-bold dark:text-white mb-4">{title}</h3>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 mb-4">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={name} 
            onChange={(e) => { setName(e.target.value); setError(""); }} 
            placeholder={`New ${type}...`} 
            className={cn(
              "flex-1 rounded-lg border p-2.5 transition-colors focus:ring-2 focus:outline-none dark:bg-gray-700 dark:text-white",
              error ? "border-red-500 focus:ring-red-500 text-red-600 placeholder-red-300 dark:border-red-500 dark:text-red-400" : "border-gray-300 dark:border-gray-600 focus:ring-blue-500"
            )} 
            disabled={isLoading} 
          />
          <button type="submit" className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-white font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors" disabled={isLoading}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add
          </button>
        </div>
        {error && <p className="text-xs font-medium text-red-500 pl-1">{error}</p>}
      </form>
      
      <div className="max-h-[400px] space-y-2 overflow-y-auto pr-2 scrollbar-hide">
        {items.map((item: any) => (
          <div key={item.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800 transition-colors">
            <span className="font-semibold text-gray-700 dark:text-gray-200">{item.name}</span>
            <button onClick={() => { setItemToDelete({ id: item.id, name: item.name }); setDeleteError(""); }} className="rounded-md p-1.5 text-red-500 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30 transition-colors">
              <Trash className="h-4 w-4" />
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No {type}s added yet.</p>}
      </div>

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800 border dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-100 p-2 rounded-full dark:bg-red-900/30 text-red-600 dark:text-red-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white capitalize">Delete {type}?</h3>
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-gray-900 dark:text-white">"{itemToDelete.name}"</span>? This action cannot be undone.
            </p>

            {/* --- NEW: In-UI Error Alert --- */}
            {deleteError && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-600 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
                {deleteError}
              </div>
            )}

            <div className="flex justify-end gap-3 mt-2">
              <button onClick={() => setItemToDelete(null)} disabled={isDeleting} className="px-4 py-2 rounded-lg font-medium border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors disabled:opacity-50">Cancel</button>
              <button onClick={confirmDelete} disabled={isDeleting} className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50">
                {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
// -----------------------------------------------------------------------------
// TAB 3: Stock Dashboard
// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// TAB 3: Stock Dashboard (With ProLocations)
// -----------------------------------------------------------------------------
function StockDashboardTab({ date, onDateApply, displayCurrency, setDisplayCurrency }: any) {
  const { currentBranchId } = useBranch();
  const { data, error, isLoading, mutate } = useSWR(currentBranchId ? `/api/products?tab=stock&branchId=${currentBranchId}` : null, fetcher);
  
  // Add State
  const [warehouseName, setWarehouseName] = useState("");
  const [warehousePhone, setWarehousePhone] = useState("");
  const [warehouseAddress, setWarehouseAddress] = useState("");
  const [formError, setFormError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // V2 RBAC Identity
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Edit State
  const [editingLocation, setEditingLocation] = useState<any | null>(null);
  
  const handleAddWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!warehouseName.trim() || !warehousePhone.trim()) {
      setFormError(true);
      return;
    }
    setFormError(false);
    setIsSubmitting(true);
    
    try {
      const token = await auth.currentUser?.getIdToken();
      await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "prolocation", name: warehouseName.trim(), phone: warehousePhone.trim(), address: warehouseAddress.trim() }),
      });
      setWarehouseName(""); setWarehousePhone(""); setWarehouseAddress(""); 
      mutate();
    } catch(err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLocation.name.trim() || !editingLocation.phone?.trim()) {
      alert("Name and Phone are required.");
      return;
    }
    
    try {
      const token = await auth.currentUser?.getIdToken();
      await fetch(`/api/products?id=${editingLocation.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "prolocation", name: editingLocation.name.trim(), phone: editingLocation.phone.trim(), address: editingLocation.address?.trim() || "" })
      });
      setEditingLocation(null);
      mutate();
    } catch(err) {
      console.error(err);
    }
  };
  
  const handleDeleteWarehouse = async (warehouseId: string, warehouseName: string) => {
    if (!confirm(`Delete Product Location "${warehouseName}"? This cannot be undone.`)) return;
    const token = await auth.currentUser?.getIdToken();
    await fetch(`/api/products?type=prolocation&id=${warehouseId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    mutate();
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay error={error} />;
  
  return (
    <div className="space-y-6">
      <GlobalFilters date={date} onDateApply={onDateApply} currency={displayCurrency} setCurrency={setDisplayCurrency} />
      
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard bgClass="bg-gradient-to-br from-blue-500 to-indigo-600" title="Total Products" value={data.kpis.totalProducts} icon={Package} />
        <KpiCard bgClass="bg-gradient-to-br from-emerald-400 to-emerald-600" title={`Total Stock Value`} value={formatCurrency(data.kpis.stockValueMap?.[displayCurrency], displayCurrency)} icon={Wallet} />
        <KpiCard bgClass="bg-gradient-to-br from-orange-400 to-orange-600" title="Low Stock" value={data.kpis.lowStock} icon={AlertTriangle} />
        <KpiCard bgClass="bg-gradient-to-br from-rose-500 to-red-600" title="Out of Stock" value={data.kpis.outOfStock} icon={PackageX} />
      </div>
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
       <Card>
<<<<<<< HEAD
          <h3 className="text-lg font-bold dark:text-white mb-4">Product Locations</h3>
=======
          <h3 className="text-lg font-bold dark:text-white mb-4">Product Locations (Prolocations)</h3>
>>>>>>> origin/main
          <div className="space-y-3">
            {data.prolocations?.map((wh: any) => (
              <div key={wh.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800 transition-colors">
                <div>
                  <p className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-500"/> {wh.name}
                  </p>
                  {wh.phone && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 flex items-center gap-1.5"><Phone className="h-3 w-3" /> {wh.phone}</p>}
                  {wh.address && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{wh.address}</p>}
                </div>
                {/* Hide destructive actions from Managers */}
                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button onClick={() => setEditingLocation(wh)} className="rounded-lg p-2 text-blue-500 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-900/30 transition-colors" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDeleteWarehouse(wh.id, wh.name)} className="rounded-lg p-2 text-red-500 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30 transition-colors" title="Delete">
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
            {!data.prolocations?.length && <TableEmptyState message="No product locations added." />}
          </div>
        </Card>
        
        <Card>
          <h3 className="text-lg font-bold dark:text-white mb-4">Add New Location</h3>
          {!isAdmin && (
            <p className="mb-4 text-sm italic text-red-500 dark:text-red-400 font-medium">
              *Only administrators can create locations.*
            </p>
          )}
          <form onSubmit={handleAddWarehouse} className="space-y-4">
            <FormInput 
              label="Location Name" 
              value={warehouseName} 
              onChange={(val: string) => { setWarehouseName(val); setFormError(false); }} 
              placeholder="e.g., Main Store, Downtown Warehouse" 
              error={formError && !warehouseName.trim() ? "Field is empty (Required)" : undefined}
              disabled={!isAdmin}
            />
            <FormInput 
              label="Phone Number" 
              value={warehousePhone} 
              onChange={(val: string) => { setWarehousePhone(val); setFormError(false); }} 
              placeholder="e.g., 063..." 
              error={formError && !warehousePhone.trim() ? "Field is empty (Required)" : undefined}
              disabled={!isAdmin}
            />
            <FormInput 
              label="Address (Optional)" 
              value={warehouseAddress} 
              onChange={setWarehouseAddress} 
              placeholder="e.g., 123 Main St" 
              disabled={!isAdmin}
            />
            <button type="submit" disabled={isSubmitting || !isAdmin} className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 p-2.5 text-white font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors mt-2">
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />} Add Location
            </button>
          </form>
        </Card>
      </div>

      {/* --- EDIT MODAL --- */}
      {editingLocation && (
        <ModalBase title="Edit Location" onClose={() => setEditingLocation(null)}>
            <form onSubmit={handleEditWarehouse} className="space-y-4 mt-4 text-left">
                <FormInput 
                  label="Location Name" 
                  value={editingLocation.name} 
                  onChange={(val: string) => setEditingLocation({...editingLocation, name: val})} 
                />
                <FormInput 
                  label="Phone Number" 
                  value={editingLocation.phone || ""} 
                  onChange={(val: string) => setEditingLocation({...editingLocation, phone: val})} 
                />
                <FormInput 
                  label="Address (Optional)" 
                  value={editingLocation.address || ""} 
                  onChange={(val: string) => setEditingLocation({...editingLocation, address: val})} 
                />
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-6">
                    <button type="button" onClick={() => setEditingLocation(null)} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">Cancel</button>
                    <button type="submit" className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors flex items-center gap-2">
                       <Save className="h-4 w-4" /> Save Changes
                    </button>
                </div>
            </form>
        </ModalBase>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// TAB 4: Stock Adjustments
// -----------------------------------------------------------------------------
function StockAdjustmentsTab() {
  const { currentBranchId } = useBranch(); 
  const { data, error, isLoading } = useSWR(currentBranchId ? `/api/products?tab=adjustments&branchId=${currentBranchId}` : null, fetcher);
  const [adjustmentModalOpen, setAdjustmentModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const { data: productsData } = useSWR(currentBranchId ? `/api/products?tab=products&noLimit=true&branchId=${currentBranchId}` : null, fetcher);
  const { data: stockData } = useSWR(currentBranchId ? `/api/products?tab=stock&branchId=${currentBranchId}` : null, fetcher);

  return (
    <Card>
      {adjustmentModalOpen && <AdjustmentModal products={productsData?.products || []} warehouses={stockData?.prolocations || []} onClose={() => setAdjustmentModalOpen(false)} />}
      {transferModalOpen && <TransferModal products={productsData?.products || []} warehouses={stockData?.prolocations || []} onClose={() => setTransferModalOpen(false)} />}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 border-b border-gray-100 pb-4 dark:border-gray-700">
        <h3 className="text-lg font-bold dark:text-white">Stock Movement History</h3>
        <div className="flex gap-2 w-full sm:w-auto">
          <button onClick={() => window.location.href = '/transfers'} className="flex-1 sm:flex-none justify-center rounded-lg border border-blue-600 px-4 py-2.5 text-sm font-bold text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-900/30 transition-colors">
            Transfer
          </button>
          <button onClick={() => setAdjustmentModalOpen(true)} className="flex-1 sm:flex-none justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors">
            New Adjustment
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {isLoading && <TableLoader />}
        {error && <ErrorDisplay error={error} />}
        {data?.map((adj: any) => {
          const isAddition = adj.change > 0;
          return (
            <div key={adj.id} className="flex items-center gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800 transition-colors">
              <div className={cn("flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full", isAddition ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400")}>
                {isAddition ? <PackageCheck className="h-5 w-5" /> : <PackageX className="h-5 w-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 dark:text-white truncate">{adj.reason}</p>
                <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3"/> {adj.warehouseName}</span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1"><User className="h-3 w-3"/> {adj.userName}</span>
                  <span>&bull;</span>
                  <span>{dayjs(adj.timestamp).format("MMM D, YYYY h:mm A")}</span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className={cn("text-lg font-black", isAddition ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400")}>
                  {isAddition ? "+" : ""}{adj.change}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total: {adj.newQuantity}</p>
              </div>
            </div>
          );
        })}
        {!isLoading && data?.length === 0 && <TableEmptyState message="No adjustments recorded." />}
      </div>
    </Card>
  );
}

// -----------------------------------------------------------------------------
// TAB 5: Inventory Reports
// -----------------------------------------------------------------------------
function InventoryReportsTab() {
  const { currencies, primaryCurrency } = useSettings(); 
  const { currentBranchId } = useBranch(); // <-- FIX: Get branch
  const [reportType, setReportType] = useState("low_stock");
  const [reportCurrency, setReportCurrency] = useState(primaryCurrency || "USD"); 
  const { data, error, isLoading } = useSWR(currentBranchId ? `/api/products?tab=reports&report=${reportType}&currency=${reportCurrency}&branchId=${currentBranchId}` : null, fetcher);
  return (
    <Card>
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-100 pb-4 dark:border-gray-700">
        <div>
          <h3 className="text-lg font-bold dark:text-white">Quick Inventory Reports</h3>
          <p className="text-sm text-gray-500 mt-1">Select a report type to view live data.</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-3">
           <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="rounded-lg border border-gray-300 py-2.5 px-3 text-sm font-medium dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors cursor-pointer">
             <option value="low_stock">Low Stock Report</option>
             <option value="fast_moving">Fast-Moving Products</option>
             <option value="slow_moving">Slow-Moving Products</option>
           </select>
           <select value={reportCurrency} onChange={(e) => setReportCurrency(e.target.value)} className="rounded-lg border border-gray-300 py-2.5 px-3 text-sm font-medium dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors cursor-pointer">
             {currencies.map((c: string) => <option key={c} value={c}>{c}</option>)}
           </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-50 dark:bg-gray-800 rounded-l-lg">Product</th>
              <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-50 dark:bg-gray-800">Total Stock</th>
              <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-50 dark:bg-gray-800">Sales Count</th>
              <th className="py-3 px-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-50 dark:bg-gray-800 rounded-r-lg">Value ({reportCurrency})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {isLoading && <tr><td colSpan={4}><TableLoader /></td></tr>}
            {error && <tr><td colSpan={4}><ErrorDisplay error={error} /></td></tr>}
            {data?.map((product: any) => (
              <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="py-4 px-4 font-semibold text-gray-900 dark:text-white">{product.name}</td>
                <td className="py-4 px-4 text-gray-700 dark:text-gray-300">
                  <span className={cn("px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider", product.quantity > 10 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400")}>
                    {product.quantity}
                  </span>
                </td>
                <td className="py-4 px-4 text-gray-700 dark:text-gray-300 font-medium">{product.salesCount || 0}</td>
                <td className="py-4 px-4 text-right font-mono font-bold text-gray-700 dark:text-gray-300">{formatCurrency(product.costPrice, reportCurrency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && data?.length === 0 && <TableEmptyState message={`No data found for ${reportType.replace('_', ' ')}.`} />}
      </div>
    </Card>
  );
}

// -----------------------------------------------------------------------------
// Modals (Report, View, Adjust, Transfer, FastSale)
// -----------------------------------------------------------------------------

function FastSaleModal({ productId, onClose, onConfirm }: { productId: string, onClose: () => void, onConfirm: (qty: number) => void }) {
  const [qty, setQty] = useState<number | "">(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(qty) > 0) {
      onConfirm(Number(qty));
    }
  };

  return (
    <ModalBase title="Fast Sale (POS)" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          How many units would you like to add to the new sale?
        </p>
        <FormInput 
          label="Quantity" 
          type="number" 
          value={qty} 
          onChange={(val) => setQty(val === "" ? "" : Number(val))} 
          min="1" 
          autoFocus
        />
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-6">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">Cancel</button>
          <button type="submit" disabled={!qty || Number(qty) <= 0} className="rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-50 transition-colors flex items-center gap-2 shadow-sm">
            <Zap className="h-4 w-4 fill-current" /> Continue to POS
          </button>
        </div>
      </form>
    </ModalBase>
  );
}

function ProductReportModal({ onClose, subscription, selectedProducts }: any) {
  const { currencies, primaryCurrency } = useSettings(); 
  const { data: categoriesData } = useSWR("/api/products?tab=categories", fetcher);
  const [category, setCategory] = useState("");
  const [reportCurrency, setReportCurrency] = useState(primaryCurrency || "USD"); 
  const [date, setDate] = React.useState<DateRange | undefined>();
  const [activePreset, setActivePreset] = useState<DatePreset>("custom");
  const [reportScope, setReportScope] = useState<'all' | 'selected'>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pdfData, setPdfData] = useState<any | null>(null);
  const [PdfDocument, setPdfDocument] = useState<React.ElementType | null>(null);

  const handlePrepareDownload = async () => {
    setIsLoading(true); setErrorMessage(null); setPdfData(null); setPdfDocument(null);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("Not authenticated.");
      const params = new URLSearchParams({ currency: reportCurrency, tab: "products", noLimit: "true" });
      if (reportScope === 'selected' && selectedProducts.size > 0) params.set('productIds', Array.from(selectedProducts).join(','));
      else {
        if (category) params.set("category", category);
        if (date?.from) params.set("startDate", format(date.from, "yyyy-MM-dd"));
        if (date?.to) params.set("endDate", format(date.to, "yyyy-MM-dd"));
      }
      const apiData = await fetcher(`/api/products?${params.toString()}`);
      if (!apiData.products || apiData.products.length === 0) throw new Error("No products found.");
      
      const formattedProducts = apiData.products.map((p: any) => ({
        id: p.id, Name: p.name, Category: p.category || "N/A", Quantity: p.quantity,
        Price: formatCurrency(p.salePrices?.[reportCurrency], reportCurrency)
      }));
      const reportData = { products: formattedProducts, kpis: { totalProducts: formattedProducts.length, outOfStock: formattedProducts.filter((p: any) => p.Quantity <= 0).length } };
      const storeInfo = { name: subscription?.storeName || "My Store", address: subscription?.storeAddress || "", phone: subscription?.storePhone || "", logoUrl: subscription?.logoUrl, planId: subscription?.planId };
      const TemplateComponent = getTemplateComponent('product_report' as ReportType, subscription);
      
      setPdfData({ data: reportData, store: storeInfo });
      setPdfDocument(() => TemplateComponent); 
    } catch (err: any) { setErrorMessage(err.message); } finally { setIsLoading(false); }
  };

  const handleDownloadExcel = async () => {
    setIsLoading(true); setErrorMessage(null);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("Not authenticated.");
      const params = new URLSearchParams({ format: 'excel', currency: reportCurrency });
      if (reportScope === 'selected' && selectedProducts.size > 0) params.set('productIds', Array.from(selectedProducts).join(','));
      else {
        if (category) params.set("category", category);
        if (date?.from) params.set("startDate", format(date.from, "yyyy-MM-dd"));
        if (date?.to) params.set("endDate", format(date.to, "yyyy-MM-dd"));
      }
      const res = await fetch(`/api/products/export?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to generate excel.");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `products_report_${reportCurrency}_${dayjs().format("YYYYMMDD")}.xlsx`;
      document.body.appendChild(a); a.click(); window.URL.revokeObjectURL(url); a.remove(); onClose();
    } catch (err: any) { setErrorMessage(err.message); } finally { setIsLoading(false); }
  };

  return (
    <ModalBase title="Download Product Report" onClose={onClose}>
      <div className="mt-4 space-y-5">
        {selectedProducts.size > 0 && (
          <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-900/20">
            <label className="block text-sm font-bold text-blue-900 dark:text-blue-300">Report Scope</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="flex items-center gap-2 cursor-pointer text-gray-900 dark:text-white">
                <input type="radio" name="reportScope" value="all" checked={reportScope === 'all'} onChange={() => setReportScope('all')} className="h-4 w-4 text-blue-600 focus:ring-blue-500 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600" />
                <span className="text-sm font-medium">All products (using filters)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-gray-900 dark:text-white">
                <input type="radio" name="reportScope" value="selected" checked={reportScope === 'selected'} onChange={() => setReportScope('selected')} className="h-4 w-4 text-blue-600 focus:ring-blue-500 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600" />
                <span className="text-sm font-medium">Only {selectedProducts.size} selected</span>
              </label>
            </div>
          </div>
        )}
        
        <fieldset disabled={reportScope === 'selected' || !!pdfData} className="disabled:opacity-50 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormSelect label="Category" value={category} onChange={setCategory}>
              <option value="">All Categories</option>
              {categoriesData?.categories?.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </FormSelect>
            <FormSelect label="Currency" value={reportCurrency} onChange={setReportCurrency}>
              {currencies.map((c: string) => <option key={c} value={c}>{c}</option>)}
            </FormSelect>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Date Range (Optional)</label>
            <DatePresetButtons activePreset={activePreset} onPresetSelect={(preset, newDate) => { setActivePreset(preset); setDate(newDate); }} />
            <NewDateRangePicker date={date} onApply={(newDate) => { setDate(newDate); setActivePreset("custom"); }} className="mt-2" />
          </div>
        </fieldset>
        
        <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
          {errorMessage && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-600 dark:bg-red-900/30 dark:text-red-400 text-center">{errorMessage}</div>}
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={handleDownloadExcel} disabled={isLoading} className="w-full flex justify-center items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-sm">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download Excel
            </button>
            <button onClick={handlePrepareDownload} disabled={isLoading || !!pdfData} className="w-full flex justify-center items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} {pdfData ? "PDF Data Ready" : "Prepare PDF"}
            </button>
            {pdfData && PdfDocument && (
              <PDFDownloadLink document={React.createElement(PdfDocument, { data: pdfData.data, store: pdfData.store })} fileName="product_report.pdf" className="w-full flex justify-center items-center gap-2 rounded-lg bg-rose-600 px-4 py-3 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50 transition-colors shadow-sm">
                {({ loading }) => loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Download className="h-4 w-4" /> Save PDF</>}
              </PDFDownloadLink>
            )}
          </div>
        </div>
      </div>
    </ModalBase>
  );
}

function ProductViewModal({ product, onClose, displayCurrency }: any) {
  const { data: stockLevels } = useSWR(`/api/products?tab=stock&productId=${product.id}`, fetcher);
  const { data: hubData, isLoading: hubLoading } = useSWR(`/api/products/${product.id}`, fetcher);
  const allPrices = useMemo(() => Array.from(new Set([...Object.keys(product.salePrices || {}), ...Object.keys(product.costPrices || {})])), [product]);

  return (
    <ModalBase title="Product Overview" onClose={onClose}>
      <div className="mt-2 max-h-[80vh] overflow-y-auto pr-2 scrollbar-hide space-y-8 pb-8">
        
        {/* Hero Section */}
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="relative h-48 w-full sm:w-48 flex-shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            {product.imageUrl ? <Image src={product.imageUrl} alt={product.name} fill className="object-cover" /> : <div className="flex h-full w-full flex-col items-center justify-center text-gray-300 dark:text-gray-600"><Package className="h-12 w-12 stroke-[1.5]" /></div>}
          </div>
          <div className="flex flex-1 flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-300 uppercase tracking-wider"><Tag className="h-3.5 w-3.5" /> {product.category || 'Uncategorized'}</span>
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider", product.quantity > 0 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400")}><Box className="h-3.5 w-3.5" /> {product.quantity > 0 ? 'In Stock' : 'Out of Stock'}</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-2">{product.name}</h2>
            <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{product.description || "No description provided."}</p>
            {product.options?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {product.options.map((opt: any, idx: number) => <span key={idx} className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 border border-blue-100 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300">{opt.name}: {Array.isArray(opt.values) ? opt.values.join(", ") : opt.values}</span>)}
              </div>
            )}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-4 rounded-2xl bg-gray-50 p-6 border border-gray-100 dark:bg-gray-800/50 dark:border-gray-700">
          <div className="flex flex-col items-center text-center border-r border-gray-200 dark:border-gray-700">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total Inventory</span>
            <span className="mt-2 text-3xl font-black text-gray-900 dark:text-white">{product.quantity}</span>
          </div>
          <div className="flex flex-col items-center text-center border-r border-gray-200 dark:border-gray-700">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Base Price ({displayCurrency})</span>
            <span className="mt-2 text-3xl font-black text-blue-600 dark:text-blue-400">{formatCurrency(product.salePrices?.[displayCurrency] || 0, displayCurrency)}</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Warehouses</span>
            <span className="mt-2 text-3xl font-black text-gray-900 dark:text-white">{stockLevels?.length || 0}</span>
          </div>
        </div>

        {/* Pricing & Stock Tables */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2"><DollarSign className="h-4 w-4"/> Pricing</h3>
            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr><th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Currency</th><th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Cost</th><th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Sale</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-900">
                  {allPrices.map(curr => (
                    <tr key={curr}>
                      <td className="px-4 py-3 text-sm font-bold text-gray-900 dark:text-white">{curr}</td>
                      <td className="px-4 py-3 text-right text-sm text-gray-500 dark:text-gray-400 font-mono">{formatCurrency(product.costPrices?.[curr], curr)}</td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white font-mono">{formatCurrency(product.salePrices?.[curr], curr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2"><Warehouse className="h-4 w-4"/> Distribution</h3>
            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr><th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Location</th><th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Qty</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-900">
                  {stockLevels?.map((stock: any) => (
                    <tr key={stock.id}><td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{stock.warehouseName}</td><td className="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white">{stock.quantity}</td></tr>
                  ))}
                  {!stockLevels?.length && <tr><td colSpan={2} className="p-4 text-center text-sm text-gray-400">No stock data</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* History Area */}
        <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
          {hubLoading ? <TableLoader /> : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                <h4 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-3">Latest Sales</h4>
                <div className="space-y-3">
                  {hubData?.salesHistory?.slice(0,5).map((sale: any) => (
                    <div key={sale.id} className="flex justify-between items-center text-sm">
                      <span className="font-mono text-blue-600 dark:text-blue-400">#{sale.invoiceId?.slice(-6)}</span>
                      <span className="font-bold text-gray-900 dark:text-white">{sale.quantity} units</span>
                      <span className="text-gray-500 dark:text-gray-400">{dayjs(sale.createdAt).format("DD MMM")}</span>
                    </div>
                  ))}
                  {!hubData?.salesHistory?.length && <p className="text-sm text-gray-400 italic">No recent sales.</p>}
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                <h4 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-3">Stock Movement</h4>
                <div className="space-y-3">
                  {hubData?.adjustmentHistory?.slice(0,5).map((adj: any) => (
                    <div key={adj.id} className="flex justify-between items-center text-sm">
                      <span className="font-medium capitalize text-gray-900 dark:text-white truncate max-w-[100px]">{adj.reason}</span>
                      <span className={cn("font-bold", adj.quantityChange > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400")}>{adj.quantityChange > 0 ? '+' : ''}{adj.quantityChange}</span>
                      <span className="text-gray-500 dark:text-gray-400">{dayjs(adj.createdAt).format("DD MMM")}</span>
                    </div>
                  ))}
                  {!hubData?.adjustmentHistory?.length && <p className="text-sm text-gray-400 italic">No stock adjustments.</p>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ModalBase>
  );
}

function StockLevelsModal({ productId, onClose }: { productId: string, onClose: () => void }) {
  const { data, isLoading } = useSWR(`/api/products?tab=stock&productId=${productId}`, fetcher);
  return (
    <ModalBase title="Warehouse Stock Levels" onClose={onClose}>
      <div className="mt-4 space-y-3">
        {isLoading && <TableLoader />}
        {data?.map((stock: any) => (
          <div key={stock.id} className="flex justify-between items-center rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"><MapPin className="h-5 w-5"/></div>
              <span className="font-bold text-gray-900 dark:text-white">{stock.warehouseName}</span>
            </div>
            <span className="text-xl font-black text-gray-900 dark:text-white">{stock.quantity} <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">units</span></span>
          </div>
        ))}
        {!isLoading && data?.length === 0 && <TableEmptyState message="No stock levels recorded for this product." />}
      </div>
    </ModalBase>
  );
}

function AdjustmentModal({ products, warehouses, onClose }: any) {
<<<<<<< HEAD
  const { user } = useAuth();
  const { currentBranchId } = useBranch();
  const isAdminOrManager = user?.role === "admin" || user?.role === "manager";

  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedWarehouse, setSelectedWarehouse] = useState(isAdminOrManager ? "" : (currentBranchId === "all" ? "" : currentBranchId || ""));
=======
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedWarehouse, setSelectedWarehouse] = useState("");
>>>>>>> origin/main
  const [adjustmentType, setAdjustmentType] = useState<"add" | "deduct">("add");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { mutate } = useSWRConfig();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !selectedWarehouse || !quantity || !reason) return alert("Please fill all fields");
    setIsSubmitting(true);
    try {
      const warehouse = warehouses.find((w: any) => w.id === selectedWarehouse);
      const token = await auth.currentUser?.getIdToken();
      await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "adjustment", productId: selectedProduct, warehouseId: warehouse.id, warehouseName: warehouse.name, change: adjustmentType === 'add' ? Number(quantity) : -Number(quantity), reason }),
      });
      mutate("/api/products?tab=adjustments"); mutate("/api/products?tab=stock"); mutate(`/api/products?tab=stock&productId=${selectedProduct}`);
      onClose();
    } catch (e: any) { alert(e.message); } finally { setIsSubmitting(false); }
  };
  return (
    <ModalBase title="New Stock Adjustment" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <FormSelect label="Product" value={selectedProduct} onChange={setSelectedProduct}><option value="">-- Select Product --</option>{products.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</FormSelect>
<<<<<<< HEAD
        <FormSelect 
          label="Warehouse" 
          value={selectedWarehouse} 
          onChange={setSelectedWarehouse}
          disabled={!isAdminOrManager}
          className={!isAdminOrManager ? "bg-gray-100 cursor-not-allowed dark:bg-gray-800 opacity-80" : ""}
        >
          <option value="">-- Select Warehouse --</option>
          {warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </FormSelect>
=======
        <FormSelect label="Warehouse" value={selectedWarehouse} onChange={setSelectedWarehouse}><option value="">-- Select Warehouse --</option>{warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.name}</option>)}</FormSelect>
>>>>>>> origin/main
        <div className="flex gap-4 p-3 bg-gray-50 rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
          <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-900 dark:text-white"><input type="radio" checked={adjustmentType === 'add'} onChange={() => setAdjustmentType('add')} className="h-4.5 w-4.5 text-blue-600 focus:ring-blue-500 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600" /> Add (+)</label>
          <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-900 dark:text-white"><input type="radio" checked={adjustmentType === 'deduct'} onChange={() => setAdjustmentType('deduct')} className="h-4.5 w-4.5 text-blue-600 focus:ring-blue-500 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600" /> Deduct (-)</label>
        </div>
        <FormInput label="Quantity" type="number" value={quantity} onChange={setQuantity} min="1" placeholder="e.g. 10" />
        <FormInput label="Reason" value={reason} onChange={setReason} placeholder="e.g. Damaged, Found, Initial Stock" />
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-6">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2">
            {isSubmitting ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="h-4 w-4" />} Save
          </button>
        </div>
      </form>
    </ModalBase>
  );
}

function TransferModal({ products, warehouses, onClose }: any) {
<<<<<<< HEAD
  const { user } = useAuth();
  const { currentBranchId } = useBranch();
  const isAdminOrManager = user?.role === "admin" || user?.role === "manager";

  const [selectedProduct, setSelectedProduct] = useState("");
  const [fromWarehouse, setFromWarehouse] = useState(isAdminOrManager ? "" : (currentBranchId === "all" ? "" : currentBranchId || ""));
=======
  const [selectedProduct, setSelectedProduct] = useState("");
  const [fromWarehouse, setFromWarehouse] = useState("");
>>>>>>> origin/main
  const [toWarehouse, setToWarehouse] = useState("");
  const [quantity, setQuantity] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { mutate } = useSWRConfig();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !fromWarehouse || !toWarehouse || !quantity) return alert("Fill all fields");
    if (fromWarehouse === toWarehouse) return alert("Cannot transfer to same warehouse");
    setIsSubmitting(true);
    try {
      const fWH = warehouses.find((w: any) => w.id === fromWarehouse);
      const tWH = warehouses.find((w: any) => w.id === toWarehouse);
      const token = await auth.currentUser?.getIdToken();
      await fetch("/api/products", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "transfer", productId: selectedProduct, fromWarehouse: { id: fWH.id, name: fWH.name }, toWarehouse: { id: tWH.id, name: tWH.name }, quantity: Number(quantity) })
      });
      mutate("/api/products?tab=adjustments"); mutate("/api/products?tab=stock");
      onClose();
    } catch(e: any) { alert(e.message); } finally { setIsSubmitting(false); }
  };
  return (
    <ModalBase title="Warehouse Transfer" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <FormSelect label="Product" value={selectedProduct} onChange={setSelectedProduct}><option value="">-- Select Product --</option>{products.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</FormSelect>
        <div className="grid grid-cols-2 gap-4">
<<<<<<< HEAD
          <FormSelect 
            label="From Location" 
            value={fromWarehouse} 
            onChange={setFromWarehouse}
            disabled={!isAdminOrManager}
            className={!isAdminOrManager ? "bg-gray-100 cursor-not-allowed dark:bg-gray-800 opacity-80" : ""}
          >
            <option value="">-- Source --</option>
            {warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </FormSelect>
=======
          <FormSelect label="From Location" value={fromWarehouse} onChange={setFromWarehouse}><option value="">-- Source --</option>{warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.name}</option>)}</FormSelect>
>>>>>>> origin/main
          <FormSelect label="To Location" value={toWarehouse} onChange={setToWarehouse}><option value="">-- Destination --</option>{warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.name}</option>)}</FormSelect>
        </div>
        <FormInput label="Transfer Quantity" type="number" value={quantity} onChange={setQuantity} min="1" />
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-6">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2">
            {isSubmitting ? <Loader2 className="animate-spin h-4 w-4" /> : <ArrowRightLeft className="h-4 w-4" />} Transfer
          </button>
        </div>
      </form>
    </ModalBase>
  );
}