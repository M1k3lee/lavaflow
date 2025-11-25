'use client'

import Link from 'next/link'
import { Pool } from '@/lib/profitability'
import { formatNumber } from '@/lib/utils'

interface IncentivePoolPanelProps {
  pools: Pool[]
}

export function IncentivePoolPanel({ pools }: IncentivePoolPanelProps) {
  if (pools.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">
          Incentive Pools
        </h3>
        <p className="text-gray-400 text-sm">Loading pool data...</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <h3 className="text-xl font-semibold text-white mb-4">
        Incentive Pools
      </h3>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {pools.map((pool) => (
          <Link
            key={pool.chain_id}
            href={`/pools/${pool.chain_id}`}
            className="block"
          >
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600 hover:border-orange-500/50 hover:bg-slate-700/70 transition-all cursor-pointer group">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-white group-hover:text-orange-400 transition-colors">
                  {pool.chain_id}
                </h4>
                <span className="text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity text-sm">
                  View Details →
                </span>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Pool Size</span>
                  <span className="text-white font-semibold">
                    ${formatNumber(pool.reward_amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Providers</span>
                  <span className="text-white">{pool.provider_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Relays</span>
                  <span className="text-white font-mono text-xs">
                    {formatNumber(pool.total_relays)}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}


