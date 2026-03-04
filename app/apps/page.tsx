"use client";

import { useEffect, useState } from "react";

export default function RedirectPage() {
  // We use state to ensure the spinner renders only after mounting to avoid hydration mismatch
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // --- CONFIGURATION ---
    // The wa.me link is the standard, fastest way to open WhatsApp chats across all devices.
    const WHATSAPP_URL = "https://wa.me/252653227084";

    // --- ACTION ---
    // Immediate redirection without any setTimeout delay
    window.location.replace(WHATSAPP_URL);
  }, []);

  if (!mounted) return null;

  return (
    <div style={styles.container}>
      {/* We inject the keyframes style tag here for the animation */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
      
      <div style={styles.spinner}></div>
      <p style={styles.text}>Redirecting to WhatsApp...</p>
    </div>
  );
}

// --- STYLES OBJECT (No TS Errors) ---
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#f8f9fa',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 9999,
  },
  spinner: {
    width: '45px',
    height: '45px',
    border: '4px solid rgba(0, 0, 0, 0.08)',
    borderRadius: '50%',
    borderTopColor: '#25D366', // Changed to WhatsApp Green
    animation: 'spin 0.9s cubic-bezier(0.6, 0.2, 0.4, 0.8) infinite',
    marginBottom: '24px',
  },
  text: {
    fontSize: '15px',
    color: '#444',
    fontWeight: 600,
    letterSpacing: '0.3px',
    animation: 'pulse 1.5s infinite ease-in-out',
    margin: 0,
  }
};