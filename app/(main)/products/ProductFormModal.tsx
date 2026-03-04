"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useSWRConfig } from "swr";
import useSWR from "swr";
import { auth, storage } from "@/lib/firebaseConfig";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { 
  Plus, Trash2, Loader2, Camera, X, Layers, 
  DollarSign, Warehouse, Package, AlertCircle, 
  ChevronDown, UploadCloud, Edit3,
  // Icons for Marketplace
  Globe, Smartphone, Gamepad2, Armchair, Sparkles, 
  Trophy, Baby, BookOpen, Leaf, Box, Tags, ChevronRight, ArrowLeft,
  Eye, EyeOff
} from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useSettings } from "@/app/contexts/SettingsContext";

// --- Constants & Fetcher ---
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

// --- ECOMMERCE CATEGORIES DATA ---
const ECOMMERCE_CATEGORIES = [
  { id: 'electronics', name: 'Electronics & Computers', icon: Smartphone, subs: ['Cell Phones & Smartphones', 'Computers & Accessories', 'Headphones & Earbuds', 'Cameras & Drones', 'Wearable Technology (Smartwatches)', 'Television & Video', 'Home Audio & Portable Audio', 'Office Electronics', 'Car & Vehicle Electronics', 'GPS & Navigation', 'Security & Surveillance'] },
  { id: 'gaming', name: 'Video Games & Consoles', icon: Gamepad2, subs: ['Video Game Consoles', 'Video Games', 'Controllers & Accessories', 'PlayStation, Xbox & Nintendo'] },
  { id: 'home', name: 'Home, Furniture & Appliances', icon: Armchair, subs: ['Furniture (Desks, Tables & Chairs)', 'Home Appliances', 'Kitchen & Dining', 'Bedding & Blankets', 'Home Décor & Wall Art', 'Vacuums & Floor Care', 'Lamps & Lighting', 'Rugs & Window Coverings', 'Storage & Organization', 'Irons & Steamers'] },
  { id: 'beauty', name: 'Beauty, Health & Personal Care', icon: Sparkles, subs: ['Skincare', 'Bath & Body', 'Natural & Organic Beauty', 'Makeup & Cosmetics', 'Health & Pharmacy'] },
  { id: 'sports', name: 'Sports, Outdoors & Fitness', icon: Trophy, subs: ['Sports & Entertainment', 'Athletics & Body Building', 'Football', 'Basketball', 'Volleyball', 'Tennis & Table Tennis', 'Golf', 'Boxing', 'Skiing'] },
  { id: 'toys', name: 'Toys, Kids & Baby', icon: Baby, subs: ['Toys & Games', 'Kids Home & Furniture'] },
  { id: 'office', name: 'Office, Stationery & Books', icon: BookOpen, subs: ['Books', 'Office & Stationery Supplies', 'eBook Readers'] },
  { id: 'garden', name: 'Garden & Outdoors', icon: Leaf, subs: ['Garden Supplies', 'House Plants'] },
  { id: 'misc', name: 'Miscellaneous & Services', icon: Box, subs: ['Event & Party Supplies', 'General Accessories & Supplies', 'Service Plans', 'Suuqone Product (Custom/Other)'] },
];

// --- 1. ROBUST MODAL BASE ---
interface ModalBaseProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

const ModalBase = ({ title, onClose, children, size = 'md' }: ModalBaseProps) => {
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    '2xl': 'max-w-6xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div 
        className={cn(
          "w-full bg-white dark:bg-gray-900 rounded-2xl shadow-2xl flex flex-col h-[85vh] transition-all", 
          sizeClasses[size] || sizeClasses.md
        )}
      >
        <div className="flex-none flex justify-between items-center px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
          <button 
            onClick={onClose} 
            className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 flex flex-col min-h-0 relative">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- 2. Form Components ---
const FormInput = ({ label, value, onChange, error, type = "text", className, labelAction, ...props }: any) => (
  <div className="w-full">
    <div className="flex justify-between items-center mb-1.5">
       {label && <label className="block text-sm font-bold text-gray-900 dark:text-white">{label}</label>}
       {labelAction && <div className="text-xs">{labelAction}</div>}
    </div>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "block w-full h-11 rounded-lg border px-4 text-sm text-gray-900 shadow-sm transition-all focus:ring-2 focus:ring-offset-0 dark:bg-gray-800 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed dark:disabled:bg-gray-800/50 dark:disabled:text-gray-500",
        error 
          ? "border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-800" 
          : "border-gray-300 focus:border-blue-500 focus:ring-blue-100 dark:border-gray-600 dark:focus:ring-blue-900",
        className
      )}
      {...props}
    />
    {error && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
  </div>
);

const FormTextArea = ({ label, value, onChange, error, className, ...props }: any) => (
  <div className="w-full">
    {label && <label className="mb-1.5 block text-sm font-bold text-gray-900 dark:text-white">{label}</label>}
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "block w-full rounded-lg border px-4 py-3 text-sm text-gray-900 shadow-sm transition-all focus:ring-2 focus:ring-offset-0 dark:bg-gray-800 dark:text-white resize-none",
        error 
          ? "border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-800" 
          : "border-gray-300 focus:border-blue-500 focus:ring-blue-100 dark:border-gray-600 dark:focus:ring-blue-900",
        className
      )}
      rows={3}
      {...props}
    />
    {error && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
  </div>
);

const FormSelect = ({ label, value, onChange, children, error, className, ...props }: any) => (
  <div className="w-full">
    {label && <label className="mb-1.5 block text-sm font-bold text-gray-900 dark:text-white">{label}</label>}
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "block w-full h-11 appearance-none rounded-lg border bg-white px-4 text-sm text-gray-900 shadow-sm transition-all focus:ring-2 focus:ring-offset-0 dark:bg-gray-800 dark:text-white cursor-pointer",
          error 
            ? "border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-800" 
            : "border-gray-300 focus:border-blue-500 focus:ring-blue-100 dark:border-gray-600 dark:focus:ring-blue-900",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
        <ChevronDown className="h-4 w-4" />
      </div>
    </div>
    {error && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
  </div>
);

// --- Main Component ---

type ProductFormErrors = {
  name?: string;
  category?: string;
  mainCategory?: string;
  subCategory?: string;
  warehouseId?: string;
  quantity?: string;
};

export const ProductFormModal = React.memo(function ProductFormModal({ 
  productToEdit, 
  onClose, 
  storeId, 
  onOpenAdjustment 
}: { 
  productToEdit: any | null, 
  onClose: () => void, 
  storeId: string,
  onOpenAdjustment?: (productId: string) => void
}) {
  const isEditMode = !!productToEdit;
  const { mutate } = useSWRConfig();
  const { currencies, primaryCurrency } = useSettings();
  
  // Form State
  const [name, setName] = useState(productToEdit?.name || "");
  const [description, setDescription] = useState(productToEdit?.description || "");
  
  // NEW: Visibility Status State (Default to Draft for new products)
  const [status, setStatus] = useState<"draft" | "online">(productToEdit?.status || "draft");

  // Categories State
  const [category, setCategory] = useState(productToEdit?.category || ""); 
  const [mainCategory, setMainCategory] = useState(productToEdit?.mainCategory || ""); 
  const [subCategory, setSubCategory] = useState(productToEdit?.subCategory || ""); 
  
  // Marketplace UI State
  const [isMarketplaceExpanded, setIsMarketplaceExpanded] = useState(!productToEdit?.mainCategory);
  const [viewingMainCategory, setViewingMainCategory] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quantity, setQuantity] = useState(isEditMode ? String(productToEdit.quantity || 0) : ""); 
  const [warehouseId, setWarehouseId] = useState("");
  
  // Expiry Date State
  const [expiryDate, setExpiryDate] = useState(
    productToEdit?.expiryDate 
      ? new Date(
          productToEdit.expiryDate.seconds 
            ? productToEdit.expiryDate.seconds * 1000 
            : productToEdit.expiryDate
        ).toISOString().split('T')[0] 
      : ""
  );
  
  // Variant State
  const [options, setOptions] = useState<{ name: string; values: string }[]>(
    productToEdit?.options?.map((o: any) => ({ name: o.name, values: o.values.join(", ") })) || []
  );

  // UI State
  const [formErrors, setFormErrors] = useState<ProductFormErrors>({});
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showAddWarehouse, setShowAddWarehouse] = useState(false);
  const [newWarehouseName, setNewWarehouseName] = useState("");
  const [newWarehouseAddress, setNewWarehouseAddress] = useState("");
  const [isSavingInline, setIsSavingInline] = useState(false);
  
  // Image State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState(productToEdit?.imageUrl || null);
  const [imagePreview, setImagePreview] = useState(productToEdit?.imageUrl || null);
  
  // Pricing State
  type PriceField = { id: number, currency: string, sale: string, cost: string };
  const [priceFields, setPriceFields] = useState<PriceField[]>([]);

  // --- Effects ---
  useEffect(() => {
    if (isEditMode) {
      const salePrices = productToEdit.salePrices || {};
      const costPrices = productToEdit.costPrices || {};
      const allCurrencies = new Set([...Object.keys(salePrices), ...Object.keys(costPrices)]);
      
      if (allCurrencies.size === 0) {
        setPriceFields([{ id: 1, currency: primaryCurrency || "USD", sale: "", cost: "" }]);
      } else {
        setPriceFields(
          Array.from(allCurrencies).map((currency, index) => ({
            id: index + 1,
            currency,
            sale: salePrices[currency]?.toString() || "",
            cost: costPrices[currency]?.toString() || "",
          }))
        );
      }
    } else {
      setPriceFields([{ id: 1, currency: primaryCurrency || "USD", sale: "", cost: "" }]);
    }
  }, [productToEdit, isEditMode, primaryCurrency]);

  // --- Data Fetching ---
  const { data: categoriesData, mutate: mutateCategories } = useSWR("/api/products?tab=categories", fetcher);
  const { data: stockData, mutate: mutateStock } = useSWR("/api/products?tab=stock", fetcher);

  // Optimistic Category List with fallback
  const visibleCategories = useMemo(() => {
    const list = categoriesData?.categories || categoriesData || [];
    const normalizedList = Array.isArray(list) ? list : [];
    
    if (category && !normalizedList.find((c: any) => c.name === category)) {
      return [...normalizedList, { id: 'temp_opt', name: category }];
    }
    return normalizedList;
  }, [categoriesData, category]);

  // Derived Selected eCommerce Category
  const selectedEcommerceCategory = useMemo(() => 
    ECOMMERCE_CATEGORIES.find(c => c.id === mainCategory)
  , [mainCategory]);

  // --- Handlers ---
  const addOptionRow = () => { if (options.length < 5) setOptions([...options, { name: "", values: "" }]); };
  const removeOptionRow = (idx: number) => { setOptions(options.filter((_, i) => i !== idx)); };
  const handleOptionChange = (idx: number, field: 'name' | 'values', val: string) => {
    const newOpts = [...options];
    newOpts[idx][field] = val;
    setOptions(newOpts);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setExistingImageUrl(null);
    }
  };

  const handlePriceChange = (id: number, key: "currency" | "sale" | "cost", value: string) => {
    setPriceFields(prev => prev.map(field => field.id === id ? { ...field, [key]: value } : field));
  };
  
  const addPriceField = () => setPriceFields(prev => [...prev, { id: Date.now(), currency: primaryCurrency || "USD", sale: "", cost: "" }]);
  const removePriceField = (id: number) => setPriceFields(prev => prev.filter(field => field.id !== id));

  const handleAddInline = async (type: "category" | "warehouse") => {
    setIsSavingInline(true);
    const user = auth.currentUser;
    if (!user) { alert("Authentication error."); setIsSavingInline(false); return; }
    
    let body: any;
    let newName = "";

    if (type === "category") {
      if (!newCategoryName) return setIsSavingInline(false);
      body = { type: "category", name: newCategoryName };
      newName = newCategoryName;
    } else {
      if (!newWarehouseName) return setIsSavingInline(false);
      body = { type: "warehouse", name: newWarehouseName, address: newWarehouseAddress };
      newName = newWarehouseName;
    }

    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      
      if (!res.ok) throw new Error("Failed to add item");
      
      if (type === "category") {
        await mutateCategories();
        setCategory(newName); 
        setNewCategoryName("");
        setShowAddCategory(false);
      } else {
        const newWarehouse = await res.json();
        await mutateStock();
        setWarehouseId(newWarehouse.id);
        setNewWarehouseName("");
        setNewWarehouseAddress("");
        setShowAddWarehouse(false);
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSavingInline(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setFormErrors({});
    
    const errors: ProductFormErrors = {};
    if (!name) errors.name = "Product name is required.";
    if (!category) errors.category = "Store internal category is required.";
    
    // Make Marketplace categories required ONLY if they are publishing ONLINE
    if (status === "online") {
        if (!mainCategory) errors.mainCategory = "Marketplace Main Category is required to publish online.";
        if (!subCategory) errors.subCategory = "Marketplace Subcategory is required to publish online.";
        if (!imagePreview && !imageFile && !existingImageUrl) errors.name = "An image is required to publish online.";
    }
    
    if (!isEditMode && !warehouseId && quantity) errors.warehouseId = "Warehouse required for stock.";
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setIsSubmitting(false);
      if (errors.mainCategory || errors.subCategory) {
         setIsMarketplaceExpanded(true);
      }
      return;
    }

    const finalOptions = options
      .filter(o => o.name.trim() !== "")
      .map(o => ({
        name: o.name,
        values: o.values.split(',').map(v => v.trim()).filter(v => v !== "")
      }));

    const user = auth.currentUser;
    if (!user || !storeId) {
      setIsSubmitting(false);
      return;
    }

    try {
      let uploadedImageUrl: string | null = existingImageUrl;
      if (imageFile) {
        const imageRef = ref(storage, `product_images/${storeId}/${Date.now()}_${imageFile.name}`);
        const uploadTask = await uploadBytes(imageRef, imageFile);
        uploadedImageUrl = await getDownloadURL(uploadTask.ref);
      }
      
      const salePrices: Record<string, number> = {};
      const costPrices: Record<string, number> = {};
      priceFields.forEach(f => {
        if (f.currency) {
          if (f.sale) salePrices[f.currency] = parseFloat(f.sale);
          if (f.cost) costPrices[f.currency] = parseFloat(f.cost);
        }
      });

      let body: any;
      let url = "/api/products";
      let method = "POST";

      const searchName = name.trim().toLowerCase();

      if (isEditMode) {
        method = "PUT";
        url = `/api/products?id=${productToEdit.id}`;
        body = {
          name, 
          searchName,
          description, 
          category, 
          mainCategory, 
          subCategory, 
          salePrices, 
          costPrices,
          imageUrl: uploadedImageUrl, 
          options: finalOptions,
          expiryDate: expiryDate ? new Date(expiryDate) : null,
          status // Save the new status
        };
      } else {
        const warehouse = stockData?.warehouses?.find((w: any) => w.id === warehouseId);
        body = {
          type: "product",
          name, 
          searchName,
          description, 
          category,
          mainCategory, 
          subCategory,
          quantity: Number(quantity) || 0,
          warehouseId: warehouse?.id,
          warehouseName: warehouse?.name,
          salePrices, 
          costPrices,
          imageUrl: uploadedImageUrl,
          options: finalOptions,
          expiryDate: expiryDate ? new Date(expiryDate) : null,
          status // Save the new status
        };
      }

      const token = await user.getIdToken();
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Failed to save product.");

      mutate((key: any) => typeof key === 'string' && key.startsWith('/api/products?tab=products'), undefined, { revalidate: true });
      mutate("/api/products?tab=stock");
      if (!isEditMode) mutate("/api/products?tab=adjustments");
      onClose();

    } catch (error: any) {
      setFormErrors({ name: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalBase title={isEditMode ? "Edit Product" : "Create New Product"} onClose={onClose} size="xl">
      
      <form onSubmit={handleSubmit} className="flex flex-col h-full min-h-0 w-full">
        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700 min-h-0">

          {/* Error Banner */}
          {formErrors.name && !formErrors.category && !formErrors.warehouseId && !formErrors.mainCategory && !formErrors.subCategory && (
            <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400 animate-in slide-in-from-top-2 border border-red-100 dark:border-red-800">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <div>
                <p className="font-bold">Validation Error</p>
                <p>{formErrors.name}</p>
              </div>
            </div>
          )}

          {/* --- SECTION 1: HERO & VISIBILITY --- */}
          <div className="flex flex-col gap-8 md:flex-row">
            
            {/* LEFT: Image Uploader */}
            <div className="flex-shrink-0 w-full md:w-auto flex justify-center md:block">
              <div className="w-48">
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Product Image</label>
                <div className="group relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 transition-all hover:border-blue-500 hover:bg-blue-50 dark:border-gray-600 dark:bg-gray-800/50 dark:hover:border-blue-400">
                  
                  {imagePreview ? (
                    <>
                      <Image 
                        src={imagePreview} 
                        alt="Preview" 
                        fill 
                        className="object-cover transition-transform duration-500 group-hover:scale-105" 
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                        <Camera className="h-8 w-8 text-white drop-shadow-md" />
                      </div>
                      <button 
                        type="button" 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setImageFile(null); 
                          setExistingImageUrl(null); 
                          setImagePreview(null); 
                        }} 
                        className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-500 shadow-sm hover:bg-red-50 hover:text-red-600 z-10 transition-colors"
                        title="Remove Image"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center p-4 text-center text-gray-400 transition-colors group-hover:text-blue-500">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-200 dark:bg-gray-700 dark:ring-gray-600">
                        <UploadCloud className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider">Upload Photo</span>
                    </div>
                  )}
                  
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="absolute inset-0 z-0 cursor-pointer opacity-0" 
                    onChange={handleImageSelect} 
                  />
                </div>
              </div>
            </div>

            {/* RIGHT: Inputs & Status */}
            <div className="flex-1 space-y-6">
              
              <FormInput 
                label="Product Name *" 
                value={name} 
                onChange={setName} 
                error={formErrors.name} 
                placeholder="e.g. Wireless Headphones"
                className="text-lg font-semibold"
              />

              {/* NEW: VISIBILITY TOGGLE */}
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-900 dark:text-white">Product Visibility</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-3 transition-all ${status === 'draft' ? 'border-gray-800 bg-gray-50 dark:border-gray-200 dark:bg-gray-800' : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${status === 'draft' ? 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200' : 'bg-gray-100 text-gray-400 dark:bg-gray-800'}`}>
                        <EyeOff className="h-4 w-4" />
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${status === 'draft' ? 'text-gray-900 dark:text-white' : 'text-gray-500'}`}>Draft / POS Only</p>
                        <p className="text-xs text-gray-500">Hidden from the public marketplace.</p>
                      </div>
                    </div>
                    <input type="radio" name="status" value="draft" checked={status === 'draft'} onChange={() => setStatus('draft')} className="sr-only" />
                  </label>

                  <label className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-3 transition-all ${status === 'online' ? 'border-green-500 bg-green-50 dark:border-green-600 dark:bg-green-900/20' : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${status === 'online' ? 'bg-green-200 text-green-700 dark:bg-green-800 dark:text-green-300' : 'bg-gray-100 text-gray-400 dark:bg-gray-800'}`}>
                        <Globe className="h-4 w-4" />
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${status === 'online' ? 'text-green-900 dark:text-green-400' : 'text-gray-500'}`}>Published Online</p>
                        <p className="text-xs text-gray-500">Visible to customers on the marketplace.</p>
                      </div>
                    </div>
                    <input type="radio" name="status" value="online" checked={status === 'online'} onChange={() => setStatus('online')} className="sr-only" />
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                
                {/* Custom Store Category (Internal) */}
                <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                  <div className="flex items-center gap-2 mb-3">
                    <Tags className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    <h5 className="text-sm font-bold text-gray-900 dark:text-white">Store Custom Category</h5>
                  </div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400">Internal Category <span className="text-red-500">*</span></label>
                    <button 
                      type="button" 
                      onClick={() => setShowAddCategory(!showAddCategory)} 
                      className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400 flex items-center gap-1"
                    >
                      <Plus className={`h-3 w-3 transition-transform ${showAddCategory ? 'rotate-45' : ''}`} />
                      {showAddCategory ? 'Cancel' : 'Create Custom'}
                    </button>
                  </div>

                  {showAddCategory ? (
                    <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/50 p-2 dark:border-blue-900/30 dark:bg-blue-900/10 animate-in fade-in slide-in-from-top-1">
                      <input 
                        className="w-full flex-1 rounded-lg border-0 bg-white py-2 pl-3 text-sm shadow-sm ring-1 ring-inset ring-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-gray-800 dark:ring-gray-700 dark:text-white"
                        placeholder="Name of new custom category"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                      />
                      <button 
                        type="button" 
                        onClick={() => handleAddInline("category")} 
                        disabled={isSavingInline} 
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50"
                      >
                        {isSavingInline ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                      </button>
                    </div>
                  ) : (
                    <FormSelect 
                      label="" 
                      value={category} 
                      onChange={setCategory} 
                      error={formErrors.category}
                    >
                      <option value="">Select Custom Category...</option>
                      {visibleCategories.map((c: any) => (
                        <option key={c.id || c.name} value={c.name}>{c.name}</option>
                      ))}
                    </FormSelect>
                  )}
                </div>

                <FormTextArea 
                  label="Description" 
                  value={description} 
                  onChange={setDescription} 
                  placeholder="Add product details, internal notes, or specs..." 
                  rows={3}
                />

              </div>
            </div>
          </div>

          <hr className="border-gray-100 dark:border-gray-800" />

          {/* --- SECTION 1.5: ECOMMERCE MARKETPLACE CATEGORIES --- */}
          <div className={`space-y-4 transition-opacity ${status === 'draft' ? 'opacity-50 grayscale-[50%]' : ''}`}>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                <Globe className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white">
                  Marketplace Category {status === 'online' && <span className="text-red-500">*</span>}
                </h4>
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-2xl">
               Required if publishing online. Help customers find your product easily on your eCommerce storefront by assigning it to a universal marketplace category.
            </p>

            {/* Selected View (Compact single line) */}
            {!isMarketplaceExpanded && mainCategory && subCategory ? (
               <div className="flex items-center justify-between p-3.5 rounded-lg border border-indigo-200 bg-indigo-50/50 dark:border-indigo-800 dark:bg-indigo-900/10">
                  <div className="flex items-center flex-wrap gap-2 text-sm">
                     {selectedEcommerceCategory && <selectedEcommerceCategory.icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />}
                     <span className="font-semibold text-gray-900 dark:text-white">{selectedEcommerceCategory?.name}</span>
                     <ChevronRight className="h-4 w-4 text-gray-400" />
                     <span className="text-gray-700 dark:text-gray-300">{subCategory}</span>
                  </div>
                  <button 
                     type="button" 
                     onClick={() => setIsMarketplaceExpanded(true)}
                     className="text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400 shrink-0 ml-4"
                  >
                     Change
                  </button>
               </div>
            ) : (
               /* Expanded Editing View (Dropdown List) */
               <div className={cn(
                 "rounded-xl border bg-white shadow-sm dark:bg-gray-800 overflow-hidden transition-colors",
                 (formErrors.mainCategory || formErrors.subCategory) ? "border-red-300 dark:border-red-800" : "border-gray-200 dark:border-gray-700"
               )}>
                  {!viewingMainCategory ? (
                     <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/50 scrollbar-thin">
                        {ECOMMERCE_CATEGORIES.map(cat => (
                           <button 
                             key={cat.id}
                             type="button" 
                             onClick={() => setViewingMainCategory(cat.id)} 
                             className="w-full flex items-center justify-between p-3.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group"
                           >
                              <div className="flex items-center gap-3">
                                 <cat.icon className="h-5 w-5 text-gray-400 group-hover:text-indigo-500 dark:text-gray-500 dark:group-hover:text-indigo-400" />
                                 <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 dark:text-gray-300 dark:group-hover:text-white">{cat.name}</span>
                              </div>
                              <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-indigo-400" />
                           </button>
                        ))}
                     </div>
                  ) : (
                     <div className="flex flex-col h-full animate-in slide-in-from-right-2 duration-200">
                        {/* Header for Subcategories */}
                        <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                           <button 
                              type="button" 
                              onClick={() => setViewingMainCategory(null)}
                              className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-400 transition-colors"
                           >
                              <ArrowLeft className="h-4 w-4" />
                           </button>
                           <span className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                              {ECOMMERCE_CATEGORIES.find(c => c.id === viewingMainCategory)?.name} Subcategories
                           </span>
                        </div>
                        {/* List of Subcategories */}
                        <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/50 scrollbar-thin">
                           {ECOMMERCE_CATEGORIES.find(c => c.id === viewingMainCategory)?.subs.map(sub => (
                              <button 
                                key={sub}
                                type="button" 
                                onClick={() => {
                                   setMainCategory(viewingMainCategory);
                                   setSubCategory(sub);
                                   setViewingMainCategory(null);
                                   setIsMarketplaceExpanded(false);
                                   setFormErrors((prev) => ({ ...prev, mainCategory: undefined, subCategory: undefined }));
                                }} 
                                className="w-full text-left p-3.5 text-sm text-gray-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-gray-300 dark:hover:bg-indigo-900/20 dark:hover:text-indigo-300 transition-colors"
                              >
                                 {sub}
                              </button>
                           ))}
                        </div>
                     </div>
                  )}
               </div>
            )}
            {(formErrors.mainCategory || formErrors.subCategory) && (
               <p className="mt-1 text-sm font-medium text-red-600 dark:text-red-400">
                 {formErrors.mainCategory || formErrors.subCategory}
               </p>
            )}
          </div>

          <hr className="border-gray-100 dark:border-gray-800" />

          {/* --- SECTION 2: VARIANTS --- */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                <Layers className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white">Variants (Options)</h4>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50/30 p-5 dark:border-gray-700 dark:bg-gray-800/30">
              <div className="space-y-4">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="sm:w-1/3">
                      <label className="mb-1 block text-xs font-bold uppercase text-gray-500 sm:hidden">Option</label>
                      <input
                        placeholder="Name (e.g. Size)"
                        value={opt.name}
                        onChange={(e) => handleOptionChange(idx, 'name', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div className="flex flex-1 items-start gap-2">
                      <div className="w-full">
                        <label className="mb-1 block text-xs font-bold uppercase text-gray-500 sm:hidden">Values</label>
                        <input
                          placeholder="Values (S, M, L...)"
                          value={opt.values}
                          onChange={(e) => handleOptionChange(idx, 'values', e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                      <button 
                        type="button" 
                        onClick={() => removeOptionRow(idx)} 
                        className="flex h-[42px] w-[42px] flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-400 hover:border-red-200 hover:bg-red-50 hover:text-red-500 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-red-900/20 transition-colors mt-auto"
                        title="Remove Option"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button 
                type="button" 
                onClick={addOptionRow} 
                className="mt-4 flex items-center gap-2 text-sm font-bold text-purple-600 hover:underline dark:text-purple-400"
              >
                <Plus className="h-4 w-4" /> Add Another Option
              </button>
            </div>
          </div>

          {/* --- SECTION 3: INVENTORY --- */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
                <Warehouse className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white">Inventory & Stock</h4>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                
                <FormInput 
                  label={isEditMode ? "Current Stock Level" : "Starting Quantity"} 
                  labelAction={isEditMode && (
                    <button 
                       type="button"
                       onClick={() => {
                         onClose();
                         if (onOpenAdjustment) onOpenAdjustment(productToEdit.id);
                       }}
                       className="flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
                    >
                       <Edit3 className="h-3 w-3" /> Correct Stock?
                    </button>
                  )}
                  type="number" 
                  min="0" 
                  value={quantity} 
                  onChange={setQuantity} 
                  error={formErrors.quantity} 
                  placeholder="0"
                  disabled={isEditMode}
                />
                
                {/* Warehouse Selector (Only for New Products) */}
                {!isEditMode && (
                  <div className="space-y-1">
                    <div className="flex justify-between mb-1.5">
                        <label className="block text-sm font-bold text-gray-900 dark:text-white">Warehouse</label>
                        <button 
                          type="button"
                          onClick={() => setShowAddWarehouse(!showAddWarehouse)}
                          className="text-xs font-bold text-orange-600 hover:underline dark:text-orange-400"
                        >
                          {showAddWarehouse ? "Cancel" : "+ New Warehouse"}
                        </button>
                    </div>

                    {showAddWarehouse ? (
                      <div className="space-y-2 rounded-lg bg-orange-50/50 p-3 shadow-sm ring-1 ring-orange-200 dark:bg-gray-800 dark:ring-gray-600 animate-in fade-in">
                          <input
                            value={newWarehouseName}
                            onChange={(e) => setNewWarehouseName(e.target.value)}
                            placeholder="Name (e.g. Main Branch)"
                            className="w-full rounded-md border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:ring-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          />
                          <input
                            value={newWarehouseAddress}
                            onChange={(e) => setNewWarehouseAddress(e.target.value)}
                            placeholder="Address (Optional)"
                            className="w-full rounded-md border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:ring-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          />
                          <button 
                            type="button" 
                            onClick={() => handleAddInline("warehouse")}
                            disabled={isSavingInline}
                            className="w-full rounded-md bg-orange-600 py-1.5 text-xs font-bold text-white hover:bg-orange-700 disabled:opacity-50"
                          >
                            {isSavingInline ? "Saving..." : "Save Warehouse"}
                          </button>
                      </div>
                    ) : (
                      <FormSelect label="" value={warehouseId} onChange={setWarehouseId} error={formErrors.warehouseId}>
                        <option value="">Select Warehouse...</option>
                        {stockData?.warehouses?.map((w: any) => (
                          <option key={w.id} value={w.id}>{w.name}</option>
                        ))}
                      </FormSelect>
                    )}
                  </div>
                )}
                
                {isEditMode && (
                   <div className="flex items-center text-xs text-gray-400 sm:col-span-2">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Stock levels cannot be edited directly to ensure audit trails. Use "Correct Stock" to make adjustments.
                   </div>
                )}
              </div>
            </div>
          </div>

          {/* --- SECTION 4: PRICING --- */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                <DollarSign className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white">Pricing</h4>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="space-y-4">
                {priceFields.map((field, index) => (
                  <div key={field.id} className="flex flex-col gap-4 sm:flex-row sm:items-end bg-gray-50/50 p-3 rounded-xl sm:bg-transparent sm:p-0 border border-gray-100 sm:border-none dark:border-gray-700 dark:bg-gray-800/50 sm:dark:bg-transparent">
                   <div className="sm:w-1/3">
                      <FormSelect label="Currency" value={field.currency} onChange={(v: string) => handlePriceChange(field.id, "currency", v)}>
                        {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                      </FormSelect>
                    </div>
                    <div className="flex-1">
                      <FormInput 
                        label="Selling Price" 
                        type="number" 
                        value={field.sale} 
                        onChange={(v: string) => handlePriceChange(field.id, "sale", v)} 
                        placeholder="0.00" 
                      />
                    </div>

                    <div className="flex-1">
                        <FormInput 
                          label="Cost Price" 
                          type="number" 
                          value={field.cost} 
                          onChange={(v: string) => handlePriceChange(field.id, "cost", v)} 
                          placeholder="0.00" 
                        />
                    </div>

                    {priceFields.length > 1 && (
                      <div className="flex justify-end sm:mb-1">
                        <button 
                          type="button" 
                          onClick={() => removePriceField(field.id)} 
                          className="flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-red-900/20 transition-colors"
                          title="Remove Price"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-dashed border-gray-200 pt-3 dark:border-gray-700">
                <button type="button" onClick={addPriceField} className="flex items-center gap-1 text-sm font-bold text-green-600 hover:underline dark:text-green-400">
                  <Plus className="h-4 w-4" /> Add Another Currency
                </button>
              </div>
            </div>
          </div>

        </div>

        <div className="flex-none border-t border-gray-200 bg-gray-50/80 px-6 py-4 dark:border-gray-800 dark:bg-gray-900/80 backdrop-blur-sm rounded-b-2xl z-10">
          <div className="flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose} 
              className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSubmitting} 
              className="flex min-w-[160px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:shadow-blue-600/40 disabled:opacity-50 active:scale-[0.98] transition-all"
            >
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Package className="h-5 w-5" /> 
                  {isEditMode ? "Save Changes" : "Create Product"}
                </>
              )}
            </button>
          </div>
        </div>

      </form>
    </ModalBase>
  );
});