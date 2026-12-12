import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'Nivaran AI — Community-Powered Civic Resolution',
  description: 'AI platform that clusters citizen complaints into community incidents, routes them to municipal departments, and tracks resolution with independent citizen verification.',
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '16px',
              background: 'rgba(15,10,30,0.95)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: '#fff',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '14px',
              backdropFilter: 'blur(12px)',
            },
            success: { iconTheme: { primary: '#8b3dff', secondary: 'white' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: 'white' } },
          }}
        />
      </body>
    </html>
  )
}
