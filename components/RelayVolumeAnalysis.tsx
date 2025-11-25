'use client'

import { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { formatNumber } from '@/lib/utils'
import { ProviderMetrics } from '@/lib/alerts'

interface RelayVolumeAnalysisProps {
  providers: ProviderMetrics[]
}

const COLORS = ['#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6']

export function RelayVolumeAnalysis({ providers }: RelayVolumeAnalysisProps) {
  const chainRelays = useMemo(() => {
    const byChain = new Map<string, number>()
    
    providers.forEach(provider => {
      const current = byChain.get(provider.chain) || 0
      byChain.set(provider.chain, current + (provider.relay_count || 0))
    })

    return Array.from(byChain.entries())
      .map(([chain, total]) => ({
        name: chain,
        value: total,
        percentage: (total / providers.reduce((sum, p) => sum + (p.relay_count || 0), 0)) * 100,
      }))
      .sort((a, b) => b.value - a.value)
  }, [providers])

  const totalRelays = providers.reduce((sum, p) => sum + (p.relay_count || 0), 0)

  if (providers.length === 0 || totalRelays === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">📈 Relay Volume Analysis</h3>
        <p className="text-gray-400">No relay data available</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
      <h3 className="text-xl font-semibold text-white mb-4">📈 Relay Volume Analysis</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={chainRelays}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chainRelays.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #475569',
                borderRadius: '8px',
                color: '#fff',
              }}
              formatter={(value: number) => formatNumber(value)}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="space-y-3">
          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
            <p className="text-sm text-gray-400 mb-2">Total Relays</p>
            <p className="text-2xl font-bold text-white">{formatNumber(totalRelays)}</p>
          </div>
          <div className="space-y-2 max-h-[150px] overflow-y-auto">
            {chainRelays.map((chain, index) => (
              <div key={chain.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-gray-300">{chain.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-white font-medium">{formatNumber(chain.value)}</p>
                  <p className="text-xs text-gray-400">{chain.percentage.toFixed(1)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}



