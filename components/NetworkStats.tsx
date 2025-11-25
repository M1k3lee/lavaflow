'use client'

import { useEffect, useState } from 'react'
import { lavaAPI } from '@/lib/lava-api'
import { formatNumber } from '@/lib/utils'

export function NetworkStats() {
  const [stats, setStats] = useState({
    latestHeight: '0',
    totalValidators: 0,
    blockTime: '0s',
  })

  useEffect(() => {
    async function fetchStats() {
      try {
        const [blockData, validatorsData] = await Promise.all([
          lavaAPI.getLatestBlock().catch(() => ({ block: { height: '0', header: { height: '0' } } })),
          lavaAPI.getValidators().catch((e) => {
            // Silently handle rate limits
            return { validators: [] }
          }),
        ])
        
        setStats({
          latestHeight: blockData?.block?.header?.height || blockData?.block?.height || '0',
          totalValidators: validatorsData?.validators?.length || 0,
          blockTime: '~6s', // Approximate for Cosmos chains
        })
      } catch (error) {
        // Silently fail - errors are handled in individual API calls
      }
    }

    fetchStats()
    // Reduce polling frequency significantly to avoid rate limiting
    const interval = setInterval(fetchStats, 45000) // 45 seconds
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">Latest Block</p>
            <p className="text-2xl font-bold text-white">{formatNumber(parseInt(stats.latestHeight))}</p>
          </div>
          <div className="text-3xl">🔢</div>
        </div>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">Active Validators</p>
            <p className="text-2xl font-bold text-white">{stats.totalValidators}</p>
          </div>
          <div className="text-3xl">⚡</div>
        </div>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">Avg Block Time</p>
            <p className="text-2xl font-bold text-white">{stats.blockTime}</p>
          </div>
          <div className="text-3xl">⏱️</div>
        </div>
      </div>
    </div>
  )
}

