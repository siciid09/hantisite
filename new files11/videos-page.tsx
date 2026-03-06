'use client';

import { useEffect } from 'react';

export default function YouTubeAutoRedirect() {
  useEffect(() => {
    const videoId = 'MkmRgXjN-7A';

    // Web URL (your exact link)
    const webUrl = 'https://www.youtube.com/watch?v=MkmRgXjN-7A';

    // Detect OS
    const userAgent =
      navigator.userAgent || navigator.vendor || (window as any).opera;

    const isAndroid = /android/i.test(userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(userAgent);

    if (isAndroid) {
      // Android: YouTube App → fallback to browser
      const intentUrl = `intent://www.youtube.com/watch?v=${videoId}#Intent;package=com.google.android.youtube;scheme=https;S.browser_fallback_url=${encodeURIComponent(
        webUrl
      )};end`;

      window.location.href = intentUrl;
    } else if (isIOS) {
      // iOS: Try app, then fallback
      const appUrl = `youtube://watch?v=${videoId}`;
      const start = Date.now();

      window.location.href = appUrl;

      setTimeout(() => {
        if (Date.now() - start < 2000) {
          window.location.href = webUrl;
        }
      }, 500);
    } else {
      // Desktop
      window.location.href = webUrl;
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-black text-white">
      <p className="mb-4 text-lg">Redirecting to YouTube…</p>
      <a
        href="https://www.youtube.com/watch?v=MkmRgXjN-7A"
        className="text-blue-400 underline"
      >
        Click here if not redirected
      </a>
    </div>
  );
}
