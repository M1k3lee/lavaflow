'use client'

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ActivityWidgetProps {
  title: string
  icon?: string
  children: ReactNode
  className?: string
  footer?: ReactNode
}

export function ActivityWidget({ title, icon, children, className, footer }: ActivityWidgetProps) {
  return (
    <div className={cn('activity-widget', className)}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          {icon && <span className="text-2xl">{icon}</span>}
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
      </div>
      <div className="space-y-3">
        {children}
      </div>
      {footer && (
        <div className="mt-4 pt-4 border-t border-slate-800">
          {footer}
        </div>
      )}
    </div>
  )
}



