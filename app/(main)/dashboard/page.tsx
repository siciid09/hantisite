"use client";

// -----------------------------------------------------------------------------
// File: app/(main)/dashboard/page.tsx
// -----------------------------------------------------------------------------

import React, { useState, useEffect, useMemo, Fragment } from "react";
import Link from "next/link";
import useSWR from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { useSettings } from "@/app/contexts/SettingsContext"; // Dynamic Settings
import { auth } from "@/lib/firebaseConfig";
import dayjs from "dayjs";
import { useBranch } from "@/app/contexts/BranchContext";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

// --- UI & Date Utilities (Modern Date Picker) ---
import { Button } from "@/app/components/ui/Button"; // Adjust path if needed
import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover"; // Adjust path if needed
import { cn } from "@/lib/utils"; // Adjust path if needed
import { 
  add, startOfWeek, startOfMonth, endOfDay, eachDayOfInterval, 
  endOfMonth, endOfWeek, isSameDay, isSameMonth, isToday, 
  sub, isAfter, isBefore, format 
} from "date-fns";
import { type DateRange } from "react-day-picker";

// --- Icons ---
import {
  AlertTriangle, ArrowDown, ArrowUp, Box, CheckCircle, ChevronRight,
  DollarSign, Info, Package, Plus, Receipt, RefreshCw, TrendingUp,
  Users, CreditCard, Smartphone, Landmark, FileText, UserPlus,
  ShoppingBag, List, Calendar as CalendarIconLucide, X as XIcon,
  ChevronLeft, ChevronDown,
} from "lucide-react";

// --- Chart Imports ---
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

import { type DashboardSummary } from "../../api/types";
import { QuickActionModal } from "./QuickActionModal";

// --- CONSTANTS ---
const PAYMENT_PROVIDERS: Record<string, { label: string; icon: any }> = {
  CASH: { label: "Cash", icon: Box },
  BANK: { label: "Bank Transfer", icon: Landmark },
  ZAAD: { label: "ZAAD", icon: Smartphone },
  EDAHAB: { label: "E-Dahab", icon: Smartphone },
  EVC_PLUS: { label: "EVC Plus", icon: Smartphone },
  SAHAL: { label: "Sahal (Golis)", icon: Smartphone },
  SOMNET: { label: "Somnet", icon: Smartphone },
  E_BIRR: { label: "E-Birr", icon: Smartphone },
  M_PESA: { label: "M-Pesa", icon: Smartphone },
  OTHER: { label: "Other", icon: CreditCard },
  Unknown: { label: "Unknown", icon: CreditCard }
};

const paymentMethodsByCurrency: Record<string, string[]> = {
  USD: ["CASH", "BANK", "ZAAD", "EDAHAB", "SOMNET", "EVC_PLUS", "SAHAL", "OTHER"],
  SOS: ["CASH", "BANK", "OTHER"],
  SLSH: ["CASH", "BANK", "EDAHAB", "ZAAD", "OTHER"],
  BIRR: ["CASH", "BANK", "E_BIRR", "OTHER"],
  KSH: ["BANK", "CASH", "M_PESA", "OTHER"],
  EUR: ["CASH", "BANK", "OTHER"],
};

// --- URL Sync Helpers ---
const getURLParams = () => {
  if (typeof window !== "undefined") return new URLSearchParams(window.location.search);
  return new URLSearchParams();
};

const updateURL = (params: URLSearchParams) => {
  if (typeof window !== "undefined") {
    const cleanedParams = new URLSearchParams();
    Array.from(params.entries()).forEach(([key, value]) => {
      if (value) cleanedParams.set(key, value);
    });
    window.history.pushState(null, '', `${window.location.pathname}?${cleanedParams.toString()}`);
  }
};

// --- API Fetcher ---
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not authenticated.");
  const token = await user.getIdToken();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`API Error: ${res.status}`);
  return res.json();
};

// --- Main Dashboard Component ---
export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { currencies, primaryCurrency } = useSettings();
  const role = user?.role;
  const isAdminOrManager = role === "admin" || role === "manager";
  const isCashier = role === "cashier";
  const isStaff = role === "user";
  const isHR = role === "hr";
const { currentBranchId } = useBranch();
  // --- State ---
  const [currency, setCurrency] = useState(primaryCurrency || "USD");
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState("This Month");
  const [dateRange, setDateRange] = useState(() => {
    const now = dayjs();
    return {
      start: now.startOf("month").format("YYYY-MM-DD"),
      end: now.endOf("month").format("YYYY-MM-DD"),
    };
  });

  // --- URL Initialization ---
  useEffect(() => {
    const params = getURLParams();
    const urlCurrency = params.get("currency");
    const startDate = params.get("startDate");
    const endDate = params.get("endDate");

    if (urlCurrency) setCurrency(urlCurrency);
    if (startDate && endDate) {
      setDateRange({ start: startDate, end: endDate });
      setActivePreset("Custom");
    }
  }, []);

  // --- Handlers ---
  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    const params = getURLParams();
    params.set("currency", newCurrency);
    updateURL(params);
  };

  const handleDatePresetChange = (preset: string) => {
    setActivePreset(preset);
    let start = dayjs();
    let end = dayjs();
    switch (preset) {
      case "Today": start = start.startOf("day"); end = end.endOf("day"); break;
      case "Yesterday": start = start.subtract(1, "day").startOf("day"); end = end.subtract(1, "day").endOf("day"); break;
      case "This Week": start = start.startOf("week"); end = end.endOf("week"); break;
      case "This Year": start = start.startOf("year"); end = end.endOf("year"); break;
      case "This Month": default: start = start.startOf("month"); end = end.endOf("month"); break;
    }
    
    const newStart = start.format("YYYY-MM-DD");
    const newEnd = end.format("YYYY-MM-DD");
    setDateRange({ start: newStart, end: newEnd });
    
    const params = getURLParams();
    params.set("startDate", newStart);
    params.set("endDate", newEnd);
    updateURL(params);
  };

  const handleCustomDateApply = (newDate: DateRange | undefined) => {
    if (newDate?.from && newDate?.to) {
      const start = format(newDate.from, "yyyy-MM-dd");
      const end = format(newDate.to, "yyyy-MM-dd");
      setDateRange({ start, end });
      setActivePreset("Custom");
      
      const params = getURLParams();
      params.set("startDate", start);
      params.set("endDate", end);
      updateURL(params);
    }
  };

  // --- SWR Hook ---
 // --- SWR Hook ---
  const apiUrl = useMemo(() => {
    return `/api/dashboard?currency=${currency}&startDate=${dateRange.start}&endDate=${dateRange.end}&branchId=${currentBranchId}`;
  }, [currency, dateRange, currentBranchId]);
  
  const { data: apiData, error, isLoading: dataIsLoading, mutate } = useSWR<DashboardSummary>(
    !authLoading && user && dateRange.start && dateRange.end ? apiUrl : null,
    fetcher,
    { revalidateOnFocus: true, refreshInterval: 0 }
  );

  const isLoading = authLoading || dataIsLoading;

  const formatCurrency = (amount: number | undefined | null): string => {
    if (amount == null) return "N/A";
    const nonIsoCurrencies = ["SLSH", "SOS", "KSH", "BIRR"];
    if (nonIsoCurrencies.includes(currency)) {
      const numberFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
      return `${currency} ${numberFormat.format(amount)}`;
    }
    try {
      const numberFormat = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: (currency === "USD" || currency === "EUR") ? 2 : 0,
        maximumFractionDigits: (currency === "USD" || currency === "EUR") ? 2 : 0,
      });
      return numberFormat.format(amount);
    } catch (e) {
      const numberFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
      return `${currency} ${numberFormat.format(amount)}`;
    }
  };

  if (authLoading) return <LoadingSpinner />;
  if (!user) return <div className="p-6 text-center">Please log in to view the dashboard.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4 pt-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100 md:p-8">
      
      {/* Quick Action Modal */}
      {activeModal && (
        <QuickActionModal
          modalType={activeModal}
          onClose={() => setActiveModal(null)}
          onSuccess={() => {
            setActiveModal(null);
            mutate();
          }}
        />
      )}

      {/* Animated Floating Buttons */}
      <AnimatedFloatingButtons onActionClick={setActiveModal} />

      {/* --- Header --- */}
      <header className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Welcome back, {user?.name || user?.email}!
          </p>
        </div>

        <div className="flex w-full flex-col items-end gap-3 sm:w-auto">
          <div className="flex flex-wrap items-center gap-2">
            <CurrencyFilter 
              currency={currency} 
              currencies={currencies} 
              onCurrencyChange={handleCurrencyChange} 
            />
            <button
              onClick={() => mutate()}
              disabled={isLoading}
              className="rounded-lg bg-white p-2.5 text-gray-600 shadow-sm hover:bg-gray-100 disabled:opacity-50 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <RefreshCw className={`h-5 w-5 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </div>
          
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <DatePresetButtons
              activePreset={activePreset}
              onPresetChange={handleDatePresetChange}
            />
            <div className="w-full sm:w-[260px]">
              <NewDateRangePicker
                date={{ from: new Date(dateRange.start), to: new Date(dateRange.end) }}
                onApply={handleCustomDateApply}
              />
            </div>
          </div>
        </div>
      </header>

      {error && <ErrorDisplay error={error} />}

      {/* --- Main Grid Layout --- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
    {/* KPI SECTION */}
        <div className="lg:col-span-3">
          
          {/* Row 1: Core Performance */}
          {/* FIX: Replaced Grid with Flexbox. 'flex-1' inside KpiCard will force them to fill empty space. */}
          <div className="flex flex-col flex-wrap gap-6 md:flex-row">
            {(!isStaff && !isHR) && (
              <>
                <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-emerald-400 to-emerald-600" title="Total Balance" value={formatCurrency(apiData?.totalBalance)} icon={DollarSign} isLoading={isLoading} tooltip="All-time Net Balance (Total Income + Sales - Expenses)" />
                <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-blue-500 to-indigo-600" title="Sales Revenue" value={formatCurrency(apiData?.salesRevenue)} icon={ShoppingBag} isLoading={isLoading} tooltip="Gross Revenue from Sales for the selected period" />
              </>
            )}
            
            {isAdminOrManager && (
              <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-teal-400 to-teal-600" title="Total Income" value={formatCurrency(apiData?.totalIncomes)} icon={TrendingUp} isLoading={isLoading} tooltip="Sum of Manual Incomes and Sales Revenue" />
            )}
            
            {(!isStaff && !isHR) && (
              <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-cyan-500 to-blue-500" title="Sales Count" value={apiData?.totalSalesCount ?? 0} icon={Receipt} isLoading={isLoading} tooltip="Number of Sales Invoices generated" />
            )}
          </div>

          {/* Row 2: Profitability & Liquidity */}
          <div className="mt-6 flex flex-col flex-wrap gap-6 md:flex-row">
            {isAdminOrManager && (
              <>
                <KpiCard className="min-w-[240px]" bgClass={apiData?.netProfit && apiData.netProfit >= 0 ? "bg-gradient-to-br from-green-500 to-lime-600" : "bg-gradient-to-br from-red-400 to-rose-600"} title="Net Profit" value={formatCurrency(apiData?.netProfit)} icon={TrendingUp} isLoading={isLoading} tooltip="Total Income minus Total Expenses" />
                <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-rose-500 to-red-600" title="Total Expenses" value={formatCurrency(apiData?.totalExpenses)} icon={ArrowDown} isLoading={isLoading} tooltip="Business expenditures for the selected period" />
                
                {/* FIX: AccountBalanceCard doesn't have 'flex-1' by default, so we wrap it in a div that does */}
                <div className="flex min-w-[240px] flex-1 flex-col">
                  <AccountBalanceCard accounts={apiData?.accountBalances || []} currency={currency} isLoading={isLoading} formatCurrency={formatCurrency} />
                </div>
              </>
            )}
            {(!isStaff && !isHR) && (
              <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-orange-400 to-orange-600" title="New Debts (Period)" value={formatCurrency(apiData?.newDebtsAmount)} icon={Users} isLoading={isLoading} tooltip="Debts created during the selected date range" />
            )}
          </div>

          {/* Row 3: Inventory & Balances */}
          <div className="mt-6 flex flex-col flex-wrap gap-6 md:flex-row">
             {isAdminOrManager && (
              <>
                <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-violet-500 to-purple-600" title="Total Stock Value" value={formatCurrency(apiData?.totalStockValue)} icon={Box} isLoading={isLoading} tooltip="Capital value of all inventory (Quantity x Cost Price)" />
                <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-amber-500 to-yellow-600" title="Total Payables" value={formatCurrency(apiData?.totalPayables)} icon={ShoppingBag} isLoading={isLoading} tooltip="Total amount owed to suppliers across all time" />
              </>
            )}
            {(!isCashier && !isHR) && (
              <>
                <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-pink-500 to-rose-500" title="Low Stock" value={apiData?.lowStockCount ?? 0} unit="Items" icon={AlertTriangle} isLoading={isLoading} />
                <KpiCard className="min-w-[240px]" bgClass="bg-gradient-to-br from-fuchsia-500 to-pink-600" title="Total Products" value={apiData?.totalProducts ?? 0} unit="Items" icon={Package} isLoading={isLoading} />
              </>
            )}
          </div>
          
        </div>

        {/* CHARTS & WIDGETS */}
        {!isHR && (
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card className="h-96">
              <h3 className="text-lg font-semibold">Income vs Expense Trend</h3>
              {(!isAdminOrManager) ? (
                <div className="flex h-full items-center justify-center text-sm text-gray-500">
                  This chart is available for admin and manager roles.
                </div>
              ) : (
                <IncomeExpenseChart data={apiData?.incomeExpenseTrend} isLoading={isLoading} />
              )}
            </Card>
            {(!isStaff) && (
              <RecentSales data={apiData?.recentSales} isLoading={isLoading} formatCurrency={formatCurrency} />
            )}
          </div>
        )}

        {!isHR && (
          <div className="flex flex-col gap-6 lg:col-span-1">
            {isAdminOrManager && (
              <PerformanceWidget data={apiData?.performanceComparison} isLoading={isLoading} />
            )}
            {isAdminOrManager && (
              <SmartInsight insight={apiData?.smartInsight} isLoading={isLoading} />
            )}
            {isAdminOrManager && (
              <Card className="h-80">
                <h3 className="text-lg font-semibold">Expense Breakdown</h3>
                <ExpenseBreakdownChart data={apiData?.expenseBreakdown} isLoading={isLoading} />
              </Card>
            )}
          </div>
        )}

        {!isHR && (
          <div className="grid grid-cols-1 gap-6 lg:col-span-3 lg:grid-cols-3">
            {(!isStaff) && <TopProducts data={apiData?.topSellingProducts} isLoading={isLoading} formatCurrency={formatCurrency} />}
            {(!isCashier) && <StockOverview data={apiData?.stockOverview} isLoading={isLoading} />}
            {isAdminOrManager && (
              <Card className="h-80">
                <h3 className="text-lg font-semibold">Sales by Payment Type</h3>
                <PaymentTypeChart data={apiData?.salesByPaymentType} isLoading={isLoading} />
              </Card>
            )}
          </div>
        )}

        <div className="lg:col-span-3">
          <ActivityFeed data={apiData?.activityFeed} isLoading={isLoading} />
        </div>

        <div className="lg:col-span-3">
          <QuickActions onActionClick={setActiveModal} />
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// SUB-COMPONENTS
// -----------------------------------------------------------------------------

// Account Balance Card
const AccountBalanceCard = ({ accounts, currency, isLoading, formatCurrency }: any) => {
  const allowedMethods = paymentMethodsByCurrency[currency] || ["CASH", "OTHER"];
  const [selectedMethod, setSelectedMethod] = useState(allowedMethods[0]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setSelectedMethod(allowedMethods[0]);
  }, [currency, allowedMethods]);

  const currentAccount = accounts.find((a: any) => a.name === selectedMethod);
  const currentBalance = currentAccount ? currentAccount.value : 0;
  const provider = PAYMENT_PROVIDERS[selectedMethod] || PAYMENT_PROVIDERS["OTHER"];
  const Icon = provider.icon;

  return (
    <div className={`rounded-xl border border-white/10 bg-gradient-to-br from-indigo-500 to-purple-700 p-5 shadow-lg flex flex-col justify-between transition-transform duration-300 ${isOpen ? "relative z-[100]" : "relative z-10 hover:-translate-y-1"}`}>
      <div className="relative">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-1 text-sm font-medium text-white/90 hover:text-white focus:outline-none drop-shadow-sm"
          >
            {provider.label}
            <ChevronDown className="h-4 w-4" />
          </button>
          <div className="rounded-full bg-white/20 p-2 backdrop-blur-sm">
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>

        {isOpen && (
          <Fragment>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <div className="absolute left-0 top-6 z-20 mt-1 w-48 rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
              <ul className="py-1">
                {allowedMethods.map((methodKey: string) => {
                  const prov = PAYMENT_PROVIDERS[methodKey] || PAYMENT_PROVIDERS["OTHER"];
                  return (
                    <li key={methodKey}>
                      <button
                        onClick={() => { setSelectedMethod(methodKey); setIsOpen(false); }}
                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                      >
                        {prov.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Fragment>
        )}
      </div>

      {isLoading ? (
        <Skeleton className="mt-4 h-8 w-3/4 bg-white/30" />
      ) : (
        <p className="mt-4 truncate text-3xl font-bold tracking-tight text-white drop-shadow-md">
          {formatCurrency(currentBalance)}
        </p>
      )}
    </div>
  );
};

// Animated Floating Action Button
const AnimatedFloatingButtons = ({ onActionClick }: { onActionClick: (type: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const actions = [
    { label: "New Sale", icon: Plus, href: "/sales/new", color: "bg-blue-600" },
    { label: "Add Product", icon: Package, href: "/products", color: "bg-green-600" },
    { label: "Add Customer", icon: UserPlus, href: "/customers", color: "bg-orange-600" },
    { label: "Add Income", icon: Landmark, action: "Add Income", color: "bg-teal-600" },
    { label: "Add Expense", icon: ArrowDown, action: "Add Expense", color: "bg-red-600" },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <div className="flex flex-col items-end gap-3 mb-2 transition-all duration-300 ease-out">
          {actions.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="rounded-md bg-gray-800 px-2 py-1 text-xs font-medium text-white shadow-md dark:bg-gray-700">
                {item.label}
              </span>
              {item.href ? (
                <Link href={item.href} className={`flex h-10 w-10 items-center justify-center rounded-full text-white shadow-lg hover:scale-110 transition-transform ${item.color}`}>
                  <item.icon className="h-5 w-5" />
                </Link>
              ) : (
                <button
                  onClick={() => { if(item.action) onActionClick(item.action); setIsOpen(false); }}
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-white shadow-lg hover:scale-110 transition-transform ${item.color}`}
                >
                  <item.icon className="h-5 w-5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-all hover:scale-105 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 ${isOpen ? 'rotate-45 bg-red-500 hover:bg-red-600' : ''}`}
      >
        <Plus className="h-7 w-7" />
      </button>
    </div>
  );
};

// Currency Filter
const CurrencyFilter = ({ currency, currencies, onCurrencyChange }: any) => {
  return (
    <div className="relative">
      <select
        id="currency"
        name="currency"
        value={currency}
        onChange={(e) => onCurrencyChange(e.target.value)}
        className="appearance-none rounded-lg border border-gray-700 bg-gray-900 py-2.5 pl-4 pr-8 text-sm font-bold text-white shadow-sm transition-colors hover:bg-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        {currencies && currencies.map((c: string) => (
          <option key={c} value={c} className="bg-gray-900 text-white">
            {c}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white">
        <ChevronDown className="h-4 w-4" />
      </div>
    </div>
  );
};

const QuickActions = ({ onActionClick }: { onActionClick: (modalType: string) => void; }) => {
  const linkActions = [
    { name: "New Sale", icon: Plus, href: "/sales/new", color: "text-blue-500" },
    { name: "Add Product", icon: Package, href: "/products", color: "text-green-500" },
    { name: "Add Customer", icon: UserPlus, href: "/customers", color: "text-orange-500" },
    { name: "Create Invoice", icon: FileText, href: "/sales", color: "text-purple-500" },
  ];
  const modalActions = [
    { name: "Add Income", icon: Landmark, modal: "Add Income", color: "text-teal-500" },
    { name: "Add Expense", icon: ArrowDown, modal: "Add Expense", color: "text-red-500" },
  ];
  return (
    <Card>
      <h3 className="text-lg font-semibold">Quick Actions</h3>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {linkActions.map((action) => (
          <Link key={action.name} href={action.href} className="group flex flex-col items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4 text-center transition-all hover:bg-white hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
            <action.icon className={`h-7 w-7 ${action.color}`} />
            <span className="text-sm font-medium">{action.name}</span>
          </Link>
        ))}
        {modalActions.map((action) => (
          <button key={action.name} type="button" onClick={() => onActionClick(action.modal)} className="group flex flex-col items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4 text-center transition-all hover:bg-white hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
            <action.icon className={`h-7 w-7 ${action.color}`} />
            <span className="text-sm font-medium">{action.name}</span>
          </button>
        ))}
      </div>
    </Card>
  );
};

const Card = ({ children, className = "" }: any) => (
  <div className={`rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 ${className}`}>
    {children}
  </div>
);

const Skeleton = ({ className = "" }: any) => <div className={`animate-pulse rounded bg-gray-200 dark:bg-gray-700 ${className}`} />;

const LoadingSpinner = () => (
  <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
  </div>
);

const ErrorDisplay = ({ error }: { error: Error }) => (
  <Card className="border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900/20">
    <div className="flex items-center gap-3">
      <AlertTriangle className="h-5 w-5 text-red-500" />
      <div>
        <h3 className="font-semibold text-red-700 dark:text-red-400">Error Loading Dashboard</h3>
        <p className="text-sm text-red-600 dark:text-red-500">{error.message}</p>
      </div>
    </div>
  </Card>
);

const ChartEmptyState = () => (
  <div className="flex h-full w-full flex-col items-center justify-center text-gray-400">
    <BarChart className="h-12 w-12 opacity-50" />
    <p className="mt-2 text-sm">No data for this period</p>
  </div>
);

const TableEmptyState = ({ message }: { message: string }) => (
  <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">{message}</div>
);

const KpiCard = ({ title, value, unit, icon: Icon, color, isLoading, className = "", tooltip, bgClass = "bg-gradient-to-br from-blue-500 to-blue-700" }: any) => (
  <div className={`flex-1 rounded-xl p-5 shadow-lg transition-transform hover:-translate-y-1 duration-300 border border-white/10 ${bgClass} ${className}`}>
    <div className="flex items-center justify-between" title={tooltip}>
      <span className="text-sm font-medium text-white/90 drop-shadow-sm">{title}</span>
      <div className="rounded-full bg-white/20 p-2 backdrop-blur-sm">
        <Icon className="h-5 w-5 text-white drop-shadow-sm" />
      </div>
    </div>
    {isLoading ? (
      <Skeleton className="mt-4 h-8 w-3/4 bg-white/30" />
    ) : (
      <p className="mt-4 truncate text-3xl font-bold tracking-tight text-white drop-shadow-md">
        {value} {unit && <span className="ml-1 text-sm font-medium text-white/80">{unit}</span>}
      </p>
    )}
  </div>
);

const IncomeExpenseChart = ({ data, isLoading }: any) => {
  if (isLoading) return <div className="flex h-full items-center justify-center"><Skeleton className="h-full w-full" /></div>;
  if (!data || data.length === 0) return <ChartEmptyState />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
        <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={{ backgroundColor: "rgba(255, 255, 255, 0.9)", border: "1px solid #ddd", borderRadius: "8px" }} />
        <Legend />
        <Line type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};

const ExpenseBreakdownChart = ({ data, isLoading }: any) => {
  const COLORS = ["#0ea5e9", "#f97316", "#10b981", "#eab308", "#8b5cf6", "#ec4899"];
  if (isLoading) return <div className="flex h-full items-center justify-center"><Skeleton className="h-48 w-48 rounded-full" /></div>;
  if (!data || data.length === 0) return <ChartEmptyState />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} fill="#8884d8" paddingAngle={5} dataKey="value">
          {data.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
        </Pie>
        <Tooltip />
        <Legend layout="vertical" align="right" verticalAlign="middle" />
      </PieChart>
    </ResponsiveContainer>
  );
};

const PaymentTypeChart = ({ data, isLoading }: any) => {
  const COLORS = ["#3b82f6", "#16a34a", "#f59e0b", "#9333ea"];
  if (isLoading) return <div className="flex h-full items-center justify-center"><Skeleton className="h-48 w-48 rounded-full" /></div>;
  if (!data || data.length === 0) return <ChartEmptyState />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" outerRadius={80} fill="#8884d8" dataKey="value" label={(entry: any) => `${entry.name} (${entry.value})`}>
          {data.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

const TopProducts = ({ data, isLoading, formatCurrency }: any) => (
  <Card className="lg:col-span-2">
    <h3 className="text-lg font-semibold">Top Performing Products</h3>
    <div className="mt-4 flow-root">
      <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead>
              <tr>
                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold sm:pl-0">Product</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold">Units Sold</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {isLoading && [...Array(3)].map((_, i) => (
                <tr key={i}><td className="py-4 pl-4 pr-3 sm:pl-0"><Skeleton className="h-5 w-3/4" /></td><td className="px-3 py-4"><Skeleton className="h-5 w-1/2" /></td><td className="px-3 py-4"><Skeleton className="h-5 w-1/2" /></td></tr>
              ))}
              {!isLoading && data?.map((product: any) => (
                <tr key={product.name}>
                  <td className="py-4 pl-4 pr-3 text-sm font-medium sm:pl-0">{product.name}</td>
                  <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">{product.unitsSold}</td>
                  <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">{formatCurrency(product.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && (!data || data.length === 0) && <TableEmptyState message="No product sales in this period." />}
        </div>
      </div>
    </div>
  </Card>
);

const RecentSales = ({ data, isLoading, formatCurrency }: any) => {
  const statusColors: Record<string, string> = {
    paid: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400",
    debit: "bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-400",
    partial: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400",
    default: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  };
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Recent Sales</h3>
        <Link href="/sales" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-500">View All</Link>
      </div>
      <div className="mt-4 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead>
                <tr>
                  <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold sm:pl-0">Customer</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold">Amount</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold">Status</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {isLoading && [...Array(3)].map((_, i) => (
                  <tr key={i}><td className="py-4 pl-4 pr-3 sm:pl-0"><Skeleton className="h-5 w-3/4" /></td><td className="px-3 py-4"><Skeleton className="h-5 w-1/2" /></td><td className="px-3 py-4"><Skeleton className="h-5 w-1/2" /></td><td className="px-3 py-4"><Skeleton className="h-5 w-1/2" /></td></tr>
                ))}
                {!isLoading && data?.map((sale: any) => (
                  <tr key={sale.id}>
                    <td className="py-4 pl-4 pr-3 text-sm font-medium sm:pl-0">{sale.customerName}</td>
                    <td className="py-4 px-3 text-sm text-gray-500 dark:text-gray-400">{formatCurrency(sale.totalAmount)}</td>
                    <td className="py-4 px-3 text-sm">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[sale.status.toLowerCase()] || statusColors.default}`}>{sale.status}</span>
                    </td>
                    <td className="py-4 px-3 text-sm text-gray-500 dark:text-gray-400">{dayjs(sale.createdAt).format("MMM D, YYYY")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!isLoading && (!data || data.length === 0) && <TableEmptyState message="No sales found for this period." />}
          </div>
        </div>
      </div>
    </Card>
  );
};

const StockOverview = ({ data, isLoading }: any) => (
  <Card>
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold">Inventory Overview</h3>
      <Link href="/products" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-500">View Inventory</Link>
    </div>
    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Items running low or out of stock.</p>
    <ul className="mt-4 space-y-3">
      {isLoading && [...Array(3)].map((_, i) => (<li key={i} className="flex items-center justify-between"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-1/4" /></li>))}
      {!isLoading && data?.map((item: any) => (
        <li key={item.id} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {item.quantity === 0 ? <Box className="h-4 w-4 text-red-500" /> : <AlertTriangle className="h-4 w-4 text-orange-500" />}
            <span className="text-sm font-medium">{item.name}</span>
          </div>
          <span className={`text-sm font-semibold ${item.quantity === 0 ? "text-red-500" : "text-orange-500"}`}>{item.quantity} in stock</span>
        </li>
      ))}
      {!isLoading && (!data || data.length === 0) && (
        <li className="text-center text-sm text-gray-500 dark:text-gray-400">
          <CheckCircle className="mx-auto mb-2 h-8 w-8 text-green-500" />
          Stock levels are healthy!
        </li>
      )}
    </ul>
  </Card>
);

const ActivityFeed = ({ data, isLoading }: any) => (
  <Card>
    <h3 className="text-lg font-semibold">Activity Feed</h3>
    <ul className="mt-4 space-y-4">
      {isLoading && [...Array(3)].map((_, i) => (<li key={i} className="flex gap-3"><Skeleton className="h-8 w-8 flex-shrink-0 rounded-full" /><div className="w-full space-y-1.5"><Skeleton className="h-4 w-full" /><Skeleton className="h-3 w-1/2" /></div></li>))}
      {!isLoading && data?.map((activity: any) => (
        <li key={activity.id} className="flex gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700"><List className="h-4 w-4 text-gray-500 dark:text-gray-400" /></div>
          <div>
            <p className="text-sm">{activity.description}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{activity.userName} &middot; {dayjs(activity.timestamp).fromNow(true)} ago</p>
          </div>
        </li>
      ))}
      {!isLoading && (!data || data.length === 0) && <li className="text-center text-sm text-gray-500 dark:text-gray-400">No recent activity.</li>}
    </ul>
  </Card>
);

const PerformanceWidget = ({ data, isLoading }: any) => (
  <Card>
    <h3 className="text-lg font-semibold">Performance</h3>
    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Compared to the previous period.</p>
    <div className="mt-4 space-y-3">
      {isLoading ? (<><Skeleton className="h-10 w-full" /> <Skeleton className="h-10 w-full" /></>) : (
        <>
          <PerformanceItem title="Sales Growth" value={data?.salesChangePercent ?? 0} />
          <PerformanceItem title="Profit Growth" value={data?.profitChangePercent ?? 0} />
        </>
      )}
    </div>
  </Card>
);

const PerformanceItem = ({ title, value }: any) => {
  const isPositive = value >= 0;
  return (
    <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
      <span className="font-medium">{title}</span>
      <span className={`flex items-center text-base font-semibold ${isPositive ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500"}`}>
        {isPositive ? <ArrowUp className="mr-0.5 h-4 w-4" /> : <ArrowDown className="mr-0.5 h-4 w-4" />}
        {value.toFixed(1)}%
      </span>
    </div>
  );
};

const SmartInsight = ({ insight, isLoading }: any) => (
  <Card className="bg-blue-50 dark:bg-blue-900/20">
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50"><Info className="h-5 w-5 text-blue-600 dark:text-blue-400" /></div>
      <div>
        <h3 className="font-semibold text-blue-800 dark:text-blue-300">Smart Insight</h3>
        {isLoading ? <Skeleton className="mt-1.5 h-8 w-full" /> : <p className="mt-1 text-sm text-blue-700 dark:text-blue-400">{insight}</p>}
      </div>
    </div>
  </Card>
);

const DatePresetButtons = ({ activePreset, onPresetChange }: any) => {
  const filters = ["Today", "Yesterday", "This Week", "This Month", "This Year"];
  return (
    <div className="flex flex-wrap items-center rounded-lg bg-white p-1 shadow-sm dark:bg-gray-800">
      {filters.map((filter) => (
        <button key={filter} onClick={() => onPresetChange(filter)} className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${activePreset === filter ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"}`}>{filter}</button>
      ))}
    </div>
  );
};

// -----------------------------------------------------------------------------
// Modern Date Range Picker
// -----------------------------------------------------------------------------
function NewDateRangePicker({
  date,
  onApply,
  className,
}: {
  date: DateRange | undefined;
  onApply: (date: DateRange | undefined) => void;
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(date?.from || new Date());
  const [selectedDate, setSelectedDate] = useState<DateRange | undefined>(date);
  const [hoveredDate, setHoveredDate] = useState<Date | undefined>(undefined);
  
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  useEffect(() => {
    const checkScreenSize = () => setIsSmallScreen(window.innerWidth < 768);
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);
  const numberOfMonths = isSmallScreen ? 1 : 2;
  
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
  
  const displayedDate = date; 

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={isOpen} onOpenChange={(open) => { if (!open) handleCancel(); setIsOpen(open); }}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal shadow-sm bg-white dark:bg-gray-800 dark:border-gray-700",
              !displayedDate && "text-muted-foreground"
            )}
          >
            <CalendarIconLucide className="mr-2 h-4 w-4" />
            {displayedDate?.from ? (
              displayedDate.to ? (
                <>{format(displayedDate.from, "LLL dd, y")} - {format(displayedDate.to, "LLL dd, y")}</>
              ) : (
                format(displayedDate.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-white dark:bg-gray-800 border dark:border-gray-700" align="end">
          <div className="flex">
            {Array.from({ length: numberOfMonths }).map((_, i) => (
              <CalendarGrid
                key={i}
                month={add(currentMonth, { months: i })}
                selectedDate={selectedDate}
                setSelectedDate={setSelectedDate}
                hoveredDate={hoveredDate}
                setHoveredDate={setHoveredDate}
                onMonthChange={setCurrentMonth}
                showMonthNav={i === 0} 
              />
            ))}
          </div>
          <div className="flex justify-end gap-2 p-4 border-t dark:border-gray-700">
            <Button variant="ghost" size="sm" onClick={handleCancel}>Cancel</Button>
            <Button size="sm" className="bg-blue-600 text-white" onClick={handleApply}>Apply</Button>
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
    } else setSelectedDate({ from: day, to: undefined });
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold dark:text-white">{format(month, "MMMM yyyy")}</span>
        {showMonthNav && (
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onMonthChange(sub(month, { months: 1 }))}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onMonthChange(add(month, { months: 1 }))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map(day => <div key={day} className="text-center text-xs font-medium text-gray-500">{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1 mt-2" onMouseLeave={() => setHoveredDate(undefined)}>
        {days.map(day => {
          const isCurrentMonth = isSameMonth(day, month);
          const isSelectedStart = !!selectedDate?.from && isSameDay(day, selectedDate.from);
          const isSelectedEnd = !!selectedDate?.to && isSameDay(day, selectedDate.to);
          const isInRange = !!(selectedDate?.from && selectedDate?.to) && isAfter(day, selectedDate.from) && isBefore(day, selectedDate.to);
          const isHovering = !!(selectedDate?.from && !selectedDate.to && hoveredDate);
          const isHoverStart = isHovering && isBefore(hoveredDate!, selectedDate!.from!) ? hoveredDate : selectedDate?.from;
          const isHoverEnd = isHovering && isAfter(hoveredDate!, selectedDate!.from!) ? hoveredDate : selectedDate?.from;
          const isInHoverRange = isHovering && isAfter(day, isHoverStart!) && isBefore(day, isHoverEnd!);
          
          return (
            <button
              key={day.toString()} type="button" onClick={() => handleDateClick(day)} onMouseEnter={() => setHoveredDate(day)}
              className={cn(
                "h-8 w-8 flex items-center justify-center rounded-lg text-sm transition-colors",
                !isCurrentMonth && "text-gray-400 dark:text-gray-600",
                isCurrentMonth && "text-gray-800 dark:text-gray-200",
                isToday(day) && "font-bold text-blue-600",
                (isSelectedStart || isSelectedEnd) && "bg-blue-600 text-white hover:bg-blue-700",
                isInRange && "bg-blue-100 dark:bg-blue-900/50 rounded-none",
                isSelectedStart && "rounded-l-lg",
                isSelectedEnd && "rounded-r-lg",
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