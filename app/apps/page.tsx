"use client";

import { useEffect, useState } from "react";

export default function RedirectPage() {
  // We use state to ensure the spinner renders only after mounting to avoid hydration mismatch
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // --- CONFIGURATION ---
    const WEB_URL = "https://hantikaab.hiigsitech.com/";
    const ANDROID_URL = "https://play.google.com/store/apps/details?id=com.hantikaab.app&fbclid=IwY2xjawPkYAJleHRuA2FlbQIxMABicmlkETFhZzRpcDl6VGdZV2ZRMDRJc3J0YwZhcHBfaWQQMjIyMDM5MTc4ODIwMDg5MgABHgFLrPxXRDXQM3ysUI_iZ1Rj44Ezlevct-HriSrfb-54VjQiOCAHkMhNkRPU_aem_XF58QgPXmWn39FhOYJ0EQg";

    // --- ROBUST DETECTION LOGIC ---
    const detectAndroid = () => {
      if (typeof navigator === "undefined") return false;

      const ua = navigator.userAgent.toLowerCase();
      const platform = navigator.platform ? navigator.platform.toLowerCase() : "";

      // 1. Check User-Agent Client Hints (Modern Android)
      // @ts-ignore
      if (navigator.userAgentData?.platform === "Android") {
        return true;
      }

      // 2. Regex check on User Agent
      if (/android/i.test(ua)) {
        return true;
      }

      // 3. Fallback: Linux platform + Touch enabled (likely Android)
      if (/linux/.test(platform) && !/pc|desktop|mac|iphone|ipad|ipod/.test(ua)) {
        if (navigator.maxTouchPoints > 0) {
          return true;
        }
      }

      return false;
    };

    // --- ACTION ---
    const isAndroid = detectAndroid();

    const timer = setTimeout(() => {
      if (isAndroid) {
        window.location.replace(ANDROID_URL);
      } else {
        window.location.replace(WEB_URL);
      }
    }, 1000);

    return () => clearTimeout(timer);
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
      <p style={styles.text}>Redirecting to Hantikaab...</p>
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
    borderTopColor: '#0F52BA', // Hantikaab Blue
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
