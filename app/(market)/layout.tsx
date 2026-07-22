import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
// 1. Import the ThemeProvider from next-themes
import { ThemeProvider } from 'next-themes';
import '../globals.css';

// Configure your font
const roboto = Roboto({
  weight: ['400', '500', '700', '900'],
  subsets: ['latin'],
  variable: '--font-roboto',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Hantikaab | The Global Marketplace',
  description: 'Shop verified products from modern merchants globally.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // FIX #1: suppressHydrationWarning is MANDATORY for next-themes to work without crashing.
    // It tells Next.js not to panic when the server renders Light mode but the user's saved preference is Dark.
    <html lang="en" suppressHydrationWarning>
      
      {/* FIX #2: Ensure your body uses dynamic colors (bg-background dark:bg-background-dark) 
          If you hardcode 'bg-slate-950' here, the screen will NEVER turn white! */}
      <body 
        className={`${roboto.variable} font-sans bg-background dark:bg-background-dark text-text dark:text-text-dark antialiased transition-colors duration-300`}
      >
        
        {/* FIX #3: The ThemeProvider MUST wrap {children} and MUST have attribute="class" 
            so it knows to toggle the Tailwind '.dark' class on the HTML tag. */}
        <ThemeProvider 
          attribute="class" 
          defaultTheme="system" 
          enableSystem 
          disableTransitionOnChange={false}
        >
          {children}
        </ThemeProvider>

      </body>
    </html>
  );
}