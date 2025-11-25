'use client'

import Link from 'next/link'
import { formatNumber } from '@/lib/utils'

interface Chain {
  chain_id: string
  provider_count: number
  avg_latency: number
  daily_relays: number
  status: 'healthy' | 'degraded' | 'down'
}

interface ChainHealthGridProps {
  chains: Chain[]
}

export function ChainHealthGrid({ chains }: ChainHealthGridProps) {
  if (chains.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">Chain Health</h3>
        <p className="text-gray-400">No chain data available</p>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      healthy: 'bg-green-500/20 text-green-400 border-green-500/30',
      degraded: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      down: 'bg-red-500/20 text-red-400 border-red-500/30',
    }
    return styles[status as keyof typeof styles] || styles.healthy
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <h3 className="text-xl font-semibold text-white mb-4">Chain Health</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
        {chains.map((chain) => (
          <Link
            key={chain.chain_id}
            href={`/nodes/${chain.chain_id}`}
            className="block"
          >
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600 hover:border-orange-500/50 hover:bg-slate-700/70 transition-all cursor-pointer group">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-white group-hover:text-orange-400 transition-colors">
                  {chain.chain_id}
                </h4>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 rounded text-xs border ${getStatusBadge(
                      chain.status
                    )}`}
                  >
                    {chain.status}
                  </span>
                  <span className="text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity text-xs">
                    →
                  </span>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Providers</span>
                  <span className="text-white">{chain.provider_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Avg Latency</span>
                  <span className="text-white">{chain.avg_latency}ms</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">24h Relays</span>
                  <span className="text-white">{formatNumber(chain.daily_relays)}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}


