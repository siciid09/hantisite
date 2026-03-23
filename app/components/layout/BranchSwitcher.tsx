"use client";

import React from "react";
import { useBranch } from "@/app/contexts/BranchContext";
import { useAuth } from "@/app/contexts/AuthContext";
import { MapPin, Building2 } from "lucide-react";

export function BranchSwitcher() {
  const { user } = useAuth();
  const role = user?.role;
  const { branches, currentBranchId, setCurrentBranchId, isLoading, isGlobal } = useBranch();

  // Match the header's loading state size to the icons
  if (isLoading) {
    return <div className="h-6 w-6 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />;
  }

  const isAdminOrManager = role === "admin" || role === "manager";

  // Standard users just see the icon indicating their locked branch
  if (!isAdminOrManager) {
    return (
      <div title="Your Assigned Branch" className="text-indigo-600 dark:text-indigo-400">
        <MapPin className="h-6 w-6" />
      </div>
    );
  }

  // Admins get the invisible dropdown layered over the icon
  return (
    <div 
      className="relative flex items-center justify-center text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors" 
      title={isGlobal ? "Global View" : "Branch View"}
    >
      {/* 1. The visible icon (Matches your w-6 h-6 header SVGs perfectly) */}
      {isGlobal ? (
        <Building2 className="h-6 w-6" />
      ) : (
        <MapPin className="h-6 w-6" />
      )}
      
      {/* 2. The completely invisible select menu overlaid on top */}
      <select
        value={currentBranchId}
        onChange={(e) => setCurrentBranchId(e.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      >
        <option value="all">Global View</option>
        {branches.map((branch) => (
          <option key={branch.id} value={branch.id}>
            {branch.name}
          </option>
        ))}
      </select>
    </div>
  );
}