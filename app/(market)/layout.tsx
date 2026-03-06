import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';

// ============================================================================
// 🌍 FULL E-COMMERCE SEO CONFIGURATION
// ============================================================================
export const metadata: Metadata = {
  title: {
    default: 'Hantikaab Marketplace | The World\'s Products in One Place',
    template: '%s | Hantikaab', // e.g., "Daryeel Pharmacy | Hantikaab"
  },
  description: 'Shop verified products from modern merchants globally on Hantikaab. Experience seamless shopping, secure checkout, and fast delivery.',
  keywords: ['marketplace', 'ecommerce', 'Hantikaab', 'online shopping', 'secure checkout', 'global merchants'],
  authors: [{ name: 'Hantikaab' }],
  creator: 'Hantikaab',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://hantikaab.com', // Replace with your actual domain
    title: 'Hantikaab Marketplace',
    description: 'Shop verified products from modern merchants globally.',
    siteName: 'Hantikaab',
    images: [
      {
        url: '/marketplace-og-image.jpg', // Add a nice banner image to your public folder
        width: 1200,
        height: 630,
        alt: 'Hantikaab Global Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hantikaab Marketplace',
    description: 'Shop verified products from modern merchants globally.',
    creator: '@hantikaab', // Replace with your actual Twitter handle
    images: ['/marketplace-og-image.jpg'],
  },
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
};

// ============================================================================
// 🏗️ MARKETPLACE TEMPLATE WRAPPER
// ============================================================================
export default function MarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // We apply the specific marketplace background colors here so they don't leak 
    // into your main dashboard/SaaS app.
    <div className="min-h-screen bg-background dark:bg-background-dark text-text dark:text-text-dark antialiased transition-colors duration-300">
      
      {/* We wrap only the marketplace in the ThemeProvider. 
        If your main app already has a ThemeProvider in the root layout, 
        you can safely remove this wrapper and just render {children} directly.
      */}
      <ThemeProvider 
        attribute="class" 
        defaultTheme="system" 
        enableSystem 
        disableTransitionOnChange={false}
      >
        {children}
      </ThemeProvider>
      
    </div>
  );
}