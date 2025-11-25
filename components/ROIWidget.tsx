'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { ActivityWidget } from './ActivityWidget'
import { calculateProfitability, Pool, ProfitabilityResult } from '@/lib/profitability'
import { formatNumber } from '@/lib/utils'
import Link from 'next/link'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function ROIWidget() {
  const { data: pools } = useSWR<Pool[]>('/api/incentive-pools', fetcher, {
    refreshInterval: 300000, // Refresh every 5 minutes (matches cache TTL)
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })
  const [topROI, setTopROI] = useState<ProfitabilityResult[]>([])

  useEffect(() => {
    if (!pools || pools.length === 0) {
      // If no pools data, show empty state
      setTopROI([])
      return
    }

    // Calculate ROI for standard configuration
    const config = {
      chains: pools.map(p => p.chain_id),
      hardwareCost: 5000,
      monthlyCost: 200,
      stake: 10000,
    }

    const results = calculateProfitability(config, pools)
    const sorted = results
      .filter(r => r.roi > 0 && r.yearlyProfit > 0)
      .sort((a, b) => b.roi - a.roi)
      .slice(0, 5)

    setTopROI(sorted)
  }, [pools])

  // Show loading state while fetching pools
  if (!pools) {
    return (
      <ActivityWidget title="Highest ROI Nodes" icon="💰" className="h-full">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
      </ActivityWidget>
    )
  }

  return (
    <ActivityWidget 
      title="Highest ROI Nodes" 
      icon="💰" 
      className="h-full"
      footer={
        <Link 
          href="/calculator" 
          className="text-sm text-orange-400 hover:text-orange-300 transition-colors font-medium"
        >
          View All Calculations →
        </Link>
      }
    >
      {topROI.length === 0 ? (
        <div className="space-y-3">
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <p className="text-yellow-400 text-sm mb-2">
              ⚠️ No incentive pool data available
            </p>
            <p className="text-gray-400 text-xs">
              ROI calculations require incentive pool data from Lava Network. The data may be temporarily unavailable.
            </p>
          </div>
          <Link
            href="/calculator"
            className="block p-3 rounded-lg bg-slate-800/50 border border-slate-800 hover:bg-slate-800 hover:border-orange-500/50 transition-all text-center"
          >
            <span className="text-orange-400 text-sm font-medium">Try the Calculator →</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {topROI.map((node, index) => (
            <Link
              key={node.chain}
              href={`/nodes/${encodeURIComponent(node.chain)}`}
              className="block p-3 rounded-lg bg-slate-800/50 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-bold text-slate-400">#{index + 1}</span>
                  <span className="font-semibold text-white group-hover:text-orange-400 transition-colors">
                    {node.chain}
                  </span>
                </div>
                <span className="text-green-400 font-bold text-sm">
                  {node.roi.toFixed(1)}% ROI
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                <div>
                  <span className="text-gray-500">Yearly:</span>{' '}
                  <span className="text-white">${formatNumber(node.yearlyProfit)}</span>
                </div>
                <div>
                  <span className="text-gray-500">Monthly:</span>{' '}
                  <span className="text-white">${formatNumber(node.monthlyEarnings)}</span>
                </div>
              </div>
              <div className="mt-2 text-xs text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity">
                View details →
              </div>
            </Link>
          ))}
        </div>
      )}
    </ActivityWidget>
  )
}

