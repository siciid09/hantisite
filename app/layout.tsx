import './globals.css'
import "react-day-picker/dist/style.css";
import React from 'react'
import { AuthProvider } from '@/app/contexts/AuthContext'
import ThemeProviderWrapper from './providers/ThemeProvider'
import { SettingsProvider } from './contexts/SettingsContext'
import { BranchProvider } from "@/app/contexts/BranchContext";
export const metadata = {
  title: 'Hantikaab',
  description: 'Manage your business',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100 min-h-screen font-sans transition-colors duration-200">
        <ThemeProviderWrapper>
          <AuthProvider>
           <SettingsProvider>
  <BranchProvider>
    <main>{children}</main>
  </BranchProvider>
</SettingsProvider>
          </AuthProvider>
        </ThemeProviderWrapper>
      </body>
    </html>
  )
}