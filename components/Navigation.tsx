'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'

const navItems = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/explorer', label: 'Explorer', icon: '🔍' },
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/calculator', label: 'Calculator', icon: '💰' },
  { href: '/generator', label: 'Deployer', icon: '🚀' },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 shadow-lg shadow-black/20">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group">
            <span className="text-3xl group-hover:scale-110 transition-transform">🌋</span>
            <Logo size="sm" />
          </Link>
          
          <div className="flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  pathname === item.href
                    ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg shadow-orange-500/30'
                    : 'text-gray-400 hover:bg-slate-800 hover:text-white hover:border-slate-700 border border-transparent'
                )}
              >
                <span className="mr-2">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}

