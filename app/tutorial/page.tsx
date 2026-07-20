"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import useSWR from "swr";
import { auth } from "@/lib/firebaseConfig";
import {
  Search,
  PlayCircle,
  Clock,
  BookOpen,
  Loader2,
  AlertTriangle,
  MonitorPlay,
  FileText,
  ChevronRight,
  GraduationCap
} from "lucide-react";

// -----------------------------------------------------------------------------
// Types & Secured Fetcher
// -----------------------------------------------------------------------------

interface Tutorial {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  category: string;
  duration: string; // e.g., "05:24"
  createdAt: string;
}

// Secured fetcher that grabs the Firebase Auth token
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  const headers: HeadersInit = {};
  
  if (user) {
    const token = await user.getIdToken();
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    throw new Error("You must be logged in to view tutorials.");
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || `Failed to fetch tutorials: ${res.status}`);
  }
  return res.json();
};

// -----------------------------------------------------------------------------
// Main ERP Learning System Page
// -----------------------------------------------------------------------------

export default function HantiKaabLearningCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Fetching from the API endpoint
  const { data: tutorials, error, isLoading } = useSWR<Tutorial[]>("/api/tutorials", fetcher);

  // Derive categories dynamically from data, forcing "All" to be first.
  // Default ERP-focused categories are included for the skeletal structure.
  const categories = useMemo(() => {
    const baseCategories = [
      "All", 
      "System Basics", 
      "Point of Sale", 
      "Inventory Management", 
      "Multi-Account Routing", 
      "Advanced Analytics"
    ];
    if (!tutorials) return baseCategories;
    
    const fetchedCategories = Array.from(new Set(tutorials.map((t) => t.category)));
    const merged = new Set([...baseCategories, ...fetchedCategories]);
    return Array.from(merged);
  }, [tutorials]);

  // Filter logic based on search and category
  const filteredTutorials = useMemo(() => {
    if (!tutorials) return [];
    return tutorials.filter((tutorial) => {
      const matchesSearch = tutorial.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            tutorial.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === "All" || tutorial.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [tutorials, searchQuery, activeCategory]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 pt-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100 md:p-8">
      
      {/* --- Header Area --- */}
      <header className="mb-8 flex max-w-4xl flex-col gap-3">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <GraduationCap className="h-6 w-6" />
          <span className="text-sm font-bold uppercase tracking-wider">HantiKaab ERP Academy</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white md:text-4xl">
          System Learning Center
        </h1>
        <p className="text-base font-medium text-gray-500 dark:text-gray-400">
          Comprehensive video and text guides to help you and your team master every module of the ERP system, from initial setup to advanced business analytics.
        </p>
      </header>

      {/* --- Toolbar: Search & Segmented Filters --- */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        
        {/* Search Bar */}
        <div className="relative w-full max-w-md shrink-0">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search modules, features, or workflows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border-0 bg-white py-3.5 pl-11 pr-4 text-sm text-gray-900 shadow-sm ring-1 ring-inset ring-gray-200 transition-all focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-gray-800 dark:text-white dark:ring-gray-700 dark:focus:ring-blue-500"
          />
        </div>

        {/* Category Segmented Nav */}
        <div className="flex w-full overflow-x-auto pb-2 lg:pb-0">
          <nav className="inline-flex shrink-0 space-x-1 rounded-xl bg-gray-200/60 p-1 dark:bg-gray-800/80">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`
                  rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 ease-in-out whitespace-nowrap
                  ${
                    activeCategory === category
                      ? "bg-white text-blue-600 shadow-sm ring-1 ring-gray-900/5 dark:bg-gray-700 dark:text-blue-400 dark:ring-white/10"
                      : "text-gray-500 hover:bg-gray-300/50 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700/50 dark:hover:text-gray-200"
                  }
                `}
              >
                {category}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* --- Main Content List --- */}
      <main className="max-w-6xl">
        {isLoading && (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            <p className="text-sm font-medium text-gray-500">Loading learning modules...</p>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6" />
              <div>
                <h3 className="font-bold">Failed to load system tutorials</h3>
                <p className="text-sm">{error.message}</p>
              </div>
            </div>
          </div>
        )}

        {!isLoading && !error && filteredTutorials.length === 0 && (
          <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-white py-12 dark:border-gray-800 dark:bg-gray-900/50">
            <MonitorPlay className="mb-4 h-16 w-16 text-gray-300 dark:text-gray-700" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No modules found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchQuery 
                ? `We couldn't find any learning materials matching "${searchQuery}".` 
                : "Check back later for new ERP documentation and video guides."}
            </p>
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="mt-4 rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-900 transition-all hover:bg-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* Stacked List Layout */}
        <div className="flex flex-col gap-4 xl:gap-6">
          {filteredTutorials.map((tutorial) => (
            <TutorialListItem key={tutorial.id} tutorial={tutorial} />
          ))}
        </div>
      </main>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------------

function TutorialListItem({ tutorial }: { tutorial: Tutorial }) {
  return (
    <Link 
      href={`/tutorials/${tutorial.id}`} 
      className="group flex flex-col gap-5 rounded-2xl border border-gray-200/60 bg-white p-4 shadow-sm ring-1 ring-gray-900/5 transition-all hover:border-blue-200 hover:shadow-md dark:border-gray-700/60 dark:bg-gray-800/90 dark:ring-white/5 dark:hover:border-blue-900/50 md:flex-row md:items-center md:p-5"
    >
      {/* Thumbnail Area - Left Side */}
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900 md:w-64">
        {tutorial.thumbnailUrl ? (
          <img 
            src={tutorial.thumbnailUrl} 
            alt={tutorial.title} 
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-300 dark:bg-gray-800/50 dark:text-gray-700">
            <MonitorPlay className="h-10 w-10" />
          </div>
        )}
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/10 opacity-0 backdrop-blur-[2px] transition-all duration-300 group-hover:opacity-100">
          <PlayCircle className="h-12 w-12 text-white drop-shadow-md" />
        </div>

        {/* Quick Meta Badge overlay on image */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-md bg-gray-900/80 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <Clock className="h-3 w-3" />
          {tutorial.duration || "0:00"}
        </div>
      </div>

      {/* Content Area - Right Side */}
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
            <BookOpen className="h-3.5 w-3.5" />
            {tutorial.category}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            <FileText className="h-3.5 w-3.5" />
            Includes Video & Text Guide
          </span>
        </div>
        
        <h3 className="mb-2 truncate text-xl font-bold text-gray-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
          {tutorial.title}
        </h3>
        
        <p className="line-clamp-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
          {tutorial.description}
        </p>
      </div>

      {/* Action Area - Far Right */}
      <div className="mt-4 flex shrink-0 items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-700 md:mt-0 md:border-0 md:pt-0">
        <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 md:hidden">
          Start Module
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-400 transition-colors group-hover:bg-blue-50 group-hover:text-blue-600 dark:bg-gray-800 dark:text-gray-500 dark:group-hover:bg-blue-500/10 dark:group-hover:text-blue-400">
          <ChevronRight className="h-5 w-5" />
        </div>
      </div>
    </Link>
  );
}