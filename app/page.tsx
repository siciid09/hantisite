import type { Metadata } from 'next';
import HomeUI from './components/home'; // Ensure this path matches your folder structure

export const metadata: Metadata = {
  // 1. Primary SEO (Title & Description are the most important)
  title: 'HantiKaab | The Ultimate POS & Business Management System',
  description: 'Unify your POS, inventory, sales, and caymis tracking into one intelligent platform. Built for modern businesses to stop juggling apps and start growing.',
  
  // 2. Keywords (Helps with local and niche search intent)
  keywords: [
    'POS system', 
    'business management software', 
    'inventory tracker', 
    'caymis management',
    'accounting software',
    'Somali business software',
    'HantiKaab',
    'Hiigsi Technology'
  ],

  // 3. Authorship & Robots
  authors: [{ name: 'Hiigsi Technology' }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // 4. Open Graph (Crucial for WhatsApp, Facebook, and LinkedIn sharing)
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://hantikaab.hiigsitech.com',
    siteName: 'HantiKaab',
    title: 'HantiKaab | Smarter Business Management',
    description: 'Transform your business from messy ledgers to real-time analytics. Start your 14-day free trial today.',
    images: [
      {
        url: 'https://hantikaab.hiigsitech.com/og-image.jpg', // Create a 1200x630px promo image and put it in your /public folder
        width: 1200,
        height: 630,
        alt: 'HantiKaab Dashboard Preview',
      },
    ],
  },

  // 5. Twitter Card (For X/Twitter sharing)
  twitter: {
    card: 'summary_large_image',
    title: 'HantiKaab | Smarter Business Management',
    description: 'Unify your POS, inventory, and sales into one intelligent platform.',
    images: ['https://hantikaab.hiigsitech.com/og-image.jpg'],
  },

  // 6. App Links (Promotes your mobile apps directly in mobile search results)
  appLinks: {
    ios: {
      url: 'https://hantikaab.hiigsitech.com/apps',
      app_name: 'HantiKaab',
    },
    android: {
      package: 'com.hiigsitech.hantikaab',
      app_name: 'HantiKaab',
    },
  },
};

export default function HomePage() {
  return (
    <main>
      {/* This renders your client-side interactive UI. 
        Search engines will see the metadata above, and users will see the UI below.
      */}
      <HomeUI />
    </main>
  );
}