"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image"; 
import { usePathname, useRouter } from "next/navigation";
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

import { X } from "lucide-react";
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
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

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

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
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
                isClosed ? "opacity-0 scale-0 w-0" : "opacity-100 scale-100 w-auto"
              }`}
            >
              <span className="name text-base font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                HantiKaab
              </span>
              <span className="profession text-xs font-normal text-gray-600 dark:text-gray-400 block -mt-0.5 whitespace-nowrap">
                BizPOS System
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
                <div className="flex gap-2 mb-4">

                  <Link 
                    href={publicShopUrl}
                    target="_blank"
                    className="flex-1 flex flex-col items-center justify-center py-2 bg-blue-50 dark:bg-gray-700 rounded-md border border-blue-100 dark:border-gray-600 hover:bg-blue-100 dark:hover:bg-gray-600"
                  >
                    <BiStore className="text-blue-500 text-xl" />
                    <span className="text-[10px] font-bold mt-1 uppercase">Public Web</span>
                  </Link>

                  <Link 
                    href="/online-orders"
                    className="flex-1 flex flex-col items-center justify-center py-2 rounded-md border bg-gray-50 dark:bg-gray-700 border-gray-100 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600"
                  >
                    <BiListUl className="text-xl text-indigo-500" />
                    <span className="text-[10px] font-bold mt-1 uppercase">Orders</span>
                  </Link>

                </div>
              )}

              <ul className="menu-links p-0">
                {menuItems.map((item) => {

                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));

                  return (
                    <li key={item.name}>

                      <Link
                        href={item.href}
                        className={`h-[50px] flex items-center rounded-md transition-all duration-300 group hover:bg-blue-500 ${
                          isActive ? "bg-blue-500 text-white" : ""
                        }`}
                      >

                        <item.icon
                          className={`min-w-[50px] text-lg ${
                            isActive ? "text-white" : "text-gray-900 dark:text-gray-300"
                          }`}
                        />

                        <span
                          className={`text-base font-medium whitespace-nowrap ${
                            isClosed ? "opacity-0 w-0" : "opacity-100"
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