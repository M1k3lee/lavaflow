'use client'

import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function Logo({ className, size = 'md' }: LogoProps) {
  const sizes = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
  }

  return (
    <div className={cn('font-pixel', sizes[size], className)}>
      <span className="inline-block" style={{
        fontFamily: 'monospace',
        fontWeight: 'bold',
        letterSpacing: '0.05em',
        textShadow: `
          2px 2px 0px #000,
          0px 0px 0px #000,
          -1px -1px 0px #000,
          1px 1px 0px #fff
        `,
        imageRendering: 'pixelated',
        WebkitFontSmoothing: 'none',
        fontSmooth: 'never',
      }}>
        🌋 LavaFlow
      </span>
    </div>
  )
}



