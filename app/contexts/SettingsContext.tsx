"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { auth } from "@/lib/firebaseConfig"; 

interface SettingsContextType {
  currencies: string[];
  primaryCurrency: string;
  isLoading: boolean;
  updateCurrencies: (newCurrencies: string[]) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [currencies, setCurrencies] = useState<string[]>(["USD"]); // Fallback
  const [isLoading, setIsLoading] = useState(true);

  // Fetch from DB on load, listening for Firebase auth state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken();
          const res = await fetch("/api/settings", {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (res.ok) {
            const data = await res.json();
            if (data.currencies && Array.isArray(data.currencies) && data.currencies.length > 0) {
              setCurrencies(data.currencies);
            }
          }
        } catch (error) {
          console.error("Failed to load settings:", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        // No user is logged in
        setIsLoading(false);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  // Update DB and Local State
  const updateCurrencies = async (newCurrencies: string[]) => {
    if (!auth.currentUser) return;

    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currencies: newCurrencies })
      });

      if (res.ok) {
        setCurrencies(newCurrencies); // Update globally instantly
      } else {
        console.error("Failed to update currencies on the server");
      }
    } catch (error) {
      console.error("Error updating currencies:", error);
    }
  };

  return (
    <SettingsContext.Provider 
      value={{ 
        currencies, 
        primaryCurrency: currencies[0] || "USD", 
        isLoading, 
        updateCurrencies 
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};