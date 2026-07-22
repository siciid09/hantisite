"use client";

import React, { useState } from "react";

export default function SeedCurrenciesBtn() {
  const [loading, setLoading] = useState(false);

  const uploadCurrencies = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/seed-currencies", {
        method: "POST",
      });

      if (res.ok) {
        alert("✅ All currencies saved to a single document!");
      } else {
        alert("❌ Failed to add currencies.");
      }
    } catch (error) {
      console.error("Error calling API:", error);
      alert("❌ An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={uploadCurrencies}
      disabled={loading}
      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg disabled:opacity-50 transition-all"
    >
      {loading ? "Saving..." : "Save Currencies to DB"}
    </button>
  );
}