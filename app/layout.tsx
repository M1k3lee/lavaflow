import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import 'leaflet/dist/leaflet.css'
import './globals.css'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'
import { LavaFlowBackground } from '@/components/LavaFlowBackground'
import { GlobalBlockFetcher } from '@/components/GlobalBlockFetcher'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'LavaFlow.xyz - Lava Network Analytics Platform',
  description: 'Advanced blockchain analytics and developer platform for Lava Network',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex flex-col min-h-screen`} suppressHydrationWarning>
        <LavaFlowBackground />
        <GlobalBlockFetcher />
        <Navigation />
        <main className="relative z-10 flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  )
}

