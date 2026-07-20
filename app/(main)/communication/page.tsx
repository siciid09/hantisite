"use client";

// -----------------------------------------------------------------------------
// File: app/(main)/communication/page.tsx
// Description: Communications Module
// - Features modern, bento-inspired UI with smooth transitions.
// - Includes segmented tab navigation and refined modal experiences.
// - Fully responsive, supporting both light and dark modes.
// -----------------------------------------------------------------------------

import React, { useState, Fragment } from "react";
import useSWR from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { auth } from "@/lib/firebaseConfig";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

// --- Icons ---
import {
  MessageSquare,
  Bell,
  Megaphone,
  Loader2,
  AlertTriangle,
  List,
  CreditCard,
  AlertCircle,
  X,
  CheckCircle2,
  ChevronRight
} from "lucide-react";

// --- (A) Type Definitions ---

interface PersonalNotification {
  id: string;
  read: boolean;
  type: string;
  message: string;
  createdAt: string; 
  userId: string;
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  targetType: string;
  targetStores: string[];
  status: string;
  createdAt: string;
}

// --- (B) API Fetcher ---
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not authenticated.");
  const token = await user.getIdToken();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const errorBody = await res.json();
    throw new Error(errorBody.error || `API Error: ${res.status}`);
  }
  return res.json();
};

// --- (C) Main Messages Page Component ---
export default function MessagesModulePage() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("Notifications");
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  if (authLoading) {
    return <LoadingSpinner />;
  }
  if (!user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <AlertCircle className="mx-auto mb-4 h-10 w-10 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Authentication Required</h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Please log in to view your communications and announcements.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {selectedAnnouncement && (
        <AnnouncementModal
          announcement={selectedAnnouncement}
          onClose={() => setSelectedAnnouncement(null)}
        />
      )}

      <div className="min-h-screen bg-gray-50/50 p-4 pt-8 text-gray-900 dark:bg-gray-950 dark:text-gray-100 md:p-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          {/* --- Header --- */}
          <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                Communications
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Stay updated with internal notifications and platform announcements.
              </p>
            </div>
          </header>

          {/* --- Tab Navigation --- */}
          <div className="mb-8">
            <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
          </div>

          {/* --- Tab Content --- */}
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            {activeTab === "Notifications" && <NotificationsTab />}
            {activeTab === "Announcements" && (
              <AnnouncementsTab onViewAnnouncement={setSelectedAnnouncement} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// --- (D) Tab Navigation Component ---

const TABS = [
  { name: "Notifications", icon: Bell },
  { name: "Announcements", icon: Megaphone },
];

const TabNav = ({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) => (
  <div className="inline-flex space-x-1 rounded-xl bg-gray-200/50 p-1 dark:bg-gray-800/50">
    {TABS.map((tab) => {
      const isActive = activeTab === tab.name;
      return (
        <button
          key={tab.name}
          onClick={() => onTabChange(tab.name)}
          className={`
            flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all duration-200
            ${
              isActive
                ? "bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }
          `}
        >
          <tab.icon className={`h-4 w-4 ${isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-400"}`} />
          {tab.name}
        </button>
      );
    })}
  </div>
);

// --- (E) Tab Content Components ---

// --- TAB 1: Notifications ---
function NotificationsTab() {
  const { data, error, isLoading, mutate } = useSWR<PersonalNotification[]>(
    "/api/messages?tab=notifications", 
    fetcher
  );

  const handleMarkAsRead = async (id: string) => {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated");
      const token = await user.getIdToken();
      
      await fetch("/api/messages", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "mark_notification_read", notificationId: id }),
      });
      mutate();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };
  
  const getIconConfig = (type: string) => {
    switch (type) {
      case 'billing': return { icon: CreditCard, bg: 'bg-red-100 dark:bg-red-500/10', color: 'text-red-600 dark:text-red-400' };
      case 'support': return { icon: MessageSquare, bg: 'bg-blue-100 dark:bg-blue-500/10', color: 'text-blue-600 dark:text-blue-400' };
      case 'stock': return { icon: AlertCircle, bg: 'bg-orange-100 dark:bg-orange-500/10', color: 'text-orange-600 dark:text-orange-400' };
      default: return { icon: Bell, bg: 'bg-gray-100 dark:bg-gray-800', color: 'text-gray-600 dark:text-gray-400' };
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <div className="flex-1 space-y-4">
        {isLoading && <TableLoader />}
        {error && <ErrorDisplay error={error} />}
        
        <div className="grid gap-3">
          {data?.map((n) => {
            const IconConfig = getIconConfig(n.type);
            const Icon = IconConfig.icon;
            
            return (
              <div
                key={n.id}
                className={`group relative flex items-start gap-4 rounded-2xl border p-4 transition-all duration-200 hover:shadow-sm ${
                  !n.read 
                    ? 'border-blue-100 bg-blue-50/50 dark:border-blue-900/30 dark:bg-blue-900/10' 
                    : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
                }`}
              >
                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${IconConfig.bg}`}>
                  <Icon className={`h-5 w-5 ${IconConfig.color}`} />
                </div>
                
                <div className="flex flex-1 flex-col justify-center pt-0.5">
                  <p className={`text-sm ${!n.read ? 'font-semibold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                    {n.message}
                  </p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {dayjs(n.createdAt).fromNow()}
                  </p>
                </div>

                {n.read === false && (
                  <button
                    onClick={() => handleMarkAsRead(n.id)}
                    className="flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Read
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {!isLoading && data?.length === 0 && <TableEmptyState title="All caught up!" message="You have no new personal notifications at the moment." />}
      </div>
      
      {/* Optional Side Panel for Context */}
      <div className="hidden w-80 flex-shrink-0 lg:block">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Notification Settings</h3>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Alerts related to billing, support tickets, and your account will appear here. Ensure your email preferences are up to date in settings.
          </p>
        </div>
      </div>
    </div>
  );
}

// --- TAB 2: Announcements ---
function AnnouncementsTab({ onViewAnnouncement }: {
  onViewAnnouncement: (announcement: Announcement) => void;
}) {
  const { data, error, isLoading } = useSWR<Announcement[]>(
    "/api/messages?tab=announcements", 
    fetcher
  );

  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  const handleViewClick = (announcement: Announcement) => {
    onViewAnnouncement(announcement);
    setViewedIds(prev => new Set(prev).add(announcement.id));
  };

  return (
    <div className="space-y-4">
      {isLoading && <TableLoader />}
      {error && <ErrorDisplay error={error} />}
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data?.map((a) => {
          const hasViewed = viewedIds.has(a.id);
          return (
            <div 
              key={a.id} 
              className={`group flex cursor-pointer flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 transition-all duration-200 hover:border-gray-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700 ${
                hasViewed ? 'opacity-70 grayscale-[20%]' : ''
              }`}
              onClick={() => handleViewClick(a)}
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                    Broadcast
                  </span>
                  <span className="text-xs text-gray-400">
                    {dayjs(a.createdAt).format("MMM D, YYYY")}
                  </span>
                </div>
                <h4 className="text-base font-semibold tracking-tight text-gray-900 line-clamp-1 dark:text-white">
                  {a.title}
                </h4>
                <p className="mt-2 text-sm text-gray-500 line-clamp-2 dark:text-gray-400">
                  {a.message}
                </p>
              </div>
              
              <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Hantikaab Admin
                </span>
                <button
                  className={`flex items-center text-sm font-medium transition-colors ${
                    hasViewed
                      ? 'text-gray-400 dark:text-gray-500'
                      : 'text-blue-600 group-hover:text-blue-700 dark:text-blue-400 dark:group-hover:text-blue-300'
                  }`}
                >
                  {hasViewed ? 'Read' : 'View full'}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {!isLoading && data?.length === 0 && <TableEmptyState title="No news is good news" message="There are no active company announcements right now." />}
    </div>
  );
}

// --- (F) Helper Components ---

const LoadingSpinner = () => (
  <div className="flex min-h-screen w-full items-center justify-center bg-gray-50/50 dark:bg-gray-950">
    <div className="flex flex-col items-center gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-500" />
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Loading communications...</p>
    </div>
  </div>
);

const TableLoader = () => (
  <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-12 dark:border-gray-800">
    <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
    <span className="mt-2 text-sm text-gray-500">Syncing data...</span>
  </div>
);

const ErrorDisplay = ({ error }: { error: Error }) => (
  <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-900/10">
    <div className="flex items-start gap-3">
      <AlertTriangle className="mt-0.5 h-5 w-5 text-red-600 dark:text-red-500" />
      <div>
        <h3 className="text-sm font-semibold text-red-800 dark:text-red-400">Failed to load data</h3>
        <p className="mt-1 text-sm text-red-600 dark:text-red-300">{error.message}</p>
      </div>
    </div>
  </div>
);

const TableEmptyState = ({ title, message }: { title: string, message: string }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 py-16 px-4 text-center dark:border-gray-800 dark:bg-gray-900/20">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
      <List className="h-6 w-6 text-gray-400" />
    </div>
    <h3 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">{message}</p>
  </div>
);

// --- (G) Announcement Modal Component ---

function AnnouncementModal({ announcement, onClose }: {
  announcement: Announcement;
  onClose: () => void;
}) {
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-md transition-opacity"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-lg animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()} 
      >
        <div className="overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
          
          {/* Modal Header */}
          <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5 dark:border-gray-800">
            <div className="pr-6">
              <span className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Official Announcement
              </span>
              <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-white">
                {announcement.title}
              </h2>
              <p className="mt-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                Posted {dayjs(announcement.createdAt).format("MMMM D, YYYY [at] h:mm A")}
              </p>
            </div>
            <button
              onClick={onClose}
              className="absolute right-5 top-5 rounded-full bg-gray-100 p-1.5 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
            <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
              <p style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>
                {announcement.message}
              </p>
            </div>
          </div>
          
          {/* Modal Footer */}
          <div className="border-t border-gray-100 bg-gray-50 px-6 py-4 dark:border-gray-800 dark:bg-gray-950">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Sent by Hantikaab Admin
              </span>
              <button
                onClick={onClose}
                className="rounded-xl bg-gray-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100 dark:focus:ring-white dark:focus:ring-offset-gray-900"
              >
                Acknowledge
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}