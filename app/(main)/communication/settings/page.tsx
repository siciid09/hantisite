"use client";

import React, { useState } from 'react';
import {
  Settings,
  Building,
  CircleDollarSign,
  Database,
  Blocks,
  ShieldCheck
} from "lucide-react";

// --- Navigation Config ---
const NAV_ITEMS = [
  { id: 'general', label: 'General Settings', icon: Settings },
  { id: 'company', label: 'Company Info', icon: Building },
  { id: 'currency', label: 'Currency & Tax', icon: CircleDollarSign },
  { id: 'backup', label: 'Backups', icon: Database },
  { id: 'integrations', label: 'Integrations', icon: Blocks },
  { id: 'audit', label: 'Audit Logs', icon: ShieldCheck },
];

export default function SettingsPage() {
  const [activeView, setActiveView] = useState('general'); // Default view

  const renderView = () => {
    switch (activeView) {
      case 'general':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">General Settings</h2>
              <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">Basic application settings and preferences.</p>
            </div>
            {/* Placeholder for form content */}
            <div className="h-64 rounded-xl border border-dashed border-gray-200 bg-gray-50 dark:border-gray-700/50 dark:bg-gray-800/30" />
          </div>
        );
      case 'company':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Company Info</h2>
              <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">Update your business details and contact information.</p>
            </div>
            {/* Placeholder for form content */}
            <div className="h-64 rounded-xl border border-dashed border-gray-200 bg-gray-50 dark:border-gray-700/50 dark:bg-gray-800/30" />
          </div>
        );
      case 'currency':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Currency & Tax</h2>
              <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">Manage base currencies and tax rates.</p>
            </div>
            {/* Placeholder for form content */}
            <div className="h-64 rounded-xl border border-dashed border-gray-200 bg-gray-50 dark:border-gray-700/50 dark:bg-gray-800/30" />
          </div>
        );
      case 'backup':
      case 'integrations':
      case 'audit':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold capitalize text-gray-900 dark:text-white">{activeView.replace('-', ' ')}</h2>
              <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">Manage configurations for {activeView}.</p>
            </div>
            {/* Placeholder for form content */}
            <div className="h-64 rounded-xl border border-dashed border-gray-200 bg-gray-50 dark:border-gray-700/50 dark:bg-gray-800/30" />
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">General Settings</h2>
              <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">Basic application settings.</p>
            </div>
          </div>
        );
    }
  };

  const handleSubNavClick = (viewId: string) => setActiveView(viewId);

  return (
    <div className="min-h-screen bg-gray-50 p-4 pt-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100 md:p-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-1.5">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">System Settings</h1>
        <p className="text-base font-medium text-gray-500 dark:text-gray-400">
          Manage your application preferences and workspace configurations.
        </p>
      </header>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar Navigation */}
        <aside className="w-full shrink-0 lg:w-64">
          <nav className="flex flex-col space-y-1.5" aria-label="Settings Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSubNavClick(item.id)}
                  className={`
                    group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all duration-200 ease-in-out
                    ${
                      isActive
                        ? "bg-white text-blue-600 shadow-sm ring-1 ring-gray-900/5 dark:bg-gray-800 dark:text-blue-400 dark:ring-white/10"
                        : "text-gray-600 hover:bg-gray-200/50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/50 dark:hover:text-gray-100"
                    }
                  `}
                >
                  <item.icon 
                    className={`h-5 w-5 transition-colors ${
                      isActive 
                        ? "text-blue-600 dark:text-blue-400" 
                        : "text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300"
                    }`} 
                  />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1">
          <div className="rounded-2xl border border-gray-200/60 bg-white p-6 shadow-sm ring-1 ring-gray-900/5 transition-all dark:border-gray-700/60 dark:bg-gray-800/90 dark:ring-white/5 sm:p-8">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
}