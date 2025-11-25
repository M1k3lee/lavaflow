'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { formatNumber } from '@/lib/utils'
import { ProviderMetrics } from '@/lib/alerts'

interface ProviderRankingsProps {
  providers: ProviderMetrics[]
}

export function ProviderRankings({ providers }: ProviderRankingsProps) {
  const rankings = useMemo(() => {
    return [...providers]
      .sort((a, b) => {
        // Sort by QoS score, then by latency
        const scoreA = (a.qos_score || 0) * 0.5 - a.latency_ms * 0.01 + a.uptime_percentage * 50
        const scoreB = (b.qos_score || 0) * 0.5 - b.latency_ms * 0.01 + b.uptime_percentage * 50
        return scoreB - scoreA
      })
      .slice(0, 10)
      .map((provider, index) => ({
        ...provider,
        rank: index + 1,
        score: (provider.qos_score || 0) * 0.5 - provider.latency_ms * 0.01 + provider.uptime_percentage * 50,
      }))
  }, [providers])

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return `#${rank}`
  }

  if (providers.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">🏆 Top Providers</h3>
        <p className="text-gray-400">No provider data available</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
      <h3 className="text-xl font-semibold text-white mb-4">🏆 Top Providers</h3>
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {rankings.map((provider) => (
          <Link
            key={provider.address}
            href={`/providers/${encodeURIComponent(provider.address)}`}
            className="block"
          >
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 hover:border-orange-500/50 hover:bg-slate-900/70 transition-all cursor-pointer group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getRankBadge(provider.rank)}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white group-hover:text-orange-400 transition-colors">{provider.chain}</span>
                      <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-xs rounded border border-orange-500/30">
                        Score: {provider.score.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-mono mt-1">
                      {provider.address.slice(0, 20)}...
                    </p>
                  </div>
                </div>
                <span className="text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity text-sm">
                  View Details →
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t border-slate-700">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Latency</p>
                  <p className="text-sm font-semibold text-white">{provider.latency_ms}ms</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Uptime</p>
                  <p className="text-sm font-semibold text-white">
                    {(provider.uptime_percentage * 100).toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">QoS</p>
                  <p className="text-sm font-semibold text-white">{provider.qos_score}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}


