'use client'

import { useMemo } from 'react'
import { ProviderMetrics } from '@/lib/alerts'

interface PerformanceHeatmapProps {
  providers: ProviderMetrics[]
}

export function PerformanceHeatmap({ providers }: PerformanceHeatmapProps) {
  const heatmapData = useMemo(() => {
    // Group providers by chain and calculate performance metrics
    const byChain = new Map<string, ProviderMetrics[]>()
    
    providers.forEach(provider => {
      const chain = provider.chain
      if (!byChain.has(chain)) {
        byChain.set(chain, [])
      }
      byChain.get(chain)!.push(provider)
    })

    return Array.from(byChain.entries()).map(([chain, chainProviders]) => {
      const avgLatency = chainProviders.reduce((sum, p) => sum + p.latency_ms, 0) / chainProviders.length
      const avgUptime = chainProviders.reduce((sum, p) => sum + p.uptime_percentage, 0) / chainProviders.length
      const avgSuccess = chainProviders.reduce((sum, p) => sum + p.success_rate, 0) / chainProviders.length
      
      // Calculate performance score (0-100)
      const score = (avgUptime * 40) + (avgSuccess * 30) + (Math.max(0, 300 - avgLatency) / 300 * 30)
      
      return {
        chain,
        latency: avgLatency,
        uptime: avgUptime,
        success: avgSuccess,
        score,
        providers: chainProviders.length,
      }
    }).sort((a, b) => b.score - a.score)
  }, [providers])

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'bg-green-500'
    if (score >= 75) return 'bg-green-400'
    if (score >= 60) return 'bg-yellow-400'
    if (score >= 45) return 'bg-orange-400'
    return 'bg-red-500'
  }

  const getScoreText = (score: number) => {
    if (score >= 90) return 'Excellent'
    if (score >= 75) return 'Good'
    if (score >= 60) return 'Fair'
    if (score >= 45) return 'Poor'
    return 'Critical'
  }

  if (providers.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">🔥 Performance Heatmap</h3>
        <p className="text-gray-400">No provider data available</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
      <h3 className="text-xl font-semibold text-white mb-4">🔥 Performance Heatmap</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {heatmapData.map((data) => (
          <div
            key={data.chain}
            className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 hover:border-orange-500/50 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-white">{data.chain}</h4>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getScoreColor(data.score)} text-white`}>
                {data.score.toFixed(1)}
              </span>
            </div>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Performance</span>
                  <span>{getScoreText(data.score)}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${getScoreColor(data.score)}`}
                    style={{ width: `${data.score}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-slate-700">
                <div>
                  <p className="text-gray-400">Latency</p>
                  <p className="text-white font-medium">{data.latency.toFixed(0)}ms</p>
                </div>
                <div>
                  <p className="text-gray-400">Uptime</p>
                  <p className="text-white font-medium">{(data.uptime * 100).toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-gray-400">Success</p>
                  <p className="text-white font-medium">{(data.success * 100).toFixed(1)}%</p>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-700">
                <p className="text-xs text-gray-400">
                  {data.providers} provider{data.providers !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-slate-700">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>Performance Score: Uptime (40%) + Success Rate (30%) + Latency (30%)</span>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-green-500"></div>
              <span>Excellent</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-yellow-400"></div>
              <span>Fair</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-red-500"></div>
              <span>Critical</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}



