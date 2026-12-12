import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Nivaran AI — Community-Powered Civic Issue Resolution',
  description:
    'AI-powered platform that clusters citizen complaints into community incidents, routes them to the right municipal department, and tracks resolution with independent citizen verification.',
  keywords: 'civic, municipal, grievance, India, AI, community, Bhashini, smart city',
  openGraph: {
    title: 'Nivaran AI',
    description: 'Report. Cluster. Resolve. Verify.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '12px',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#4f46e5', secondary: 'white' } },
            error: { iconTheme: { primary: '#dc2626', secondary: 'white' } },
          }}
        />
      </body>
    </html>
  )
}
