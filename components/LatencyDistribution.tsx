'use client'

import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'
import { ProviderMetrics } from '@/lib/alerts'

interface LatencyDistributionProps {
  providers: ProviderMetrics[]
}

export function LatencyDistribution({ providers }: LatencyDistributionProps) {
  const distribution = useMemo(() => {
    const ranges = [
      { name: '< 50ms', min: 0, max: 50, color: '#10b981' },
      { name: '50-100ms', min: 50, max: 100, color: '#22c55e' },
      { name: '100-150ms', min: 100, max: 150, color: '#eab308' },
      { name: '150-200ms', min: 150, max: 200, color: '#f59e0b' },
      { name: '200-300ms', min: 200, max: 300, color: '#f97316' },
      { name: '> 300ms', min: 300, max: Infinity, color: '#ef4444' },
    ]

    return ranges.map(range => ({
      range: range.name,
      count: providers.filter(p => p.latency_ms >= range.min && p.latency_ms < range.max).length,
      color: range.color,
    }))
  }, [providers])

  if (providers.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">📊 Latency Distribution</h3>
        <p className="text-gray-400">No provider data available</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
      <h3 className="text-xl font-semibold text-white mb-4">📊 Latency Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={distribution}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="range" stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} />
          <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
              color: '#fff',
            }}
          />
          <Bar dataKey="count" name="Providers">
            {distribution.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-4 text-xs text-gray-400 text-center">
        Shows distribution of providers by latency range
      </div>
    </div>
  )
}



