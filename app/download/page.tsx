// app/download/page.tsx
"use client";

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function DownloadRedirectPage() {
  const [loading, setLoading] = useState(true);
  const [isAndroid, setIsAndroid] = useState<boolean | null>(null);
  const [detectedOS, setDetectedOS] = useState("Desktop");

  useEffect(() => {
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    let currentOS = "Desktop";
    let androidCheck = false;

    if (/android/i.test(userAgent)) {
      androidCheck = true;
      currentOS = "Android";
    } else if (/iPad|iPhone|iPod/.test(userAgent)) {
      currentOS = "iOS (iPhone/iPad)";
    } else if (/Win/.test(userAgent)) {
      currentOS = "Windows";
    } else if (/Mac/.test(userAgent)) {
      currentOS = "Mac";
    }

    setDetectedOS(currentOS);
    setIsAndroid(androidCheck);

    // Send analytics data to the backend API route
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceType: currentOS,
        action: androidCheck ? 'android_redirect' : 'non_android_modal_view'
      })
    }).finally(() => {
      if (androidCheck) {
        // Safe redirect to Google Play Store after logging
        window.location.replace("https://play.google.com/store/apps/details?id=com.myguri.me");
      } else {
        setLoading(false);
      }
    });
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white">
        <div className="relative flex flex-col items-center">
          <div className="relative w-24 h-24 mb-6">
            <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-75"></div>
            <div className="relative w-24 h-24 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xl shadow-lg border-4 border-white">
              GuriUp
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">GuriUp</h1>
          <div className="flex items-center gap-2">
            <Loader2 className="w-5 h-5 text-emerald-600 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden selection:bg-emerald-100 selection:text-emerald-900">
      {/* Background blobs styling */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-1000"></div>
      </div>

      <div className="relative w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
        <div className="pt-8 pb-6 flex flex-col items-center text-center border-b border-gray-100">
          <div className="w-20 h-20 rounded-full bg-emerald-600 text-white font-bold text-lg flex items-center justify-center shadow-lg border-4 border-white mb-4">GuriUp</div>
          <h2 className="text-2xl font-bold text-slate-800">GuriUp</h2>
          <p className="text-slate-500 text-sm font-medium">The modern platform for you</p>
        </div>

        <div className="p-8">
          <div className="text-center mb-6">
            <p className="text-slate-600 text-lg leading-relaxed">
              Hi there! It looks like you're browsing from <br />
              <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                {detectedOS}
              </span>.
            </p>
          </div>

          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 rounded-xl p-4 flex items-start gap-3 mb-6">
            <div className="bg-amber-100 p-1.5 rounded-full shrink-0 text-amber-600">⚠️</div>
            <div>
              <h3 className="font-bold text-amber-900 text-sm">Android Exclusive</h3>
              <p className="text-amber-800/80 text-sm mt-1">GuriUp is currently optimized specifically for the Android ecosystem.</p>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 font-medium mb-6">
            We are crafting the iOS and Web experience as we speak. Stay tuned!
          </p>

          <a href="https://play.google.com/store/apps/details?id=com.myguri.me" target="_blank" rel="noopener noreferrer"
             className="group flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-emerald-600/20 active:scale-95">
            <span>View on Google Play Store</span>
          </a>
        </div>
      </div>
    </div>
  );
}