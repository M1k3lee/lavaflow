'use client'

import { useEffect, useState } from 'react'
import { formatNumber } from '@/lib/utils'

interface RealTimeMetricsProps {
  metrics: any
}

export function RealTimeMetrics({ metrics }: RealTimeMetricsProps) {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  if (!metrics) {
    return null
  }

  const totalRelays = metrics.providers?.reduce((sum: number, p: any) => sum + (p.relay_count || 0), 0) || 0
  const avgQoS = metrics.providers?.length > 0
    ? (metrics.providers.reduce((sum: number, p: any) => sum + (p.qos_score || 0), 0) / metrics.providers.length).toFixed(1)
    : '0.0'

  return (
    <div className="bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-lg p-6 mb-8 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">⚡ Real-Time Metrics</h2>
          <p className="text-gray-400 text-sm">Live network performance data</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-green-400 text-sm font-medium">Live</span>
          </div>
          <p className="text-gray-400 text-xs">{currentTime.toLocaleTimeString()}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
          <p className="text-xs text-gray-400 mb-1">Network Status</p>
          <p className="text-lg font-bold text-green-400">Operational</p>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
          <p className="text-xs text-gray-400 mb-1">Active Providers</p>
          <p className="text-lg font-bold text-white">{metrics.total_providers || 0}</p>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
          <p className="text-xs text-gray-400 mb-1">Total Relays</p>
          <p className="text-lg font-bold text-white">{formatNumber(totalRelays)}</p>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
          <p className="text-xs text-gray-400 mb-1">Avg QoS Score</p>
          <p className="text-lg font-bold text-white">{avgQoS}</p>
        </div>
      </div>
      {metrics.timestamp && (
        <div className="mt-4 pt-4 border-t border-slate-700">
          <p className="text-xs text-gray-400 text-center">
            Last updated: {new Date(metrics.timestamp).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  )
}



