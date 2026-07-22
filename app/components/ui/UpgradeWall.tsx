// File: app/components/ui/UpgradeWall.tsx
"use client";

import React from 'react';
import Link from 'next/link';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';
import { PlanType, checkFeatureAccess, PlanFeatures } from '@/lib/planLimits';

interface UpgradeWallProps {
  children: React.ReactNode;
  userPlan: PlanType;
  requiredFeature: keyof PlanFeatures;
  title: string;
  description: string;
  recommendedPlan?: string;
}

export const UpgradeWall: React.FC<UpgradeWallProps> = ({ 
  children, 
  userPlan, 
  requiredFeature, 
  title, 
  description,
  recommendedPlan = "Pro"
}) => {
  // Check if the user's plan allows this feature
  const hasAccess = checkFeatureAccess(userPlan, requiredFeature) as boolean;

  // If they have access, just render the normal content
  if (hasAccess) {
    return <>{children}</>;
  }

  // If they DON'T have access, render the content blurred out with a paywall on top
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      
      {/* The actual content, blurred and unclickable */}
      <div className="pointer-events-none select-none opacity-40 blur-[6px] transition-all duration-500">
        {children}
      </div>

      {/* The Paywall Overlay */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/40 dark:bg-black/40 p-6 backdrop-blur-sm">
        <div className="max-w-md text-center bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 transform transition-all hover:scale-105">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
            <Lock className="h-8 w-8" />
          </div>
          
          <h3 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            {title}
          </h3>
          
          <p className="mb-6 text-gray-500 dark:text-gray-400">
            {description} Upgrade to the <span className="font-bold text-blue-600 dark:text-blue-400">{recommendedPlan} Plan</span> to unlock this and scale your business.
          </p>

          <Link 
            href="/subscription" 
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/30 transition-all hover:from-blue-700 hover:to-cyan-600 active:scale-95"
          >
            <Sparkles className="h-4 w-4" />
            Upgrade to {recommendedPlan}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          
          <p className="mt-4 text-xs text-gray-400">
            Current Plan: <span className="uppercase font-semibold">{userPlan}</span>
          </p>
        </div>
      </div>
    </div>
  );
};