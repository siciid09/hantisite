"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import useSWR from "swr";
import { auth } from "@/lib/firebaseConfig";
import {
  ArrowLeft,
  Clock,
  BookOpen,
  CheckCircle2,
  FileText,
  Download,
  Share2,
  ThumbsUp,
  ThumbsDown,
  ChevronRight,
  ChevronLeft,
  Loader2,
  AlertTriangle,
  Bookmark,
  Sparkles,
  Layers
} from "lucide-react";

// -----------------------------------------------------------------------------
// Types & Secured Fetcher
// -----------------------------------------------------------------------------

interface Resource {
  title: string;
  fileSize: string;
  url: string;
}

interface Step {
  title: string;
  description: string;
}

interface TutorialDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  videoUrl: string;
  content: string; // Rich text / overview
  keyTakeaways?: string[];
  steps?: Step[];
  resources?: Resource[];
  prevTutorial?: { id: string; title: string };
  nextTutorial?: { id: string; title: string };
}

// Secured fetcher that grabs the Firebase Auth token
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  const headers: HeadersInit = {};
  
  if (user) {
    const token = await user.getIdToken();
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    throw new Error("You must be logged in to view this tutorial.");
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || `Failed to load tutorial: ${res.status}`);
  }
  return res.json();
};

// -----------------------------------------------------------------------------
// Main Single Tutorial Page Component
// -----------------------------------------------------------------------------

export default function SingleTutorialPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  // Unwrap params for Next.js App Router compatibility
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const tutorialId = resolvedParams.id;

  const [isCompleted, setIsCompleted] = useState(false);
  const [feedback, setFeedback] = useState<"like" | "dislike" | null>(null);
  const [copied, setCopied] = useState(false);

  // Fetch tutorial data dynamically from API endpoint
  const { data: tutorial, error, isLoading } = useSWR<TutorialDetail>(
    `/api/tutorials/${tutorialId}`,
    fetcher
  );

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pt-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100 md:p-8">
      <div className="mx-auto max-w-7xl">
        
        {/* --- Top Navigation Bar --- */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/tutorials"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-gray-900/5 transition-all hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:ring-white/10 dark:hover:bg-gray-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Learning Center
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-gray-900/5 transition-all hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:ring-white/10 dark:hover:bg-gray-700"
            >
              <Share2 className="h-4 w-4" />
              {copied ? "Copied!" : "Share Module"}
            </button>

            <button
              onClick={() => setIsCompleted(!isCompleted)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition-all ${
                isCompleted
                  ? "bg-emerald-600 text-white hover:bg-emerald-500"
                  : "bg-blue-600 text-white hover:bg-blue-500"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? "Completed" : "Mark as Complete"}
            </button>
          </div>
        </div>

        {/* --- Loading State --- */}
        {isLoading && (
          <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            <p className="text-sm font-medium text-gray-500">Loading module contents...</p>
          </div>
        )}

        {/* --- Error State --- */}
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6" />
              <div>
                <h3 className="font-bold">Failed to load tutorial</h3>
                <p className="text-sm">{error.message}</p>
              </div>
            </div>
          </div>
        )}

        {/* --- Main Content View --- */}
        {!isLoading && !error && tutorial && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            
            {/* Left Column: Video Player & Text Documentation (8 cols) */}
            <div className="space-y-8 lg:col-span-8">
              
              {/* Header Title Info */}
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                    <BookOpen className="h-3.5 w-3.5" />
                    {tutorial.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                    <Clock className="h-3.5 w-3.5" />
                    {tutorial.duration} video lesson
                  </span>
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white md:text-4xl">
                  {tutorial.title}
                </h1>
                <p className="mt-2 text-base leading-relaxed text-gray-600 dark:text-gray-300">
                  {tutorial.description}
                </p>
              </div>

              {/* Video Player Container */}
              <div className="overflow-hidden rounded-2xl border border-gray-200/60 bg-black shadow-lg ring-1 ring-gray-900/5 dark:border-gray-800">
                <div className="relative aspect-video w-full">
                  {tutorial.videoUrl ? (
                    <iframe
                      src={tutorial.videoUrl}
                      title={tutorial.title}
                      className="h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-500">
                      Video stream not available for this module.
                    </div>
                  )}
                </div>
              </div>

              {/* Text Documentation & Step-by-Step Guide */}
              <div className="rounded-2xl border border-gray-200/60 bg-white p-6 shadow-sm ring-1 ring-gray-900/5 dark:border-gray-700/60 dark:bg-gray-800/90 dark:ring-white/5 md:p-8">
                
                {/* Overview Text */}
                <section className="prose prose-blue max-w-none dark:prose-invert">
                  <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    Module Overview & Written Guide
                  </h2>
                  <p className="mt-3 leading-relaxed text-gray-600 dark:text-gray-300">
                    {tutorial.content || tutorial.description}
                  </p>
                </section>

                {/* Step by Step Operations */}
                {tutorial.steps && tutorial.steps.length > 0 && (
                  <section className="mt-8 border-t border-gray-100 pt-8 dark:border-gray-700/50">
                    <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">
                      Step-by-Step Execution
                    </h3>
                    <div className="space-y-6">
                      {tutorial.steps.map((step, idx) => (
                        <div key={idx} className="flex gap-4">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                            {idx + 1}
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900 dark:text-white">
                              {step.title}
                            </h4>
                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                              {step.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Key Takeaways Box */}
                {tutorial.keyTakeaways && tutorial.keyTakeaways.length > 0 && (
                  <section className="mt-8 rounded-xl bg-blue-50/50 p-5 ring-1 ring-blue-100 dark:bg-blue-950/20 dark:ring-blue-900/30">
                    <h3 className="flex items-center gap-2 font-bold text-blue-900 dark:text-blue-300">
                      <Sparkles className="h-4 w-4" />
                      Key Concept Takeaways
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {tutorial.keyTakeaways.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-blue-950 dark:text-blue-200">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Helpful Feedback Section */}
                <div className="mt-8 flex flex-wrap items-center justify-between border-t border-gray-100 pt-6 dark:border-gray-700/50">
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Was this lesson clear and helpful?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setFeedback("like")}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all ${
                        feedback === "like"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <ThumbsUp className="h-4 w-4" /> Yes
                    </button>
                    <button
                      onClick={() => setFeedback("dislike")}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all ${
                        feedback === "dislike"
                          ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <ThumbsDown className="h-4 w-4" /> No
                    </button>
                  </div>
                </div>
              </div>

              {/* Module Bottom Navigation (Previous / Next) */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                {tutorial.prevTutorial ? (
                  <Link
                    href={`/tutorials/${tutorial.prevTutorial.id}`}
                    className="group flex items-center gap-3 rounded-2xl border border-gray-200/60 bg-white p-4 shadow-sm ring-1 ring-gray-900/5 transition-all hover:border-blue-300 dark:border-gray-700/60 dark:bg-gray-800"
                  >
                    <ChevronLeft className="h-5 w-5 text-gray-400 group-hover:text-blue-600" />
                    <div>
                      <p className="text-xs font-semibold uppercase text-gray-400">Previous Module</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{tutorial.prevTutorial.title}</p>
                    </div>
                  </Link>
                ) : <div />}

                {tutorial.nextTutorial ? (
                  <Link
                    href={`/tutorials/${tutorial.nextTutorial.id}`}
                    className="group flex items-center justify-end gap-3 rounded-2xl border border-gray-200/60 bg-white p-4 text-right shadow-sm ring-1 ring-gray-900/5 transition-all hover:border-blue-300 dark:border-gray-700/60 dark:bg-gray-800"
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase text-gray-400">Next Module</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{tutorial.nextTutorial.title}</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600" />
                  </Link>
                ) : <div />}
              </div>
            </div>

            {/* Right Sidebar: Resources & Fast Navigation (4 cols) */}
            <div className="space-y-6 lg:col-span-4">
              
              {/* Quick Outline Card */}
              <div className="rounded-2xl border border-gray-200/60 bg-white p-6 shadow-sm ring-1 ring-gray-900/5 dark:border-gray-700/60 dark:bg-gray-800/90 dark:ring-white/5">
                <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-white">
                  <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  Lesson Contents
                </h3>
                <nav className="mt-4 flex flex-col space-y-2 text-sm">
                  <a href="#" className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 font-medium text-blue-600 dark:bg-gray-700/50 dark:text-blue-400">
                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                    1. Video Lesson Demonstration
                  </a>
                  <a href="#" className="flex items-center gap-2 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/30">
                    <span className="h-2 w-2 rounded-full bg-gray-300 dark:bg-gray-600" />
                    2. Written Overview & Workflow
                  </a>
                  <a href="#" className="flex items-center gap-2 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/30">
                    <span className="h-2 w-2 rounded-full bg-gray-300 dark:bg-gray-600" />
                    3. Step-by-Step Operations
                  </a>
                  <a href="#" className="flex items-center gap-2 rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/30">
                    <span className="h-2 w-2 rounded-full bg-gray-300 dark:bg-gray-600" />
                    4. Downloadable Materials
                  </a>
                </nav>
              </div>

              {/* Downloadable Materials Box */}
              {tutorial.resources && tutorial.resources.length > 0 && (
                <div className="rounded-2xl border border-gray-200/60 bg-white p-6 shadow-sm ring-1 ring-gray-900/5 dark:border-gray-700/60 dark:bg-gray-800/90 dark:ring-white/5">
                  <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-white">
                    <Download className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    Module Downloads
                  </h3>
                  <div className="mt-4 space-y-3">
                    {tutorial.resources.map((file, idx) => (
                      <a
                        key={idx}
                        href={file.url}
                        download
                        className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 p-3 transition-all hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900/50 dark:hover:bg-gray-700/50"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <Bookmark className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                          <div className="truncate">
                            <p className="truncate text-xs font-bold text-gray-900 dark:text-white">{file.title}</p>
                            <p className="text-[11px] text-gray-400">{file.fileSize}</p>
                          </div>
                        </div>
                        <Download className="h-4 w-4 shrink-0 text-gray-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Need Extra Support Banner */}
              <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white shadow-sm">
                <h3 className="text-base font-bold">Have Questions?</h3>
                <p className="mt-1.5 text-xs text-blue-100">
                  Need help setting up this module for your business? Submit a ticket directly to support.
                </p>
                <Link
                  href="/settings"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-600 shadow-sm transition-all hover:bg-blue-50"
                >
                  Contact Support
                </Link>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}