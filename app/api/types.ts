// File: app/api/dashboard/types.ts

export interface DashboardSummary {
  // --- New Global KPIs ---
  totalBalance: number;       // All-time liquidity (Income + Sales - Expenses)
  totalStockValue: number;    // Capital tied in inventory (Qty * Cost)

  // --- Standard KPIs ---
  todaysSales: number;        // Combined (Sales + Manual) for selected period
  salesRevenue: number;       // PURE Product Sales Revenue
  manualIncome: number;       // Manual Income Entries
  totalIncomes: number;       // Combined Total (Sales + Manual)
  totalExpenses: number;
  netProfit: number;
  totalSalesCount: number;
  newDebtsAmount: number;     // New Debts for the period
  lowStockCount: number;
  totalProducts: number;

  // --- Liability/Asset KPIs ---
  outstandingInvoices: number; // Total unpaid from customers
  totalPayables: number;       // Total owed to suppliers
  cashBalance: number;         // Legacy field
  profitMargin: number;        // Percentage

  // --- Dynamic Account Balances ---
  accountBalances: { 
    name: string; 
    value: number; 
  }[];

  // --- Charts & Lists ---
  incomeExpenseTrend: { 
    date: string; 
    income: number; 
    expense: number; 
  }[];
  
  expenseBreakdown: { 
    name: string; 
    value: number; 
  }[];
  
  salesByPaymentType: { 
    name: string; 
    value: number; 
  }[];
  
  topSellingProducts: { 
    name: string; 
    unitsSold: number; 
    revenue: number; 
  }[];
  
  recentSales: {
    id: string;
    customerName: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }[];
  
  stockOverview: { 
    id: string; 
    name: string; 
    quantity: number; 
  }[];
  
  activityFeed: {
    id: string;
    description: string;
    userName: string;
    timestamp: string;
  }[];
  
  performanceComparison: {
    salesChangePercent: number;
    profitChangePercent: number;
  };
  
  smartInsight: string;
  timestamp: string;
}