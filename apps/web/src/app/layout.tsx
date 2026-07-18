import type { Metadata, Viewport } from 'next'
import './globals.css'
import { ConsentBanner } from '@/components/ConsentBanner'

export const metadata: Metadata = {
  title: "Skipper's Quiz",
  description: 'Test your maritime knowledge. Navigate from Deckhand to Ocean Master.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: "Skipper's Quiz",
  },
}

export const viewport: Viewport = {
  themeColor: '#F7F3EC',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="min-h-screen bg-sand-100 text-navy-700">
        {children}
        <ConsentBanner />
      </body>
    </html>
  )
}
