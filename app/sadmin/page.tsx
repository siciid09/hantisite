"use client";

import React, { useState, useEffect, FormEvent, useMemo } from 'react';
import GlobalCurrencyManager from '../components/GlobalCurrencyManager';
import TutorialManagement from '../components/TutorialManagement';
import UserManagement from '../components/UserManagement';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, firestore } from '@/lib/firebaseConfig';

// --- Icon Imports ---
import { 
  LayoutDashboard, Store, CreditCard, Megaphone, LifeBuoy, LogOut,
  ChevronLeft, X, Trash2,MessageSquare, Send, Loader2, Check, User, DollarSign,
  Package, ArrowRight, Send as SendIcon, Search, Calendar, CheckSquare, Square,
  MoreHorizontal, Menu, RefreshCw, Lock, BookOpen, Users
} from 'lucide-react';

// --- Helper Functions ---
const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};
const formatDate = (dateString?: string | null) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  // FIX: Check if the date is valid before converting
  if (isNaN(date.getTime())) return ""; 
  return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD for input
};
const formatDateTime = (dateString?: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString(undefined, {
      dateStyle: 'short',
      timeStyle: 'short',
    });
};

// --- API Helper ---
async function sadminFetch(path: string, options: RequestInit = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  
  const token = await user.getIdToken();
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(`/api/sadmin${path}`, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `HTTP error! status: ${response.status}`);
  return data;
}

// =============================================================================
// 1. LOGIN COMPONENT
// =============================================================================
// --- PREMIUM ANIMATED BACKGROUND FOR SUPER ADMIN ---
const SAdminAnimatedSidebar = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <style>{`
        @keyframes slowPan {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes floatUp {
          0% { transform: translateY(120vh) scale(0.5); opacity: 0; }
          20% { opacity: 0.15; }
          80% { opacity: 0.1; }
          100% { transform: translateY(-20vh) scale(1.5); opacity: 0; }
        }
        .premium-sadmin-bg {
          background: linear-gradient(-45deg, #0f172a, #1e3a8a, #4338ca, #1e1b4b);
          background-size: 400% 400%;
          animation: slowPan 20s ease infinite;
        }
        .glass-orb {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.05));
          box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.2);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          animation: floatUp 15s infinite linear;
        }
      `}</style>
      <div className="absolute inset-0 premium-sadmin-bg" />
      {[...Array(8)].map((_, i) => {
        const size = Math.random() * 100 + 40; 
        const left = Math.random() * 100; 
        const duration = Math.random() * 12 + 12; 
        const delay = Math.random() * -20; 
        return (
          <div
            key={i}
            className="glass-orb"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${left}%`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
      <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px]" />
    </div>
  );
};

// --- UPDATED MODERN SUPER ADMIN LOGIN ---
function SAdminLogin({ onLoginSuccess, setError, error }: {
  onLoginSuccess: (user: FirebaseUser) => void;
  setError: (err: string | null) => void;
  error: string | null;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(firestore, 'users', userCredential.user.uid));
      
      if (userDoc.exists() && userDoc.data().role === 'sadmin') {
        userCredential.user.getIdToken().then(token => {
          fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken: token }),
          });
        });
        onLoginSuccess(userCredential.user);
      } else {
        await signOut(auth);
        setError("Access Denied. You do not have Super Admin privileges.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to log in.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 grid md:grid-cols-2 w-full">
      
      {/* LEFT BRANDING SIDE */}
      <div className="hidden md:flex flex-col justify-between p-12 text-white relative overflow-hidden">
        <SAdminAnimatedSidebar />
        
        <div className="relative z-10 flex items-center space-x-3">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg p-1">
            <LayoutDashboard className="w-8 h-8 text-blue-900" />
          </div>
          <span className="text-3xl font-bold text-white tracking-tight">HantiKaab Control</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight mb-6">Super Admin Portal</h1>
          <p className="text-lg text-blue-100 font-medium">
            Global system architecture configurations, ecosystem analytics, and enterprise tenant orchestration.
          </p>
        </div>
        <div className="relative z-10 text-sm text-blue-200 font-medium">
          © {new Date().getFullYear()} HantiKaab. System Control Panel.
        </div>
      </div>

      {/* RIGHT FORM SIDE */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white dark:bg-gray-900 relative overflow-y-auto">
        <div className="max-w-[420px] w-full space-y-8 my-auto animate-in fade-in zoom-in-95 duration-300">
          
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">System Verification</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">Provide root level authentication keys</p>
          </div>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl text-sm mb-6">
              <User className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleLogin}>
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">Root Identifier</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="email" 
                  required 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sadmin@email.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">Access Token / Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="password" 
                  required 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-[0_0_20px_rgba(37,99,235,0.2)] hover:shadow-[0_0_25px_rgba(37,99,235,0.4)] transition-all font-bold disabled:opacity-70 mt-2 active:scale-[0.98]"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Authenticate Infrastructure'}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
// =============================================================================
// 2. MAIN PAGE LAYOUT & TABS
// =============================================================================
const navItems = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { key: 'storeManagement', label: 'Store Management', icon: <Store className="w-5 h-5" /> },
  { key: 'users', label: 'User Administration', icon: <Users className="w-5 h-5" /> },
  { key: 'tutorials', label: 'Tutorials & Guides', icon: <BookOpen className="w-5 h-5" /> },
  { key: 'payments', label: 'Payments', icon: <CreditCard className="w-5 h-5" /> },
  { key: 'notifications', label: 'Notifications', icon: <Megaphone className="w-5 h-5" /> },
  { key: 'support', label: 'Support', icon: <LifeBuoy className="w-5 h-5" /> },
];

export default function SuperAdminPage() {
  const [sadmin, setSadmin] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState('dashboard');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // <-- NEW Mobile State

  // <-- NEW: Read from URL on initial load -->
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view')) setView(params.get('view')!);
      if (params.get('storeId')) setSelectedStoreId(params.get('storeId')!);
    }
  }, []);

  // <-- NEW: Update URL whenever tab or store changes -->
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('view', view);
      if (selectedStoreId) params.set('storeId', selectedStoreId);
      else params.delete('storeId');
      window.history.pushState(null, '', `?${params.toString()}`);
    }
  }, [view, selectedStoreId]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(firestore, 'users', user.uid));
          if (userDoc.exists() && userDoc.data().role === 'sadmin') {
            setSadmin(user);
          } else {
            await signOut(auth); setError("Access Denied."); setSadmin(null);
          }
        } catch (err) {
          await signOut(auth); setSadmin(null);
        }
      } else {
        setSadmin(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);
  
  const handleLogout = async () => {
    await signOut(auth);
    await fetch('/api/auth/session', { method: 'DELETE' });
    setSadmin(null);
    setView('dashboard');
  };

  if (loading) {
    return <div className="flex h-screen w-full items-center justify-center dark:bg-gray-900"><Loader2 className="h-10 w-10 animate-spin dark:text-white"/></div>;
  }

  if (!sadmin) {
    return <SAdminLogin onLoginSuccess={setSadmin} setError={setError} error={error} />;
  }
  
  const renderView = () => {
    switch (view) {
      case 'dashboard': return <ViewDashboard />;
      case 'storeManagement': return <ViewStoreManagement setView={setView} setSelectedStoreId={setSelectedStoreId} />;
      case 'fullStoreView': return <ViewFullStore storeId={selectedStoreId} setView={setView} />;
      case 'users': return <UserManagement />;
      case 'tutorials': return <TutorialManagement />;
      case 'payments': return <ViewPayments />;
      case 'notifications': return <ViewNotifications />;
      case 'support': return <ViewSupport />;
      default: return <ViewDashboard />;
    }
  };

 return (
    <div className="flex h-screen w-full bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden relative">
      
      {/* Mobile Dark Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity" 
          onClick={() => setIsMobileMenuOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <nav className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 flex flex-col flex-shrink-0 border-r dark:border-gray-700 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
        <div className="p-4 text-2xl font-bold border-b dark:border-gray-700 flex justify-between items-center">
          <span>S-Admin</span>
          <button className="md:hidden p-1 text-gray-500 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`flex items-center space-x-3 p-3 w-full text-left rounded-lg ${
                view === item.key 
                ? 'bg-blue-600 text-white' 
                : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
             onClick={() => { setView(item.key); setSelectedStoreId(''); setIsMobileMenuOpen(false); }}
            >
              {item.icon} <span>{item.label}</span>
            </button>
          ))}
        </div>
        <div className="p-2 border-t dark:border-gray-700">
          <button className="flex items-center space-x-3 p-3 w-full text-left rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" onClick={handleLogout}>
            <LogOut className="w-5 h-5" /> <span>Logout</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto w-full md:w-auto">
        <header className="bg-white dark:bg-gray-800 p-4 border-b dark:border-gray-700 flex justify-between items-center sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 active:scale-95" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold capitalize truncate">{view.replace(/([A-Z])/g, ' $1')}</h1>
          </div>
          <div className="truncate max-w-[150px] sm:max-w-none text-sm sm:text-base opacity-80">Welcome, {sadmin.email}</div>
        </header>
        
        <div className="p-4 md:p-6 lg:p-8 flex-1">
          {renderView()}
        </div>
      </main>
    </div>
  );
}

// --- Loading & Error Components ---
function FullPageLoader() {
  return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin"/></div>;
}
function ErrorDisplay({ message }: { message: string }) {
  return <div className="p-4 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg">{message}</div>;
}

// --- Reusable Card & Table ---
function Card({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return <div className={`bg-white dark:bg-gray-800 rounded-lg shadow ${className}`}>{children}</div>;
}
function CardHeader({ title, children }: { title: string, children?: React.ReactNode }) {
  return (
    <div className="p-4 sm:p-6 border-b dark:border-gray-700 flex justify-between items-center">
      <h3 className="text-xl font-semibold">{title}</h3>
      <div>{children}</div>
    </div>
  );
}
function CardContent({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return <div className={`p-4 sm:p-6 ${className}`}>{children}</div>;
}
function TableWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border dark:border-gray-700">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        {children}
      </table>
    </div>
  );
}
function TableTh({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return <th className={`px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider ${className}`}>{children}</th>;
}
function TableTd({ children, className = "", ...props }: React.TdHTMLAttributes<HTMLTableDataCellElement>) {
  return (
    <td 
      className={`px-6 py-4 whitespace-nowrap text-sm ${className}`} 
      {...props}
    >
      {children}
    </td>
  );
}

// =============================================================================
// 3. PAGE COMPONENTS
// =============================================================================

// --- 匠 View: Dashboard ---
function ViewDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCurrencies, setShowCurrencies] = useState(false);

  useEffect(() => {
    sadminFetch('?action=getDashboardStats')
      .then(data => setStats(data.stats))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <FullPageLoader />;
  if (error) return <ErrorDisplay message={error} />;

  const statItems = [
    { title: "Total Stores", value: stats?.totalStores || 0, icon: <Store className="text-blue-500" /> },
    { title: "Active Stores", value: stats?.activeStores || 0, icon: <Check className="text-green-500" /> },
    { title: "Total Revenue", value: formatCurrency(stats?.totalRevenue || 0), icon: <DollarSign className="text-yellow-500" /> },
    { title: "Pending Tickets", value: stats?.pendingTickets || 0, icon: <LifeBuoy className="text-red-500" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statItems.map(item => (
          <Card key={item.title}>
            <CardContent className="flex items-center space-x-4">
              <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-full">{item.icon}</div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{item.title}</p>
                <p className="text-2xl font-bold">{item.value}</p>
              </div>
            </CardContent>
          </Card>
       ))}
      </div>

      {/* --- NEW SYSTEM SETTINGS SECTION & CARD --- */}
      <div className="mt-8">
        <h2 className="text-lg font-bold mb-4 dark:text-white">System Configuration</h2>
        <div 
          onClick={() => setShowCurrencies(true)} 
          className="cursor-pointer bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm hover:shadow-md hover:border-blue-500 border border-gray-200 dark:border-gray-700 transition-all flex items-center gap-4 max-w-sm"
        >
           <div className="p-3 bg-green-50 dark:bg-green-900/30 text-green-600 rounded-lg">
             <DollarSign className="w-6 h-6" />
           </div>
           <div>
             <h3 className="font-bold text-gray-900 dark:text-white">Global Currencies</h3>
             <p className="text-xs text-gray-500">Manage master currency list</p>
           </div>
        </div>
      </div>

      {/* --- POP-UP MODAL FOR CURRENCIES --- */}
      {showCurrencies && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative">
            {/* Close Button */}
            <button 
              onClick={() => setShowCurrencies(false)} 
              className="absolute top-4 right-4 z-10 p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 rounded-full text-gray-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* The Component we built earlier */}
            <GlobalCurrencyManager />
          </div>
        </div>
      )}

    </div>
  );
}

// --- 宵 View: Store Management (UPDATED) ---
function ViewStoreManagement({ setSelectedStoreId, setView }: {
  setSelectedStoreId: (id: string) => void;
  setView: (view: string) => void;
}) {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Bulk Action State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [updatingId, setUpdatingId] = useState<string | null>(null); // To show spinner on specific row
  // --- NEW: Search & Sort State ---
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "expiryDate" | "status" | "plan">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // --- NEW: Filter and Sort Logic ---
  const filteredAndSortedStores = useMemo(() => {
    // 1. Filter by Search Term
    let processedStores = stores.filter(store => {
      const term = searchTerm.toLowerCase();
      return (
        (store.name && store.name.toLowerCase().includes(term)) ||
        (store.ownerEmail && store.ownerEmail.toLowerCase().includes(term)) ||
        (store.id && store.id.toLowerCase().includes(term))
      );
    });

    // 2. Sort the Filtered Results
    processedStores.sort((a, b) => {
      let valA = a[sortBy] || "";
      let valB = b[sortBy] || "";

      if (sortBy === "expiryDate") {
        valA = valA ? new Date(valA).getTime() : 0;
        valB = valB ? new Date(valB).getTime() : 0;
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return processedStores;
  }, [stores, searchTerm, sortBy, sortOrder]);
  const fetchStores = () => {
    setLoading(true);
    sadminFetch('?action=getAllStores')
      .then(data => setStores(data.stores))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStores();
  }, []);

  // --- Inline Update Handlers ---
  const handleInlineUpdate = async (storeId: string, action: string, data: any) => {
    setUpdatingId(storeId);
    try {
      await sadminFetch('', {
        method: 'PUT',
        body: JSON.stringify({ action, data: { storeId, ...data } })
      });
      // Update local state without refetching for speed
      setStores(prev => prev.map(s => {
         if (s.id !== storeId) return s;
         if (action === 'changePlan') return { ...s, plan: data.newPlan };
         if (action === 'updateStoreStatus') return { ...s, status: data.status };
         if (action === 'updateExpiryDate') return { ...s, expiryDate: data.newExpiryDate };
         return s;
      }));
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // --- Bulk Selection Handlers ---
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredAndSortedStores.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredAndSortedStores.map(s => s.id)));
    }
  };
  const toggleSelectOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkAction = async (actionType: 'status' | 'plan' | 'expiry' | 'delete', value?: string) => {
    if (!window.confirm(`Apply to ${selectedIds.size} stores?`)) return;
    setLoading(true);
    
    try {
      const promises = Array.from(selectedIds).map(id => {
        if (actionType === 'delete') {
            return sadminFetch(`?action=deleteStore&id=${id}`, { method: 'DELETE' });
        }
        
        let action = '';
        let data: any = { storeId: id };

        if (actionType === 'status') { action = 'updateStoreStatus'; data.status = value; }
        if (actionType === 'plan') { action = 'changePlan'; data.newPlan = value; }
        if (actionType === 'expiry') { action = 'updateExpiryDate'; data.newExpiryDate = new Date(value!).toISOString(); }

        return sadminFetch('', { method: 'PUT', body: JSON.stringify({ action, data }) });
      });

      await Promise.all(promises);
      fetchStores();
      setSelectedIds(new Set()); // Clear selection
    } catch (err: any) {
      alert(`Bulk action failed: ${err.message}`);
      setLoading(false);
    }
  };

  if (loading && stores.length === 0) return <FullPageLoader />;
  if (error) return <ErrorDisplay message={error} />;

  return (
    <div className="space-y-4">
      {/* --- BULK ACTION BAR --- */}
      {selectedIds.size > 0 && (
        <div className="p-4 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg flex flex-wrap items-center gap-4 transition-all animate-in slide-in-from-top-2">
          <span className="font-bold text-blue-800 dark:text-blue-200">{selectedIds.size} Selected</span>
          <div className="h-6 w-px bg-blue-200 dark:bg-blue-700 mx-2 hidden md:block"></div>
          
          <select 
            className="px-3 py-1.5 text-sm border rounded bg-white dark:bg-gray-800 dark:border-gray-600"
            onChange={(e) => { if(e.target.value) handleBulkAction('status', e.target.value); e.target.value = ''; }}
          >
            <option value="">Set Status...</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="closed">Closed</option>
          </select>

          <select 
            className="px-3 py-1.5 text-sm border rounded bg-white dark:bg-gray-800 dark:border-gray-600"
            onChange={(e) => { if(e.target.value) handleBulkAction('plan', e.target.value); e.target.value = ''; }}
          >
            <option value="">Set Plan...</option>
            <option value="trial">Trial</option>
            <option value="basic">Basic</option>
            <option value="standard">standard</option>
            <option value="business">Business</option>
          </select>
          
          <div className="flex items-center gap-2">
            <span className="text-sm">Set Expiry:</span>
            <input 
              type="date" 
              className="px-3 py-1.5 text-sm border rounded bg-white dark:bg-gray-800 dark:border-gray-600"
              onChange={(e) => { if(e.target.value) handleBulkAction('expiry', e.target.value); }}
            />
          </div>

          <button 
            onClick={() => handleBulkAction('delete')}
            className="ml-auto px-4 py-1.5 bg-red-600 text-white text-sm rounded hover:bg-red-700 flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" /> Delete Selected
          </button>
        </div>
      )}

      <Card>
       <div className="p-4 sm:p-6 border-b dark:border-gray-700 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <h3 className="text-xl font-semibold">Store Management</h3>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search name, number, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
              />
            </div>

            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [by, order] = e.target.value.split('-');
                setSortBy(by as any);
                setSortOrder(order as any);
              }}
              className="px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="expiryDate-asc">Expiry (Earliest)</option>
              <option value="expiryDate-desc">Expiry (Latest)</option>
              <option value="plan-asc">Plan (A-Z)</option>
              <option value="status-asc">Status (Active First)</option>
            </select>

            <button onClick={fetchStores} className="p-2 hover:bg-gray-100 rounded-full dark:hover:bg-gray-700 transition-colors">
              <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-300"/>
            </button>
          </div>
        </div>
        <TableWrapper>
          <thead>
            <tr>
              <TableTh className="w-10 text-center">
                <input 
                  type="checkbox" 
                 checked={selectedIds.size === filteredAndSortedStores.length && filteredAndSortedStores.length > 0}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
              </TableTh>
              <TableTh>Store Info</TableTh>
              <TableTh>Plan</TableTh>
              <TableTh>Status</TableTh>
              <TableTh>Expiry Date</TableTh>
              <TableTh>Actions</TableTh>
            </tr>
          </thead>
         <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredAndSortedStores.map((store) => (
              <tr key={store.id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${selectedIds.has(store.id) ? "bg-blue-50 dark:bg-blue-900/10" : ""}`}>
                
                {/* Checkbox */}
                <TableTd className="text-center w-10">
                  <input 
                    type="checkbox" 
                    checked={selectedIds.has(store.id)} 
                    onChange={() => toggleSelectOne(store.id)}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                </TableTd>

                {/* Modern Store Info (Avatar + Name) */}
                <TableTd>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-400 text-white font-bold shadow-sm">
                      {store.name ? store.name.charAt(0).toUpperCase() : 'S'}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white text-base">{store.name}</div>
                      <div className="text-xs text-gray-500">{store.ownerEmail}</div>
                    </div>
                  </div>
                </TableTd>

                {/* Modern Plan Dropdown (Hidden select with custom visual) */}
                <TableTd>
                  {updatingId === store.id ? <Loader2 className="w-4 h-4 animate-spin text-blue-600" /> : (
                    <span className="relative inline-flex items-center rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-gray-700 shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:border-blue-400 transition-colors cursor-pointer">
                      <select
                        value={store.plan || 'trial'}
                        onChange={(e) => handleInlineUpdate(store.id, 'changePlan', { newPlan: e.target.value })}
                        className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                      >
                        <option value="trial">Trial</option>
                        <option value="basic">Basic</option>
                        <option value="standard">standard</option>
                        <option value="business">Business</option>
                      </select>
                      <span className={`mr-1.5 h-2 w-2 rounded-full ${store.plan === 'business' ? 'bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.8)]' : store.plan === 'standard' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]' : store.plan === 'basic' ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]' : 'bg-gray-400'}`}></span>
                      {store.plan || 'Trial'}
                    </span>
                  )}
                </TableTd>

                {/* Modern Status Toggle Switch */}
                <TableTd>
                  <button
                    onClick={() => handleInlineUpdate(store.id, 'updateStoreStatus', { status: store.status === 'active' ? 'suspended' : 'active' })}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none shadow-inner ${store.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`}
                    title={store.status === 'active' ? 'Active (Click to Suspend)' : 'Suspended (Click to Activate)'}
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${store.status === 'active' ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </TableTd>

                {/* Modern Expiry Progress Bar (Clickable) */}
                <TableTd className="w-48">
                  <div className="flex flex-col gap-1 relative group cursor-pointer" title="Click to change expiry date">
                    <input
                      type="date"
                      value={formatDate(store.expiryDate)}
                      onChange={(e) => handleInlineUpdate(store.id, 'updateExpiryDate', { newExpiryDate: new Date(e.target.value).toISOString() })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="flex justify-between text-xs font-bold text-gray-500 dark:text-gray-400">
                      <span>{(() => {
                        if (!store.expiryDate) return "No Expiry";
                        const daysLeft = Math.ceil((new Date(store.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                        return daysLeft > 0 ? `${daysLeft} Days Left` : "Expired";
                      })()}</span>
                      <span className="text-[10px] uppercase font-semibold opacity-70">{formatDate(store.expiryDate)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700 shadow-inner">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          (() => {
                            if (!store.expiryDate) return "bg-gray-400 w-0";
                            const daysLeft = Math.ceil((new Date(store.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                            if (daysLeft > 14) return "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]";
                            if (daysLeft > 3) return "bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.5)]";
                            return "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]";
                          })()
                        }`} 
                        style={{ 
                          width: `${(() => {
                            if (!store.expiryDate) return 0;
                            const daysLeft = Math.ceil((new Date(store.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                            return Math.min(Math.max((daysLeft / 30) * 100, 5), 100); // Scales relative to 30 days
                          })()}%` 
                        }} 
                      />
                    </div>
                  </div>
                </TableTd>

                {/* View Button */}
               {/* View Button & WhatsApp Win-Back */}
                <TableTd className="text-right">
                  <div className="flex justify-end gap-1 items-center">
                    <a 
                      href={`https://wa.me/${(store.ownerEmail || '').replace(/\D/g, '')}?text=${encodeURIComponent(`Salaamu calaykum! 👋\n\nWaxaan aragnay in ganacsigaaga uu iska diiwaangeliyay nidaamka HantiKaab.online, balse waqtigii tijaabada (Trial) uu idinka dhacay. 😔\n\nAad baan u jecelnay inaad nala macaamishaan, waxaana tabnay isku-xirkeena! ❤️\n\nSi aan idin farxad gelino, waxaan idiinku soo laabanay Qiimo Dhimis 30% ah (30% Discount) si aad dib ugu bilowdaan adeegsiga HantiKaab. 🚀\n\nMa jeceshahay inaan dib idinku furno ciwaankaaga oo aad ka faa'iideysataan qiimo dhimistaan?`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#25D366] hover:text-[#1ebe57] p-2 rounded-full hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                      title="Send 30% Win-Back Offer via WhatsApp"
                    >
                      <MessageSquare className="w-5 h-5" />
                    </a>
                    <button 
                      onClick={() => { setSelectedStoreId(store.id); setView('fullStoreView'); }} 
                      className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                      title="View Full Details"
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                </div>
                </TableTd>

              </tr>
            ))}

            {filteredAndSortedStores.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  No stores found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </TableWrapper>
      </Card>
    </div>
  );
}

// --- 小 View: Full Store Details ---

// --- 小 View: Full Store Details ---
function ViewFullStore({ storeId, setView }: {
  storeId: string;
  setView: (view: string) => void;
}) {
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newExpiry, setNewExpiry] = useState('');
  const [newPlan, setNewPlan] = useState('');

  useEffect(() => {
    if (!storeId) return;
    setLoading(true);
    sadminFetch(`?action=getStoreDetails&storeId=${storeId}`)
      .then(data => {
        setStore(data.store);
        setNewExpiry(data.store.expiryDate ? data.store.expiryDate.split('T')[0] : '');
        setNewPlan(data.store.plan || '');
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [storeId]);
  
  const handleUpdate = (action: string, data: any) => {
    sadminFetch('', {
        method: 'PUT',
        body: JSON.stringify({ action, data: { storeId, ...data } })
    }).then(() => alert('Store updated!'))
      .catch(err => alert(`Error: ${err.message}`));
  };
  
  const handleDeleteStore = () => {
    if (!window.confirm(`!!! DESTRUCTIVE ACTION !!!\nAre you sure you want to delete store: ${store.name} (${store.id})?`)) return;
    
    sadminFetch(`?action=deleteStore&id=${storeId}`, { method: 'DELETE' })
      .then(() => {
        alert('Store deleted successfully.');
        setView('storeManagement');
      })
      .catch(err => alert(`Failed to delete store: ${err.message}`));
  };

  if (loading) return <FullPageLoader />;
  if (error) return <ErrorDisplay message={error} />;
  if (!store) return <p>Store not found.</p>;

  const statItems = [
    { title: "Total Sales", value: store.activity.totalSales, icon: <DollarSign /> },
    { title: "Total Products", value: store.activity.totalProducts, icon: <Package /> },
    { title: "Total Users", value: store.users.length, icon: <User /> },
  ];

  return (
    <div className="space-y-6">
      <button onClick={() => setView('storeManagement')} className="text-blue-500 mb-4 flex items-center text-sm font-medium">
        <ChevronLeft className="w-4 h-4 mr-1" /> Back to all stores
      </button>

      <Card>
        <CardHeader title={store.name}>
          <span className={`px-2 py-1 rounded-full text-sm font-medium ${
            store.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>{store.status}</span>
        </CardHeader>
        <CardContent>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <p><strong>Owner:</strong> {store.ownerName}</p>
              <p><strong>Contact:</strong> {store.ownerEmail}</p>
              <p><strong>Store ID:</strong> <span className="font-mono text-sm">{store.id}</span></p>
              <p><strong>Business Type:</strong> <span className="capitalize font-medium text-blue-600 dark:text-blue-400">{store.type || store.category || store.businessType || "Not Specified"}</span></p>
              
              {/* WhatsApp Win-Back Marketing Button */}
              <div className="pt-3">
                <a 
                  href={`https://wa.me/${(store.ownerEmail || '').replace(/\D/g, '')}?text=${encodeURIComponent(`Salaamu calaykum! 👋\n\nWaxaan aragnay in ganacsigiinu uu is ka diiwaangeliyay nidaamka HantiKaab.online, balse waqtigii tijaabada (Trial) uu idinka dhacay. 😔\n\nAad baan u jecelnay inaad nala macaamishaan, waxaana tabnay isku-xirkeena! ❤️\n\nSi aan idin farxad gelino, waxaan idiinku soo laabanay Qiimo Dhimis 30% ah (30% Discount) si aad dib ugu bilowdaan adeegsiga HantiKaab. 🚀\n\nMa jeceshahay inaan dib idinku furno ciwaankiina oo aad ka faa'iideysataan qiimo dhimistan?`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#25D366] text-white rounded-lg text-sm font-bold shadow-lg shadow-green-500/30 hover:bg-[#1ebe57] transition-all hover:scale-105 active:scale-95"
                >
                  <MessageSquare className="w-4 h-4 fill-current" />
                  Send 30% Discount Offer 🚀
                </a>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {statItems.map(item => (
                <div key={item.title} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                  {item.icon}
                  <p className="text-xl font-bold">{item.value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader title="Admin Actions" />
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium">Set Expiry Date</label>
            <input 
                type="date" 
                value={newExpiry}
                onChange={(e) => setNewExpiry(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
            />
            <button onClick={() => handleUpdate('updateExpiryDate', { newExpiryDate: new Date(newExpiry).toISOString() })} className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">Update Expiry</button>
          </div>
         <div className="space-y-2">
            <label className="block text-sm font-medium">Change Plan</label>
            <select 
              value={newPlan}
              onChange={(e) => setNewPlan(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 capitalize"
            >
              <option value="trial">Trial</option>
              <option value="basic">Basic</option>
              <option value="standard">standard</option>
              <option value="business">Business</option>
            </select>
            <button onClick={() => handleUpdate('changePlan', { newPlan })} className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">Update Plan</button>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-red-600">Danger Zone</label>
             <button onClick={handleDeleteStore} className="w-full px-4 py-2 bg-red-600 text-white rounded-lg text-sm">Delete This Store</button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// --- 諜 View: Payments ---
function ViewPayments() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    sadminFetch('?action=getPayments')
      .then(data => setPayments(data.payments))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <FullPageLoader />;
  if (error) return <ErrorDisplay message={error} />;

  return (
    <Card>
      <CardHeader title="Payments & Subscriptions" />
      <TableWrapper>
        <thead>
          <tr>
            <TableTh>Date</TableTh>
            <TableTh>Store ID</TableTh>
            <TableTh>Amount</TableTh>
            <TableTh>Plan</TableTh>
            <TableTh>Method</TableTh>
            <TableTh>Status</TableTh>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {payments.length === 0 ? (
            <tr><TableTd colSpan={6} className="text-center text-gray-500">No payments found.</TableTd></tr>
          ) : (
            payments.map((p) => (
              <tr key={p.id}>
                <TableTd>{formatDate(p.createdAt)}</TableTd>
                <TableTd>{p.storeId}</TableTd>
                <TableTd>{formatCurrency(p.amount, p.currency)}</TableTd>
                <TableTd>{p.planId || 'N/A'}</TableTd>
                <TableTd>{p.method || 'N/A'}</TableTd>
                <TableTd><span className="px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs">{p.status}</span></TableTd>
              </tr>
            ))
          )}
        </tbody>
      </TableWrapper>
    </Card>
  );
}

// --- 討 View: Notifications ---
function ViewNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetchNotifications = () => {
    sadminFetch('?action=getNotifications')
      .then(data => setNotifications(data.notifications))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };
  
  useEffect(() => {
    fetchNotifications();
    sadminFetch('?action=getAllStores').then(data => setStores(data.stores));
  }, []);

  const handleDelete = (id: string) => {
    if (!window.confirm("Delete this notification?")) return;
    sadminFetch(`?action=deleteNotification&id=${id}`, { method: 'DELETE' })
      .then(() => fetchNotifications())
      .catch(err => alert(`Error: ${err.message}`));
  };

  if (loading && notifications.length === 0) return <FullPageLoader />;
  if (error) return <ErrorDisplay message={error} />;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Send Notification">
          <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">
            Create New
          </button>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Create a new notification to send to all or specific stores. 
            This saves to the database. True push notifications (FCM) require a separate setup.
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader title="Sent Notifications" />
        <TableWrapper>
          <thead><tr>
            <TableTh>Title</TableTh>
            <TableTh>Target</TableTh>
            <TableTh>Date</TableTh>
            <TableTh>Actions</TableTh>
          </tr></thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {notifications.map((item) => (
              <tr key={item.id}>
                <TableTd className="font-medium">{item.title}</TableTd>
                <TableTd>{item.targetType === 'all' ? 'All Stores' : `${item.targetStores.length} stores`}</TableTd>
                <TableTd>{formatDateTime(item.createdAt)}</TableTd>
                <TableTd>
                  <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                </TableTd>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      </Card>
      
      {showModal && (
        <NotificationForm 
          stores={stores}
          onClose={() => setShowModal(false)}
          onSave={() => { fetchNotifications(); setShowModal(false); }}
        />
      )}
    </div>
  );
}

function NotificationForm({ stores, onClose, onSave }: {
  stores: any[];
  onClose: () => void;
  onSave: () => void;
}) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [targetType, setTargetType] = useState('all'); // 'all' or 'specific'
  const [targetStores, setTargetStores] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleCheckbox = (storeId: string) => {
    setTargetStores(prev => 
      prev.includes(storeId) ? prev.filter(id => id !== storeId) : [...prev, storeId]
    );
  };
  
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sadminFetch('', {
        method: 'POST',
        body: JSON.stringify({
          action: 'createNotification',
          data: { title, message, targetType, targetStores }
        })
      });
      onSave();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg">
        <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-bold">Create Notification</h3>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" required />
            </div>
            <div>
              <label className="block text-sm font-medium">Message</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 min-h-[100px]" required />
            </div>
            <div>
              <label className="block text-sm font-medium">Target</label>
              <div className="flex space-x-4 mt-1">
                <label><input type="radio" name="targetType" value="all" checked={targetType === 'all'} onChange={() => setTargetType('all')} /> All Stores</label>
                <label><input type="radio" name="targetType" value="specific" checked={targetType === 'specific'} onChange={() => setTargetType('specific')} /> Specific Stores</label>
              </div>
            </div>
            
            {targetType === 'specific' && (
              <div className="h-40 overflow-y-auto border rounded-lg p-2 dark:border-gray-600 space-y-1">
                {stores.map(store => (
                  <label key={store.id} className="flex items-center space-x-2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                    <input type="checkbox" checked={targetStores.includes(store.id)} onChange={() => handleCheckbox(store.id)} />
                    <span>{store.name}</span>
                  </label>
                ))}
              </div>
            )}
            
            <button type="submit" className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center disabled:opacity-50" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Notification
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}


// --- 町 View: Support ---
function ViewSupport() {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  if (selectedTicketId) {
    return <ViewTicketDetails ticketId={selectedTicketId} onBack={() => setSelectedTicketId(null)} />;
  }
  return <ViewTicketList onSelectTicket={setSelectedTicketId} />;
}

function ViewTicketList({ onSelectTicket }: { onSelectTicket: (id: string) => void }) {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    sadminFetch('?action=getSupportTickets')
      .then(data => setTickets(data.tickets))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <FullPageLoader />;
  if (error) return <ErrorDisplay message={error} />;

  return (
    <Card>
      <CardHeader title="Support Tickets" />
      <TableWrapper>
        <thead>
          <tr>
            <TableTh>User</TableTh>
            <TableTh>Subject</TableTh>
            <TableTh>Status</TableTh>
            <TableTh>Last Update</TableTh>
            <TableTh>Actions</TableTh>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {tickets.length === 0 ? (
            <tr><TableTd colSpan={5} className="text-center text-gray-500">No support tickets found.</TableTd></tr>
          ) : (
            tickets.map((ticket) => (
              <tr key={ticket.id}>
                <TableTd>{ticket.userName || 'N/A'}</TableTd>
                <TableTd className="font-medium">{ticket.subject}</TableTd>
                <TableTd><span className="px-2 py-1 rounded-full bg-blue-100 text-blue-800 text-xs">{ticket.status}</span></TableTd>
                <TableTd>{formatDateTime(ticket.updatedAt || ticket.createdAt)}</TableTd>
                <TableTd>
                  <button onClick={() => onSelectTicket(ticket.id)} className="text-blue-600 hover:underline text-sm font-medium">View</button>
                </TableTd>
              </tr>
            ))
          )}
        </tbody>
      </TableWrapper>
    </Card>
  );
}

function ViewTicketDetails({ ticketId, onBack }: { ticketId: string, onBack: () => void }) {
  const [ticket, setTicket] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [replying, setReplying] = useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const fetchTicket = () => {
    setLoading(true);
    sadminFetch(`?action=getTicketDetails&ticketId=${ticketId}`)
      .then(data => {
        setTicket(data.ticket);
        setMessages(data.messages);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };
  useEffect(fetchTicket, [ticketId]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setReplying(true);
    
    try {
      const data = await sadminFetch('', {
        method: 'POST',
        body: JSON.stringify({ action: 'createTicketResponse', data: { ticketId, message: reply } })
      });
      // The API returns a non-timestamped object, let's create a client version
      const optimisticMessage = {
        ...data.message,
        text: reply,
        senderName: 'S-Admin',
        senderId: auth.currentUser?.uid,
        sentAt: new Date().toISOString() 
      };
      setMessages(prev => [...prev, optimisticMessage]);
      setTicket((prev:any) => ({ ...prev, status: 'in_progress' }));
      setReply("");
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setReplying(false);
    }
  };
  
  const handleUpdateStatus = async (status: 'closed' | 'open') => {
    sadminFetch('', {
      method: 'PUT',
      body: JSON.stringify({ action: 'updateTicketStatus', data: { ticketId, status } })
    }).then(() => setTicket((prev:any) => ({ ...prev, status })))
      .catch(err => alert(`Error: ${err.message}`));
  };

  if (loading) return <FullPageLoader />;
  if (error) return <ErrorDisplay message={error} />;

  return (
    <Card>
      <div className="p-4 border-b dark:border-gray-700">
        <button onClick={onBack} className="text-blue-500 mb-2 flex items-center text-sm font-medium">
          <ChevronLeft className="w-4 h-4 mr-1" /> Back to all tickets
        </button>
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold mb-1">{ticket.subject}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">From: {ticket.userName || 'N/A'}</p>
          </div>
          <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-800 text-xs">{ticket.status}</span>
        </div>
      </div>
      
      {/* Messages Thread */}
      <div className="h-96 overflow-y-auto bg-gray-50 dark:bg-gray-700 p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.senderId === auth.currentUser?.uid ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-3 rounded-lg max-w-lg ${msg.senderId === auth.currentUser?.uid ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}>
              <p className="text-sm font-medium">{msg.senderName}</p>
              <p className="text-sm">{msg.text}</p>
              <p className="text-xs opacity-70 mt-1 text-right">{formatDateTime(msg.sentAt)}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-4 border-t dark:border-gray-700 space-y-4">
        <form onSubmit={handleReply} className="flex space-x-2">
          <input 
            type="text" value={reply} onChange={(e) => setReply(e.target.value)}
            placeholder="Type your reply..."
            className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
            disabled={replying}
          />
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center disabled:opacity-50" disabled={replying}>
            {replying ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendIcon className="w-4 h-4" />}
          </button>
        </form>
        
        <div className="flex justify-end">
          {ticket.status !== 'closed' ? (
            <button onClick={() => handleUpdateStatus('closed')} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm">Close Ticket</button>
          ) : (
            <button onClick={() => handleUpdateStatus('open')} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm">Re-open Ticket</button>
          )}
        </div>
      </div>
    </Card>
  );
}
