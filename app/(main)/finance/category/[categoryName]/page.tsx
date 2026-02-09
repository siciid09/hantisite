"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dayjs from "dayjs";
import { auth } from "@/lib/firebaseConfig"; // Ensure this path is correct
import { onAuthStateChanged } from "firebase/auth";
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- Types ---
interface Transaction {
  id: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  currency: string;
  description: string;
  category: string;
  date: string;
  paymentMethod?: string;
}

interface CategorySummary {
  totalIncome: number;
  totalExpense: number;
  netValue: number;
  count: number;
}

export default function CategoryDetailsPage({ params }: { params: Promise<{ categoryName: string }> }) {
  const resolvedParams = use(params);
  const rawCategoryName = decodeURIComponent(resolvedParams.categoryName);
  const categoryName = rawCategoryName.replace(/%20/g, " "); 

  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<CategorySummary>({ 
    totalIncome: 0, 
    totalExpense: 0, 
    netValue: 0, 
    count: 0 
  });
  const [filterDate, setFilterDate] = useState("ALL");

  useEffect(() => {
    let unsubscribe: any;

    const fetchData = async (user: any) => {
      setLoading(true);
      try {
        if (!user) {
            console.log("No user found, skipping fetch.");
            setLoading(false);
            return;
        }

        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };
        const encodedCat = encodeURIComponent(categoryName);
        
        // --- FIX 1: WIDER DATE RANGE ---
        // We set the end date to 2030 to catch your future transactions (e.g., 2026)
        const start = "2020-01-01"; 
        const end = "2030-12-31"; 
        
        console.log(`Fetching ${categoryName} from ${start} to ${end}`);

        // --- FIX 2: AUTHENTICATED FETCH ---
        const [incRes, expRes] = await Promise.all([
          fetch(`/api/incomes?category=${encodedCat}&startDate=${start}&endDate=${end}&limit=1000`, { headers }),
          fetch(`/api/expenses?category=${encodedCat}&startDate=${start}&endDate=${end}&limit=1000`, { headers })
        ]);

        if (!incRes.ok || !expRes.ok) {
            console.error("API Error:", incRes.status, expRes.status);
            throw new Error("Failed to fetch data");
        }

        const incData = await incRes.json();
        const expData = await expRes.json();

        // Debugging logs to see what comes back
        console.log("Incomes Found:", incData.incomesList?.length);
        console.log("Expenses Found:", expData.expensesList?.length);

        const incomes: Transaction[] = (incData.incomesList || []).map((i: any) => ({
          ...i,
          type: "INCOME",
          date: i.date || i.createdAt 
        }));

        const expenses: Transaction[] = (expData.expensesList || []).map((e: any) => ({
          ...e,
          type: "EXPENSE",
          date: e.date || e.createdAt
        }));

        const all = [...incomes, ...expenses].sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        setTransactions(all);
        calculateSummary(all);

      } catch (error) {
        console.error("Failed to fetch category data", error);
      } finally {
        setLoading(false);
      }
    };

    // --- FIX 3: WAIT FOR AUTH STATE ---
    // This ensures we never fetch before the user is confirmed logged in
    unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
            fetchData(user);
        } else {
            setLoading(false); // Stop loading if not logged in
        }
    });

    return () => {
        if (unsubscribe) unsubscribe();
    };
  }, [categoryName]);

  const calculateSummary = (data: Transaction[]) => {
    let inc = 0;
    let exp = 0;
    data.forEach(t => {
      if (t.type === "INCOME") inc += Number(t.amount);
      else exp += Number(t.amount);
    });
    setSummary({
      totalIncome: inc,
      totalExpense: exp,
      netValue: inc - exp,
      count: data.length
    });
  };

  const handleDelete = async (id: string, type: "INCOME" | "EXPENSE") => {
    if (!window.confirm("Are you sure? This will permanently delete this record.")) return;

    try {
      const user = auth.currentUser;
      const token = user ? await user.getIdToken() : "";
      const headers = { Authorization: `Bearer ${token}` };
      const endpoint = type === "INCOME" ? "/api/incomes" : "/api/expenses";
      
      const res = await fetch(`${endpoint}?id=${id}`, { method: "DELETE", headers });
      
      if (res.ok) {
        const updated = transactions.filter(t => t.id !== id);
        setTransactions(updated);
        calculateSummary(updated);
      } else {
        alert("Failed to delete.");
      }
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  // Filter Logic (Visual only)
  const filteredTransactions = transactions.filter(t => {
    if (filterDate === "ALL") return true;
    const date = dayjs(t.date);
    const now = dayjs();
    
    // Note: If you want to see 2026 data while today is 2025, 
    // "THIS_MONTH" will hide it because Feb 2026 != Feb 2025.
    // Use "ALL" to see future dates.
    if (filterDate === "THIS_MONTH") return date.isSame(now, 'month');
    if (filterDate === "LAST_MONTH") return date.isSame(now.subtract(1, 'month'), 'month');
    return true;
  });

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 dark:bg-gray-900 md:p-6">
      <div className="mb-8">
        <Link 
          href="/finance" 
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Finance Dashboard
        </Link>
        
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white capitalize">
              {categoryName}
            </h1>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Financial performance for this category
            </p>
          </div>
          
          <div className="flex items-center gap-2 rounded-lg bg-white p-1 shadow-sm dark:bg-gray-800">
            {["ALL", "THIS_MONTH", "LAST_MONTH"].map((f) => (
              <button
                key={f}
                onClick={() => setFilterDate(f)}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-md transition-all",
                  filterDate === f 
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" 
                    : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700"
                )}
              >
                {f.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-8">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Expenses</p>
              <h3 className="mt-2 text-2xl font-bold text-red-600">
                ${summary.totalExpense.toLocaleString()}
              </h3>
            </div>
            <div className="rounded-full bg-red-100 p-3 dark:bg-red-900/30">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Income</p>
              <h3 className="mt-2 text-2xl font-bold text-green-600">
                ${summary.totalIncome.toLocaleString()}
              </h3>
            </div>
            <div className="rounded-full bg-green-100 p-3 dark:bg-green-900/30">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Transaction Count</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-800 dark:text-white">
                {summary.count}
              </h3>
            </div>
            <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/30">
              <Wallet className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Detailed History</h2>
          <span className="text-sm text-gray-500">
            {filteredTransactions.length} records found
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Payment</th>
                <th className="px-6 py-3 text-right">Amount</th>
                <th className="px-6 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredTransactions.length === 0 ? (
                 <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Search className="h-10 w-10 text-gray-300 mb-2" />
                      <p>No transactions found. <br/><span className="text-xs">Try selecting 'ALL' if your date is in the future.</span></p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      {dayjs(item.date).format("MMM D, YYYY")}
                    </td>
                    <td className="px-6 py-4">{item.description || "No description"}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                        item.type === "INCOME" 
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                      )}>
                        {item.type === "INCOME" ? <ArrowDownLeft className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                        {item.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">{item.paymentMethod || "CASH"}</td>
                    <td className={cn(
                      "px-6 py-4 text-right font-bold",
                      item.type === "INCOME" ? "text-green-600" : "text-red-600"
                    )}>
                      {item.type === "INCOME" ? "+" : "-"}{item.amount.toLocaleString()} <span className="text-xs font-normal text-gray-500">{item.currency}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => handleDelete(item.id, item.type)} className="p-2 text-gray-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}