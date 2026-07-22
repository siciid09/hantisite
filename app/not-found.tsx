"use client";

import { useEffect, useState } from "react";

export default function Custom404() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
          100% { transform: translateY(0px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .hover-btn {
          transition: all 0.3s ease;
        }
        .hover-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(37, 211, 102, 0.3); /* WhatsApp green glow */
          background-color: #20BA59;
        }
      `}</style>

      <div style={styles.content}>
        <h1 style={styles.errorCode}>404</h1>
        <div style={styles.textWrapper}>
          <h2 style={styles.title}>Oops! Page Not Found</h2>
          <p style={styles.description}>
            It looks like the page you are looking for has vanished into the digital void. Let's get you back on track.
          </p>
          <a href="/" className="hover-btn" style={styles.button}>
            Return Home
          </a>
        </div>
      </div>
    </div>
  );
}

// --- STYLES OBJECT ---
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#0f172a', // Sleek dark slate background
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    color: '#f8fafc',
    position: 'fixed',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '0 24px',
    animation: 'fadeIn 0.8s ease-out forwards',
  },
  errorCode: {
    fontSize: 'clamp(8rem, 20vw, 15rem)',
    fontWeight: 900,
    margin: 0,
    lineHeight: 1,
    background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)', // WhatsApp brand colors
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animation: 'float 6s ease-in-out infinite',
    filter: 'drop-shadow(0px 10px 20px rgba(37, 211, 102, 0.2))',
  },
  textWrapper: {
    marginTop: '-20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    zIndex: 10,
  },
  title: {
    fontSize: '2rem',
    fontWeight: 700,
    marginBottom: '16px',
    color: '#ffffff',
  },
  description: {
    fontSize: '1.125rem',
    color: '#94a3b8',
    maxWidth: '450px',
    lineHeight: 1.6,
    marginBottom: '40px',
  },
  button: {
    display: 'inline-block',
    padding: '14px 32px',
    backgroundColor: '#25D366', // WhatsApp Green
    color: '#ffffff',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '1rem',
    borderRadius: '50px',
    letterSpacing: '0.5px',
  }
};