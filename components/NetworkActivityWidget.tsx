'use client'

import { useEffect, useState } from 'react'
import { lavaAPI } from '@/lib/lava-api'
import { ActivityWidget } from './ActivityWidget'
import { formatNumber } from '@/lib/utils'

interface NetworkActivity {
  latestBlock: string
  totalValidators: number
  blockTime: string
  transactions24h: number
}

export function NetworkActivityWidget() {
  const [activity, setActivity] = useState<NetworkActivity>({
    latestBlock: '0',
    totalValidators: 0,
    blockTime: '~6s',
    transactions24h: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchActivity() {
      try {
        // Use shared block data to avoid duplicate requests
        const [blockData, validatorsData] = await Promise.all([
          lavaAPI.getLatestBlock().catch(() => ({ block: null })),
          lavaAPI.getValidators().catch((e) => {
            // Silently handle rate limits
            if (e.message?.includes('429') || e.message?.includes('RATE_LIMITED')) {
              return { validators: [] }
            }
            return { validators: [] }
          }),
        ])
        
        const latestHeight = blockData?.block?.header?.height || blockData?.block?.height || '0'
        
        setActivity({
          latestBlock: latestHeight,
          totalValidators: validatorsData?.validators?.length || 0,
          blockTime: '~6s',
          transactions24h: 0, // Would need to calculate from blocks
        })
        setLoading(false)
      } catch (error) {
        console.error('Failed to fetch network activity:', error)
        setLoading(false)
      }
    }

    fetchActivity()
    // Reduce polling frequency significantly to avoid rate limiting
    const interval = setInterval(fetchActivity, 30000) // 30 seconds
    return () => clearInterval(interval)
  }, [])

  return (
    <ActivityWidget title="Network Activity" icon="🌐" className="h-full">
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <p className="text-xs text-gray-400 mb-1">Latest Block</p>
              <p className="text-xl font-bold text-white">{formatNumber(parseInt(activity.latestBlock))}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <p className="text-xs text-gray-400 mb-1">Validators</p>
              <p className="text-xl font-bold text-white">{activity.totalValidators}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <p className="text-xs text-gray-400 mb-1">Block Time</p>
              <p className="text-xl font-bold text-white">{activity.blockTime}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <p className="text-xs text-gray-400 mb-1">24h Tx</p>
              <p className="text-xl font-bold text-white">
                {activity.transactions24h > 0 ? formatNumber(activity.transactions24h) : '--'}
              </p>
            </div>
          </div>
        </div>
      )}
    </ActivityWidget>
  )
}

