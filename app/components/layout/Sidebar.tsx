"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image"; 
//import { usePathname, useRouter } from "next/navigation";
import { usePathname, useRouter } from "next/navigation";
import { useBranch } from "@/app/contexts/BranchContext";
import { useAuth } from "@/app/contexts/AuthContext";
import {
  BiChevronRight,
  BiLogOut,
  BiSolidDashboard,
  BiShoppingBag,
  BiPackage,
  BiCart,
  BiUser,
  BiUserVoice,
  BiLineChart,
  BiBarChartSquare,
  BiGroup,
  BiChat,
  BiCog,
  BiHelpCircle,
  BiWallet,
  BiDownload,
  BiVideo, 
  BiBook,
  BiStore,
  BiListUl,
  BiSun,
  BiMoon
} from "react-icons/bi";

import { X, MapPin, Plus, Loader2, Building2, Sparkles } from "lucide-react";
import { auth } from "@/lib/firebaseConfig";
import { signOut } from "firebase/auth";
import { useTheme } from "next-themes";

const menuItems = [
  { name: "Dashboard", icon: BiSolidDashboard, href: "/dashboard", targetId: "dashboard" },
  { name: "Sales Management", icon: BiShoppingBag, href: "/sales", targetId: "sales" },
  { name: "Product & Inventory", icon: BiPackage, href: "/products", targetId: "product" },
  { name: "Purchases", icon: BiCart, href: "/purchases", targetId: "purchases" },
  { name: "Customers", icon: BiUser, href: "/customers", targetId: "customers" },
  { name: "Suppliers", icon: BiUserVoice, href: "/suppliers", targetId: "suppliers" },
  { name: "Income & Finance", icon: BiLineChart, href: "/finance", targetId: "finance" },
  { name: "Reports & Analytics", icon: BiBarChartSquare, href: "/reports", targetId: "reports" },
  { name: "HR & Staff", icon: BiGroup, href: "/hr", targetId: "hr" },
  { name: "Communication", icon: BiChat, href: "/communication", targetId: "communication" },
  { name: "System & Settings", icon: BiCog, href: "/settings", targetId: "settings" },
  { name: "Support & Profile", icon: BiHelpCircle, href: "/support", targetId: "support" },
  { name: "Debts", icon: BiWallet, href: "/debts", targetId: "debts" },
  { name: "Download App", icon: BiDownload, href: "/download", targetId: "download" },
  { name: "Tutorials", icon: BiVideo, href: "/tutorial", targetId: "tutorial" },
  { name: "Documentation", icon: BiBook, href: "/documentation", targetId: "documentation" },
];

interface SidebarProps {
  isClosed: boolean;
  toggleSidebar: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isClosed,
  toggleSidebar,
  isMobileOpen,
  onCloseMobile,
}) => {

  const pathname = usePathname();
  const { isGlobal, branches, currentBranchId, setCurrentBranchId } = useBranch();
  const { user } = useAuth();
  const role = user?.role;
  const isAdminOrManager = role === 'admin' || role === 'manager';
  
// Smart Filter: Hide global settings from branch users, hide POS from global admins
// Smart Filter: Hide global settings from branch users, hide POS from global admins
const visibleMenuItems = menuItems.filter(item => {
  if (item.name === 'Settings' && !isGlobal) return false; 
  if (item.name === 'POS / New Sale' && isGlobal) return false;
  return true;
});
 const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [isAddBranchModalOpen, setIsAddBranchModalOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchType, setNewBranchType] = useState("warehouse");
  const [isSavingBranch, setIsSavingBranch] = useState(false);

  // --- SMART BRANCH REMINDER STATE ---
  const [showBranchReminder, setShowBranchReminder] = useState(false);

  useEffect(() => {
    // Show only to admins, and only if they have 0 branches loaded
    if (role === 'admin' && branches && branches.length === 0) {
      const lastSeen = localStorage.getItem('hantikaab_branch_reminder_date');
      const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
      
      // If they haven't seen it today, show it
      if (lastSeen !== today) {
        setShowBranchReminder(true);
      }
    } else {
      setShowBranchReminder(false); // Hide immediately if they create one
    }
  }, [role, branches]);

  const dismissBranchReminder = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setShowBranchReminder(false);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem('hantikaab_branch_reminder_date', today);
  };

  // 🌙 Dark mode toggle
  // 🌙 Dark mode toggle
  const { theme, setTheme } = useTheme();

  const shopId = auth.currentUser?.uid || "store";
  const publicShopUrl = `/shop/${shopId}`;

  const handleLogout = () => setShowLogoutConfirm(true);
  const cancelLogout = () => setShowLogoutConfirm(false);

const confirmLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Error signing out: ", error);
    }
    setShowLogoutConfirm(false);
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;
    setIsSavingBranch(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error("Not authenticated");
      const token = await currentUser.getIdToken();
      
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: newBranchType, name: newBranchName.trim(), address: "", phone: "" }),
      });
      
      if (!res.ok) throw new Error("Failed to create branch");
      
      setNewBranchName("");
      setIsAddBranchModalOpen(false);
      window.location.reload(); // Reload to update global state and branch list cleanly
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    } finally {
      setIsSavingBranch(false);
    }
  };

  return (
    <>
     {isMobileOpen && (
        <div
          className="fixed inset-0 z-[45] bg-black/50 backdrop-blur-sm md:hidden cursor-pointer"
          onClick={onCloseMobile}
        ></div>
      )}

      <nav
        className={`
          sidebar fixed top-0 left-0 h-full z-50 
          bg-white dark:bg-gray-800 
          text-gray-900 dark:text-white 
          transition-all duration-300 ease-in-out 
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 
          ${isClosed ? "w-[72px]" : "w-[250px]"}
        `}
      >

        {/* HEADER */}
        <header className="relative py-[10px] px-[10px] border-b border-gray-200 dark:border-gray-700">
          
          <div className="image-text flex items-center">

            <span className="image flex items-center justify-center min-w-[50px] px-1">
              <div className="w-10 h-10 bg-white rounded-md flex items-center justify-center shadow-sm transition-colors duration-300">
                <Image
                  src="/logo1.png"
                  alt="Hantikaab Logo"
                  width={32}
                  height={32}
                  className="object-contain"
                  priority
                />
              </div>
            </span>

            <div
              className={`text logo-text flex flex-col transition-all duration-300 ease-in-out ${
                isClosed ? "opacity-0 scale-0 w-0" : "opacity-100 scale-100 w-auto ml-1"
              }`}
            >
              <div className="flex items-center gap-1">
                <span className="name text-[20px] font-extrabold tracking-tighter text-gray-900 dark:text-white whitespace-nowrap drop-shadow-sm font-sans">
                  HantiKaab<span className="text-blue-600 dark:text-blue-400">360</span>
                </span>
                <Sparkles className="h-4 w-4 text-blue-500 pb-0.5" />
              </div>
              <span className="profession flex items-center gap-1 text-[11px] font-bold text-gray-500 dark:text-gray-400 mt-0.5 whitespace-nowrap uppercase tracking-wider">
                <BiUser className="h-3.5 w-3.5" /> 
                Welcome, {user?.name?.split(' ')[0] || "User"}
              </span>
            </div>
          </div>

          {/* 🌙 DARK MODE BUTTON */}
          {!isClosed && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="absolute top-3 right-10 p-2 rounded-md bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
            >
              {theme === "dark" ? (
                <BiSun className="text-yellow-400 text-lg" />
              ) : (
                <BiMoon className="text-gray-700 text-lg" />
              )}
            </button>
          )}

          <BiChevronRight
            className={`
              toggle absolute top-1/2 -right-[25px] transform -translate-y-1/2 
              h-[25px] w-[25px] bg-blue-500 text-white rounded-full 
              cursor-pointer transition-transform duration-300 ease-in-out
              hidden md:block
              ${isClosed ? "rotate-0" : "rotate-180"}
            `}
            onClick={toggleSidebar}
          />

          <button
            className="absolute top-3 right-3 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white md:hidden"
            onClick={onCloseMobile}
          >
            <X className="h-6 w-6" />
          </button>

        </header>

        {/* MENU */}
        <div className="menu-bar h-[calc(100%-70px)] flex flex-col justify-between overflow-y-hidden pt-2.5">

          <div className="flex-grow flex flex-col min-h-0">
            <div className="menu flex-grow overflow-y-auto mt-5 px-[10px]">

            {!isClosed && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {/* 1. Public Web */}
                  <Link 
                    href={publicShopUrl}
                    target="_blank"
                    onClick={onCloseMobile}
                    className="group relative flex flex-col items-center justify-center py-3 rounded-xl border border-white/10 bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <BiStore className="text-white text-[22px] drop-shadow-sm mb-1 z-10" />
                    <span className="text-[10px] font-extrabold uppercase text-white tracking-wider drop-shadow-sm z-10">Public Web</span>
                  </Link>

                  {/* 2. Orders */}
                  <Link 
                    href="/online-orders"
                    onClick={onCloseMobile}
                    className="group relative flex flex-col items-center justify-center py-3 rounded-xl border border-white/10 bg-gradient-to-br from-emerald-400 to-teal-600 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <BiListUl className="text-white text-[22px] drop-shadow-sm mb-1 z-10" />
                    <span className="text-[10px] font-extrabold uppercase text-white tracking-wider drop-shadow-sm z-10">Orders</span>
                  </Link>

                  {/* 3. Marketplace */}
                  <Link 
                    href="/marketplace"
                    onClick={onCloseMobile}
                    className="group relative flex flex-col items-center justify-center py-3 rounded-xl border border-white/10 bg-gradient-to-br from-violet-500 to-purple-600 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <BiPackage className="text-white text-[22px] drop-shadow-sm mb-1 z-10" />
                    <span className="text-[10px] font-extrabold uppercase text-white tracking-wider drop-shadow-sm z-10">Market</span>
                  </Link>

                  {/* 4. Branch Switcher Modal Button */}
                  {isAdminOrManager ? (
                    <div className="relative w-full h-full">
                      <button 
                        onClick={() => { setIsBranchModalOpen(true); dismissBranchReminder(); }}
                        className="w-full h-full group relative flex flex-col items-center justify-center py-3 rounded-xl border border-white/10 bg-gradient-to-br from-rose-400 to-red-600 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <MapPin className="text-white h-[22px] w-[22px] drop-shadow-sm mb-1 z-10" />
                        <span className="text-[10px] font-extrabold uppercase text-white tracking-wider drop-shadow-sm w-full truncate px-1 text-center z-10">
                          {currentBranchId === 'all' ? 'Branches' : (branches?.find((b: any) => b.id === currentBranchId)?.name || 'Branch')}
                        </span>
                      </button>
                      
                      {/* SMART TOOLTIP: Remind admin to create branch if none exist */}
                      {showBranchReminder && !isClosed && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-[200px] bg-white dark:bg-gray-800 rounded-xl shadow-[0_10px_40px_-10px_rgba(239,68,68,0.4)] border-2 border-red-500 p-3 z-[100] animate-in slide-in-from-bottom-2 fade-in duration-300">
                          {/* Triangle Pointer */}
                          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-white dark:bg-gray-800 border-r-2 border-b-2 border-red-500 rotate-45"></div>
                          <div className="relative z-10 flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p className="text-xs font-black text-red-600 dark:text-red-400 leading-tight">No Branches Yet!</p>
                              <p className="text-[10px] text-gray-700 dark:text-gray-300 mt-1 leading-snug font-medium">Click here to create your first store branch or warehouse.</p>
                            </div>
                            <button onClick={dismissBranchReminder} className="text-gray-400 hover:text-red-600 p-0.5 shrink-0 transition-colors rounded-md">
                              <X className="w-3.5 h-3.5"/>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative flex flex-col items-center justify-center py-3 rounded-xl border border-white/5 bg-gradient-to-br from-gray-500 to-gray-700 shadow-sm opacity-60 cursor-not-allowed overflow-hidden">
                      <MapPin className="text-white/60 h-[22px] w-[22px] drop-shadow-none mb-1 z-10" />
                      <span className="text-[10px] font-extrabold uppercase text-white/60 tracking-wider w-full truncate px-1 text-center z-10">
                         {branches?.find((b: any) => b.id === currentBranchId)?.name || 'Locked'}
                      </span>
                    </div>
                  )}
                </div>
              )}
              <ul className="menu-links p-0 space-y-1">
                {menuItems.map((item) => {
                  const { isGlobal } = useBranch();
  
// Smart Filter: Hide global settings from branch users, hide POS from global admins
const visibleMenuItems = menuItems.filter(item => {
  if (item.name === 'Settings' && !isGlobal) return false; 
  if (item.name === 'POS / New Sale' && isGlobal) return false;
  return true;
});

                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));

                  return (
                    <li key={item.name}>

                     <Link
                        href={item.href}
                        onClick={onCloseMobile}
                        className={`relative h-[48px] flex items-center rounded-xl transition-all duration-300 group overflow-hidden ${
                          isActive 
                            ? "bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md text-white border border-white/10" 
                            : "hover:bg-gradient-to-r hover:from-blue-500/10 hover:to-indigo-600/10 dark:hover:from-blue-500/20 dark:hover:to-indigo-600/20 border border-transparent"
                        }`}
                      >
                        {/* Hover Overlay */}
                        <div className={`absolute inset-0 bg-white/20 opacity-0 transition-opacity duration-300 ${isActive ? 'group-hover:opacity-100' : ''}`}></div>

                        <item.icon
                          className={`min-w-[50px] text-xl z-10 transition-colors duration-300 ${
                            isActive 
                              ? "text-white drop-shadow-sm" 
                              : "text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                          }`}
                        />

                        <span
                          className={`text-[15px] font-semibold whitespace-nowrap z-10 transition-all duration-300 ${
                            isClosed ? "opacity-0 w-0" : "opacity-100"
                          } ${
                            isActive 
                              ? "text-white drop-shadow-sm" 
                              : "text-gray-700 dark:text-gray-300 group-hover:text-blue-700 dark:group-hover:text-blue-300"
                          }`}
                        >
                          {item.name}
                        </span>

                      </Link>

                    </li>
                  );
                })}
              </ul>

            </div>
          </div>

          {/* LOGOUT */}
          <div className="bottom-content pt-2.5 border-t border-gray-200 dark:border-gray-700 px-[10px]">
            <ul>
              <li>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLogout();
                  }}
                  className="h-[50px] flex items-center rounded-md bg-red-500 hover:bg-red-600"
                >
                  <BiLogOut className="min-w-[50px] text-lg text-white" />
                  <span className={`${isClosed ? "opacity-0" : "opacity-100"} text-white`}>
                    Logout
                  </span>
                </a>
              </li>
            </ul>
          </div>

        </div>
      </nav>
{/* MODERN BRANCH SWITCHER MODAL */}
      {isBranchModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl max-w-sm w-full animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <MapPin className="text-teal-500 h-5 w-5" />
                Select Active Branch
              </h3>
              <button 
                onClick={() => setIsBranchModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {/* Global Option */}
              <button
                onClick={() => { setCurrentBranchId("all"); setIsBranchModalOpen(false); }}
                className={`w-full flex items-center gap-3 text-left px-4 py-3 rounded-lg border transition-all ${
                  currentBranchId === "all" 
                    ? "bg-teal-50 border-teal-500 text-teal-800 dark:bg-teal-900/30 dark:border-teal-500 dark:text-teal-400 shadow-sm ring-1 ring-teal-500" 
                    : "border-gray-200 hover:bg-gray-50 hover:border-teal-300 dark:border-gray-700 dark:hover:bg-gray-700 dark:text-gray-200"
                }`}
              >
                <div className={`p-2 rounded-full ${currentBranchId === "all" ? "bg-teal-100 dark:bg-teal-900/50" : "bg-gray-100 dark:bg-gray-700"}`}>
                   <BiStore className={`h-4 w-4 ${currentBranchId === "all" ? "text-teal-600 dark:text-teal-400" : "text-gray-500 dark:text-gray-400"}`} />
                </div>
                <span className={`font-semibold ${currentBranchId === "all" ? "" : "font-medium"}`}>All Branches (Global)</span>
              </button>

              <div className="w-full h-px bg-gray-100 dark:bg-gray-700 my-2"></div>

              {/* Specific Branches */}
              {branches?.map((branch: any) => (
                <button
                  key={branch.id}
                  onClick={() => { setCurrentBranchId(branch.id); setIsBranchModalOpen(false); }}
                  className={`w-full flex items-center gap-3 text-left px-4 py-3 rounded-lg border transition-all ${
                    currentBranchId === branch.id 
                      ? "bg-blue-50 border-blue-500 text-blue-800 dark:bg-blue-900/30 dark:border-blue-500 dark:text-blue-400 shadow-sm ring-1 ring-blue-500" 
                      : "border-gray-200 hover:bg-gray-50 hover:border-blue-300 dark:border-gray-700 dark:hover:bg-gray-700 dark:text-gray-200"
                  }`}
                >
                  <div className={`p-2 rounded-full ${currentBranchId === branch.id ? "bg-blue-100 dark:bg-blue-900/50" : "bg-gray-100 dark:bg-gray-700"}`}>
                     <MapPin className={`h-4 w-4 ${currentBranchId === branch.id ? "text-blue-600 dark:text-blue-400" : "text-gray-500 dark:text-gray-400"}`} />
                  </div>
                <span className={`font-semibold ${currentBranchId === branch.id ? "" : "font-medium"}`}>{branch.name}</span>
                </button>
              ))}

              {/* ADD BRANCH BUTTON (ADMIN ONLY) */}
              {role === 'admin' && (
                <>
                  <div className="w-full h-px bg-gray-100 dark:bg-gray-700 my-2"></div>
                  <button
                    onClick={() => { setIsBranchModalOpen(false); setIsAddBranchModalOpen(true); }}
                    className="w-full flex items-center justify-center gap-2 text-left px-4 py-3 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all font-bold shadow-sm"
                  >
                    <Plus className="h-5 w-5" />
                    Create New Branch
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD BRANCH MODAL */}
      {isAddBranchModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-800 border dark:border-gray-700 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-4 mb-5">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <Building2 className="h-5 w-5 text-blue-600" /> New Location
              </h2>
              <button onClick={() => setIsAddBranchModalOpen(false)} className="rounded-full bg-gray-100 p-1.5 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600 transition-colors"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleCreateBranch} className="space-y-4 text-left">
              <div>
                <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">Location Type <span className="text-red-500">*</span></label>
                <select 
                  value={newBranchType} 
                  onChange={(e) => setNewBranchType(e.target.value)} 
                  className="w-full h-11 rounded-xl border border-gray-300 px-4 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white transition-all outline-none bg-white"
                >
                  <option value="warehouse">Storefront (Branch)</option>
                  <option value="prolocation">Internal Storage (Warehouse)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-bold text-gray-700 dark:text-gray-300">Location Name <span className="text-red-500">*</span></label>
                <input type="text" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} placeholder="e.g. Downtown Store or Main Backroom" className="w-full h-11 rounded-xl border border-gray-300 px-4 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white transition-all outline-none" required />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-6">
                <button type="button" onClick={() => setIsAddBranchModalOpen(false)} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                <button type="submit" disabled={isSavingBranch || !newBranchName.trim()} className="flex min-w-[120px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-95">
                  {isSavingBranch ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Location"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LOGOUT MODAL */}
      {/* LOGOUT MODAL */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-4">Confirm Logout</h3>
            <p className="text-sm mb-6">Are you sure you want to log out?</p>

            <div className="flex justify-end gap-3">
              <button
                onClick={cancelLogout}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md"
              >
                Cancel
              </button>

              <button
                onClick={confirmLogout}
                className="px-4 py-2 bg-red-500 text-white rounded-md"
              >
                Logout
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;