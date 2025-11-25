'use client'

import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { formatNumber } from '@/lib/utils'

interface Chain {
  chain_id: string
  provider_count: number
  avg_latency: number
  daily_relays: number
  status: 'healthy' | 'degraded' | 'down'
}

interface ChainComparisonProps {
  chains: Chain[]
}

export function ChainComparison({ chains }: ChainComparisonProps) {
  const chartData = useMemo(() => {
    return chains.map(chain => ({
      name: chain.chain_id,
      'Avg Latency (ms)': chain.avg_latency,
      'Provider Count': chain.provider_count * 10, // Scale for visibility
      'Daily Relays (K)': Math.round(chain.daily_relays / 1000),
      status: chain.status,
    }))
  }, [chains])

  if (chains.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">🔗 Chain Comparison</h3>
        <p className="text-gray-400">No chain data available</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
      <h3 className="text-xl font-semibold text-white mb-4">🔗 Chain Comparison</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="name" 
            stroke="#9ca3af" 
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis yAxisId="left" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
          <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
              color: '#fff',
            }}
          />
          <Legend />
          <Bar yAxisId="left" dataKey="Avg Latency (ms)" fill="#f97316" name="Avg Latency (ms)" />
          <Bar yAxisId="right" dataKey="Daily Relays (K)" fill="#10b981" name="Daily Relays (K)" />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-gray-400">
        {chains.map(chain => (
          <div key={chain.chain_id} className="text-center">
            <p className="text-white font-medium">{chain.chain_id}</p>
            <p className={`text-xs ${
              chain.status === 'healthy' ? 'text-green-400' :
              chain.status === 'degraded' ? 'text-yellow-400' :
              'text-red-400'
            }`}>
              {chain.status}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}



