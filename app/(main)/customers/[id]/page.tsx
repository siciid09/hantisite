// File: app/(main)/customers/[id]/page.tsx
"use client";

import React, { Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation"; 
import Link from "next/link";
import useSWR from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { auth } from "@/lib/firebaseConfig";
import dayjs from "dayjs";
import { cn } from "@/lib/utils";

// --- Modern Icons ---
import {
  Loader2, AlertOctagon, CreditCard, User, ArrowLeft, Phone, Mail, 
  MapPin, Receipt, TrendingUp, Calendar, AlertTriangle, FileText, BadgeDollarSign
} from "lucide-react";

// --- Modal Components ---
import { ViewSaleModal } from "@/app/(main)/sales/components"; 
// import { DebtDetailsModal } from "@/app/(main)/debts/components"; // <-- uncomment when ready

// -----------------------------------------------------------------------------
// 💰 API Fetcher & Formatters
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

const formatCurrency = (amount: number | undefined | null, currency: string): string => {
  if (amount == null) return "N/A";
  const style = ["USD", "EUR"].includes(currency) ? "currency" : "decimal";
  const options: Intl.NumberFormatOptions = {
    style,
    minimumFractionDigits: ["SLSH", "SOS", "BIRR"].includes(currency) ? 0 : 2,
    maximumFractionDigits: ["SLSH", "SOS", "BIRR"].includes(currency) ? 0 : 2,
  };
  if (style === "currency") {
    options.currency = currency;
    options.currencyDisplay = "symbol";
  }
  const formatted = new Intl.NumberFormat("en-US", options).format(amount);
  return style === "decimal" ? `${currency} ${formatted}` : formatted;
};

// -----------------------------------------------------------------------------
// 🎁 Suspense Wrapper
// -----------------------------------------------------------------------------
export default function CustomerDetailPageWrapper() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <CustomerDetailPage />
    </Suspense>
  );
}

// -----------------------------------------------------------------------------
// 📝 Main Detail Page Component
// -----------------------------------------------------------------------------
function CustomerDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { id } = useParams() as { id: string };

  const searchParams = useSearchParams();
  const saleIdToShow = searchParams.get("viewSale");
  const debtIdToShow = searchParams.get("viewDebt");

  const { data, error, isLoading } = useSWR(
    id && !authLoading && user ? `/api/customers/${id}` : null,
    fetcher
  );
  
  const closeModal = () => {
    router.push(`/customers/${id}`); 
  };
  
  const handlePrint = (sale: any) => {
     // import { generateInvoicePdf } from "@/lib/pdfService";
     // generateInvoicePdf(sale);
     console.log("Printing sale:", sale);
  };

  if (authLoading || isLoading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay error={error} />;
  if (!data || !data.customer) return <TableEmptyState icon={<User className="h-10 w-10 text-gray-400" />} title="Not Found" message="Customer record could not be found." />;

  const { customer, kpis, salesHistory, debitsHistory } = data;

  const renderKpiValue = (kpiObject: { [key: string]: number }) => {
    const entries = Object.entries(kpiObject || {});
    if (entries.length === 0) return <p className="text-2xl font-black text-gray-900 dark:text-white">0</p>;
    return (
      <div className="space-y-1">
        {entries.map(([currency, value]) => (
          <p key={currency} className="text-xl font-black tracking-tight text-gray-900 dark:text-white">
            {formatCurrency(value, currency)}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 pt-6 text-gray-900 dark:bg-[#0B0E14] dark:text-gray-100 md:p-8">
      <div className="mx-auto max-w-7xl">
        
        {/* --- Header Area --- */}
        <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/customers")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-500 shadow-sm transition-colors hover:bg-gray-100 hover:text-gray-900 dark:bg-gray-800/50 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                {customer.name}
              </h1>
              <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                Customer ID: <span className="uppercase">{customer.id.slice(0, 8)}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          
          {/* --- Top Row: Profile & KPIs --- */}
          <div className="grid gap-6 lg:grid-cols-12">
            
            {/* Contact Details Card */}
            <div className="lg:col-span-4">
              <Card className="h-full border-blue-100 bg-gradient-to-b from-white to-blue-50/30 dark:border-blue-900/20 dark:from-[#11151C] dark:to-blue-900/10">
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-2xl font-extrabold text-white shadow-lg shadow-blue-500/30 ring-4 ring-white dark:ring-gray-900">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile</h2>
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      Active Client
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <InfoItem icon={Phone} label="Phone Number" value={customer.phone || "No phone added"} />
                  <InfoItem icon={Mail} label="Email Address" value={customer.email || "No email added"} />
                  <InfoItem icon={MapPin} label="Physical Address" value={customer.address || "No address provided"} />
                </div>
              </Card>
            </div>

            {/* KPI Metrics */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-2 xl:grid-cols-4">
              <KpiCard title="Total Spent" icon={TrendingUp} color="text-green-500" bg="bg-green-500">
                {renderKpiValue(kpis.totalSpent)}
              </KpiCard>
              <KpiCard title="Outstanding Debt" icon={AlertOctagon} color="text-red-500" bg="bg-red-500">
                {renderKpiValue(kpis.totalOwed)}
              </KpiCard>
              <KpiCard title="Total Sales" icon={Receipt} color="text-blue-500" bg="bg-blue-500">
                <p className="text-2xl font-black text-gray-900 dark:text-white">{kpis.totalSales || 0}</p>
              </KpiCard>
              <KpiCard title="Pending Invoices" icon={CreditCard} color="text-orange-500" bg="bg-orange-500">
                <p className="text-2xl font-black text-gray-900 dark:text-white">{kpis.outstandingDebts || 0}</p>
              </KpiCard>
            </div>
          </div>

          {/* --- Bottom Row: Tables --- */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Section title="Recent Sales History" icon={FileText}>
              <SalesHistoryTable sales={salesHistory} customerId={id} />
            </Section>
            <Section title="Active & Past Debts" icon={BadgeDollarSign}>
              <DebitsHistoryTable debits={debitsHistory} customerId={id} />
            </Section>
          </div>
        </div>
        
        {/* --- MODAL RENDERING --- */}
        <Suspense fallback={null}>
          {saleIdToShow && (
            <SaleDetailModalWrapper
              saleId={saleIdToShow}
              onClose={closeModal}
              onPrint={handlePrint}
            />
          )}
        </Suspense>
        
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 🧩 Self-Fetching Modal Wrapper
// -----------------------------------------------------------------------------
function SaleDetailModalWrapper({ saleId, onClose, onPrint }: { saleId: string; onClose: () => void; onPrint: (sale: any) => void; }) {
  const { data, error, isLoading } = useSWR(`/api/sales/${saleId}`, fetcher);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
      </div>
    );
  }
  
  if (error || !data) {
    return (
       <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
         <div className="rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900 max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Error Loading Sale</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{error?.message || "Could not fetch details."}</p>
            <button onClick={onClose} className="mt-6 w-full rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700">Close</button>
         </div>
       </div>
    );
  }

  return (
    <ViewSaleModal
      isOpen={true}
      onClose={onClose}
      sale={data.sale || data} 
      onPrint={onPrint}
    />
  );
}

// -----------------------------------------------------------------------------
// 🧩 Reusable Modern Components
// -----------------------------------------------------------------------------

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800/60 dark:bg-[#11151C]", className)}>
    {children}
  </div>
);

const Section = ({ title, icon: Icon, children }: { title: string; icon?: React.ElementType; children: React.ReactNode }) => (
  <div className="flex flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm dark:border-gray-800/60 dark:bg-[#11151C]">
    <div className="flex items-center gap-3 border-b border-gray-100 bg-gray-50/50 px-6 py-5 dark:border-gray-800/60 dark:bg-gray-800/20">
      {Icon && <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30"><Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" /></div>}
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
    </div>
    <div className="p-0">{children}</div>
  </div>
);

const KpiCard = ({ title, icon: Icon, color, bg, children }: { title: string; icon: React.ElementType; color: string; bg: string; children: React.ReactNode }) => (
  <div className="flex flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-gray-800/60 dark:bg-[#11151C]">
    <div className="mb-4 flex items-center justify-between">
      <span className="text-sm font-bold text-gray-500 dark:text-gray-400">{title}</span>
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-opacity-10 dark:bg-opacity-20", bg)}>
        <Icon className={cn("h-5 w-5", color)} />
      </div>
    </div>
    <div className="mt-auto">{children}</div>
  </div>
);

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) => (
  <div className="flex items-start gap-3 rounded-2xl bg-white/50 p-4 ring-1 ring-gray-900/5 dark:bg-gray-800/30 dark:ring-white/5">
    <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
      <Icon className="h-4 w-4 text-gray-500 dark:text-gray-400" />
    </div>
    <div>
      <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">{label}</span>
      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{value}</p>
    </div>
  </div>
);

const LoadingSpinner = () => (
  <div className="flex min-h-[60vh] w-full items-center justify-center">
    <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
  </div>
);

const ErrorDisplay = ({ error }: { error: Error }) => (
  <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400 mt-8">
    <div className="flex items-center gap-3">
      <AlertTriangle className="h-6 w-6 flex-shrink-0" />
      <div>
        <h3 className="font-bold">Error Loading Data</h3>
        <p className="text-sm font-medium mt-1">{error.message}</p>
      </div>
    </div>
  </div>
);

const TableEmptyState = ({ icon, title, message }: { icon?: React.ReactNode, title?: string, message: string }) => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    {icon && (
      <div className="mb-4 rounded-full bg-gray-50 p-4 ring-8 ring-gray-50/50 dark:bg-gray-800/50 dark:ring-gray-800/20">
        {icon}
      </div>
    )}
    {title && <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{title}</h3>}
    <p className="max-w-sm text-sm font-medium text-gray-500 dark:text-gray-400">{message}</p>
  </div>
);

// -----------------------------------------------------------------------------
// 📊 Tables
// -----------------------------------------------------------------------------
const SalesHistoryTable = ({ sales, customerId }: { sales: any[]; customerId: string; }) => {
  if (!sales?.length) return <TableEmptyState icon={<Receipt className="h-8 w-8 text-gray-400" />} message="No sales history found for this customer." />;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/60">
        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
          <tr>
            <Th>Invoice ID</Th>
            <Th>Date</Th>
            <Th>Amount</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800/60 dark:bg-[#11151C]">
          {sales.map((sale) => (
            <tr key={sale.id} className="group transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/30">
              <Td>
                <Link 
                  href={`/customers/${customerId}?viewSale=${sale.id}`} 
                  scroll={false} 
                  className="font-bold text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {sale.invoiceId || `#${sale.id.slice(0,6).toUpperCase()}`}
                </Link>
              </Td>
              <Td>
                <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                  <Calendar className="h-3.5 w-3.5" />
                  {dayjs(sale.createdAt).format("DD MMM YYYY")}
                </div>
              </Td>
              <Td>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatCurrency(sale.totalAmount, sale.currency)}
                </span>
              </Td>
              <Td><StatusBadge status={sale.status} /></Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const DebitsHistoryTable = ({ debits, customerId }: { debits: any[]; customerId: string; }) => {
  if (!debits?.length) return <TableEmptyState icon={<CreditCard className="h-8 w-8 text-gray-400" />} message="No outstanding or past debts found." />;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800/60">
        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
          <tr>
            <Th>Description</Th>
            <Th>Date</Th>
            <Th>Amount Due</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800/60 dark:bg-[#11151C]">
          {debits.map((debt) => (
            <tr key={debt.id} className="group transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/30">
              <Td>
                <Link 
                  href={`/customers/${customerId}?viewDebt=${debt.id}`} 
                  scroll={false} 
                  className="font-bold text-gray-900 transition-colors hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                >
                  {debt.reason || "Debt Record"}
                </Link>
              </Td>
              <Td>
                <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                  <Calendar className="h-3.5 w-3.5" />
                  {dayjs(debt.createdAt).format("DD MMM YYYY")}
                </div>
              </Td>
              <Td>
                <span className="font-black text-red-600 dark:text-red-400">
                  {formatCurrency(debt.amountDue, debt.currency)}
                </span>
              </Td>
              <Td><StatusBadge status={debt.status} /></Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const Th = ({ children }: { children: React.ReactNode }) => (
  <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">
    {children}
  </th>
);
const Td = ({ children }: { children: React.ReactNode }) => (
  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-700 dark:text-gray-300">
    {children}
  </td>
);

const StatusBadge = ({ status }: { status: string }) => {
  const s = status?.toLowerCase() || "";
  const color =
    s === "paid" || s === "completed" || s === "cleared"
      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800"
      : s === "partial" || s === "pending"
      ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800"
      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800";
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide shadow-sm", color)}>
      {status || "Unknown"}
    </span>
  );
};