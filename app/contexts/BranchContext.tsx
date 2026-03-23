"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import useSWR from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { auth } from "@/lib/firebaseConfig";

// --- Types ---
export interface Branch {
  id: string;
  name: string;
  address?: string;
}

interface BranchContextType {
  branches: Branch[];
  currentBranchId: string;
  setCurrentBranchId: (id: string) => void;
  isLoading: boolean;
  error: any;
  isGlobal: boolean; // True if 'all' is selected (Admin/Manager only)
}

// --- Fetcher ---
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  const token = await user.getIdToken();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error("Failed to fetch branches");
  return res.json();
};

// --- Context ---
const BranchContext = createContext<BranchContextType | null>(null);

export const BranchProvider = ({ children }: { children: React.ReactNode }) => {
 const { user, loading: authLoading } = useAuth();
const role = user?.role;
  
  // State for the currently selected branch
  const [currentBranchId, setCurrentBranchIdState] = useState<string>("all");
  const [isInitialized, setIsInitialized] = useState(false);

  // Fetch branches (using your existing warehouses logic, or a new branches API)
  // We only fetch if the user is logged in
 // Fetch branches (using your existing warehouses logic, or a new branches API)
  // We only fetch if the user is logged in
  const { data, error, isLoading: branchesLoading } = useSWR(
    !authLoading && user ? "/api/products?tab=warehouses" : null,
    fetcher
  );

  // Read from data?.warehouses since your backend returns them as warehouses
  const branches: Branch[] = data?.warehouses || [];

  // --- Initialization Logic ---
  useEffect(() => {
    if (authLoading || !user) return;

    const isAdminOrManager = role === "admin" || role === "manager";

    if (isAdminOrManager) {
      // 1. Admins/Managers: Check localStorage for their last selected branch
      const savedBranch = localStorage.getItem("hantikaab_current_branch");
      if (savedBranch) {
        setCurrentBranchIdState(savedBranch);
      } else {
        setCurrentBranchIdState("all"); // Default to global view
      }
    } else {
      // 2. Standard Users (Cashiers, etc.): Force them to their assigned branch
      // NOTE: You will need to ensure `assignedBranchId` exists on your user documents
      const assignedBranch = (user as any).assignedBranchId;
      if (assignedBranch) {
        setCurrentBranchIdState(assignedBranch);
      } else {
        // Fallback if they haven't been assigned one yet
        setCurrentBranchIdState(branches.length > 0 ? branches[0].id : "main");
      }
    }
    
    setIsInitialized(true);
  }, [user, role, authLoading, branches.length]);

  // --- Update Function ---
  const setCurrentBranchId = (id: string) => {
    const isAdminOrManager = role === "admin" || role === "manager";
    
    if (isAdminOrManager) {
      setCurrentBranchIdState(id);
      localStorage.setItem("hantikaab_current_branch", id); // Persist preference
    } else {
      console.warn("Unauthorized: Standard users cannot change their branch context.");
    }
  };

  const isGlobal = currentBranchId === "all";
  const isLoading = authLoading || branchesLoading || !isInitialized;

  const value = useMemo(() => ({
    branches,
    currentBranchId,
    setCurrentBranchId,
    isLoading,
    error,
    isGlobal
  }), [branches, currentBranchId, isLoading, error, isGlobal]);

  return (
    <BranchContext.Provider value={value}>
      {children}
    </BranchContext.Provider>
  );
};

// --- Hook ---
export const useBranch = () => {
  const context = useContext(BranchContext);
  if (!context) {
    throw new Error("useBranch must be used within a BranchProvider");
  }
  return context;
};