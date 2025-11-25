'use client'

import { useEffect, useState } from 'react'
import { lavaAPI, Block } from '@/lib/lava-api'
import { formatNumber } from '@/lib/utils'
import { useSharedLatestBlock } from '@/hooks/useSharedData'

interface Metrics {
  totalTransactions: number
  transactions24h: number
  averageBlockTime: number
  totalFees: number
  blocksPerMinute: number
  averageTxsPerBlock: number
  networkTPS: number
}

export function AdvancedMetrics() {
  const { block: latestBlock } = useSharedLatestBlock()
  const [metrics, setMetrics] = useState<Metrics>({
    totalTransactions: 0,
    transactions24h: 0,
    averageBlockTime: 0,
    totalFees: 0,
    blocksPerMinute: 0,
    averageTxsPerBlock: 0,
    networkTPS: 0,
  })
  const [recentBlocks, setRecentBlocks] = useState<Block[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let blockHistory: Array<{ block: Block; timestamp: number }> = []
    let transactionCounts: number[] = []

    async function fetchMetrics() {
      try {
        // Fetch latest block
        const blockData = await lavaAPI.getLatestBlock().catch(() => null)
        if (!blockData?.block) return

        const currentBlock = blockData.block
        const currentTime = Date.now()
        
        // Add to history
        blockHistory = [
          { block: currentBlock, timestamp: currentTime },
          ...blockHistory.slice(0, 19) // Keep last 20 blocks
        ]

        // Calculate metrics from block history
        if (blockHistory.length >= 2) {
          const totalTxs = blockHistory.reduce((sum, { block }) => {
            return sum + (block.txs?.length || 0)
          }, 0)

          const avgTxsPerBlock = totalTxs / blockHistory.length
          
          // Calculate average block time (last 10 blocks)
          const recentHistory = blockHistory.slice(0, 10)
          let totalBlockTime = 0
          for (let i = 0; i < recentHistory.length - 1; i++) {
            const timeDiff = recentHistory[i].timestamp - recentHistory[i + 1].timestamp
            totalBlockTime += timeDiff
          }
          const avgBlockTime = recentHistory.length > 1 
            ? totalBlockTime / (recentHistory.length - 1) / 1000 
            : 6000

          // Calculate blocks per minute
          const blocksPerMinute = 60000 / avgBlockTime
          
          // Estimate TPS (transactions per second)
          const networkTPS = avgTxsPerBlock / avgBlockTime

          // Estimate 24h transactions (blocks per day * avg txs per block)
          const blocksPerDay = blocksPerMinute * 60 * 24
          const transactions24h = blocksPerDay * avgTxsPerBlock

          setMetrics({
            totalTransactions: totalTxs,
            transactions24h: Math.round(transactions24h),
            averageBlockTime: avgBlockTime / 1000,
            totalFees: 0, // Would need to fetch from transactions
            blocksPerMinute: Math.round(blocksPerMinute * 100) / 100,
            averageTxsPerBlock: Math.round(avgTxsPerBlock * 100) / 100,
            networkTPS: Math.round(networkTPS * 100) / 100,
          })

          setRecentBlocks(blockHistory.map(({ block }) => block).slice(0, 10))
          setLoading(false)
        }
      } catch (error) {
        console.error('Failed to fetch metrics:', error)
        setLoading(false)
      }
    }

    fetchMetrics()
    const interval = setInterval(fetchMetrics, 5000) // Update every 5 seconds
    return () => clearInterval(interval)
  }, [latestBlock])

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4">
            <div className="animate-pulse">
              <div className="h-4 bg-slate-700 rounded mb-2"></div>
              <div className="h-6 bg-slate-700 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 hover:border-orange-500/50 transition-all">
        <p className="text-gray-400 text-xs mb-1">⚡ Network TPS</p>
        <p className="text-2xl font-bold text-white">{metrics.networkTPS.toFixed(2)}</p>
        <p className="text-gray-500 text-xs mt-1">tx/sec</p>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 hover:border-orange-500/50 transition-all">
        <p className="text-gray-400 text-xs mb-1">📊 Avg Txs/Block</p>
        <p className="text-2xl font-bold text-white">{metrics.averageTxsPerBlock.toFixed(1)}</p>
        <p className="text-gray-500 text-xs mt-1">per block</p>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 hover:border-orange-500/50 transition-all">
        <p className="text-gray-400 text-xs mb-1">⏱️ Avg Block Time</p>
        <p className="text-2xl font-bold text-white">{metrics.averageBlockTime.toFixed(1)}s</p>
        <p className="text-gray-500 text-xs mt-1">seconds</p>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 hover:border-orange-500/50 transition-all">
        <p className="text-gray-400 text-xs mb-1">🔢 Blocks/Min</p>
        <p className="text-2xl font-bold text-white">{metrics.blocksPerMinute.toFixed(1)}</p>
        <p className="text-gray-500 text-xs mt-1">per minute</p>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 hover:border-orange-500/50 transition-all">
        <p className="text-gray-400 text-xs mb-1">📈 24h Transactions</p>
        <p className="text-2xl font-bold text-white">{formatNumber(metrics.transactions24h)}</p>
        <p className="text-gray-500 text-xs mt-1">estimated</p>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 hover:border-orange-500/50 transition-all">
        <p className="text-gray-400 text-xs mb-1">🔥 Recent Blocks</p>
        <p className="text-2xl font-bold text-white">{recentBlocks.length}</p>
        <p className="text-gray-500 text-xs mt-1">tracking</p>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 hover:border-orange-500/50 transition-all">
        <p className="text-gray-400 text-xs mb-1">💎 Total Txs</p>
        <p className="text-2xl font-bold text-white">{formatNumber(metrics.totalTransactions)}</p>
        <p className="text-gray-500 text-xs mt-1">last 20 blocks</p>
      </div>
    </div>
  )
}



