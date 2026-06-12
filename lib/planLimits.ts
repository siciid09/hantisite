// File: lib/planLimits.ts

export type PlanType = 'trial' | 'basic' | 'pro' | 'business';

export interface PlanFeatures {
  // Hard Limits
  maxProducts: number;
  maxBranches: number;
  maxUsers: number;
  maxCustomers: number;
  maxSuppliers: number;
  
  // Feature Flags (Booleans)
  hasReports: boolean;
  hasAdvancedAnalytics: boolean;
  hasHR: boolean;
  hasDebts: boolean; // Caymis tracking
  hasCustomInvoice: boolean;
  hasOfflineMode: boolean;
  hasWhatsAppReminders: boolean;
}

export const PLAN_LIMITS: Record<PlanType, PlanFeatures> = {
  trial: {
    // Trial gets a taste of everything to hook them, but with reasonable limits to prevent abuse
    maxProducts: 1000,
    maxBranches: 2,
    maxUsers: 5,
    maxCustomers: 500,
    maxSuppliers: 100,
    hasReports: true,
    hasAdvancedAnalytics: true,
    hasHR: true,
    hasDebts: true,
    hasCustomInvoice: true,
    hasOfflineMode: true,
    hasWhatsAppReminders: false, // Expensive feature, hide in trial
  },
  basic: {
    // The entry-level tier for small, single-location shops
    maxProducts: 500,
    maxBranches: 1,
    maxUsers: 2,
    maxCustomers: 200,
    maxSuppliers: 50,
    hasReports: false,
    hasAdvancedAnalytics: false,
    hasHR: false,
    hasDebts: false,
    hasCustomInvoice: false,
    hasOfflineMode: true,
    hasWhatsAppReminders: false,
  },
  pro: {
    // The sweet-spot for growing businesses
    maxProducts: 5000,
    maxBranches: 3,
    maxUsers: 10,
    maxCustomers: 5000,
    maxSuppliers: 500,
    hasReports: true,
    hasAdvancedAnalytics: false, // Save the best charts for Business
    hasHR: true,
    hasDebts: true,
    hasCustomInvoice: false,
    hasOfflineMode: true,
    hasWhatsAppReminders: false,
  },
  business: {
    // The VIP unlimited tier
    maxProducts: 999999, // Practically unlimited
    maxBranches: 999999,
    maxUsers: 999999,
    maxCustomers: 999999,
    maxSuppliers: 999999,
    hasReports: true,
    hasAdvancedAnalytics: true,
    hasHR: true,
    hasDebts: true,
    hasCustomInvoice: true,
    hasOfflineMode: true,
    hasWhatsAppReminders: true, // The anchor feature!
  }
};

/**
 * Utility function to quickly check if a store has access to a specific feature.
 * Usage: const canViewReports = checkFeatureAccess('basic', 'hasReports');
 */
export const checkFeatureAccess = (plan: PlanType, feature: keyof PlanFeatures): boolean | number => {
  const currentPlan = PLAN_LIMITS[plan] || PLAN_LIMITS['basic']; // Fallback to basic
  return currentPlan[feature];
};