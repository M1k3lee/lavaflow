'use client'

import { useEffect, useState } from 'react'
import { lavaAPI } from '@/lib/lava-api'
import { ActivityWidget } from './ActivityWidget'
import { formatAddress } from '@/lib/utils'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { parseBlockTime } from '@/lib/date-utils'

interface Transaction {
  hash: string
  height: string
  time: string
  tx: any
}

export function TransactionWidget() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchTransactions() {
      try {
        // Fetch latest block which contains transactions
        const blockData = await lavaAPI.getLatestBlock().catch(() => ({ block: null }))
        
        if (!blockData?.block) {
          setLoading(false)
          return
        }
        
        // Get recent blocks to extract transactions - limit to 2 blocks to reduce API calls
        const recentBlocks: any[] = []
        let currentHeight = parseInt(blockData.block.header?.height || blockData.block.height || '0')
        
        // Only fetch last 2 blocks to reduce API calls
        for (let i = 0; i < 2 && currentHeight > 0; i++) {
          try {
            const block = await lavaAPI.getBlock(currentHeight - i).catch(() => ({ block: null }))
            if (block?.block && block.block.txs && block.block.txs.length > 0) {
              block.block.txs.forEach((txHash: string, txIndex: number) => {
                const txHashStr = typeof txHash === 'string' ? txHash.slice(0, 64) : `block-${currentHeight - i}-tx-${txIndex}`
                recentBlocks.push({
                  hash: txHashStr || `block-${currentHeight - i}-tx-${txIndex}`,
                  height: block.block.header?.height || block.block.height || String(currentHeight - i),
                  time: block.block.header?.time || block.block.time || new Date().toISOString(),
                  block: currentHeight - i,
                })
              })
            }
          } catch (err) {
            // Silently fail for individual blocks
          }
        }
        
        setTransactions(recentBlocks.slice(0, 10))
        setLoading(false)
      } catch (error) {
        console.error('Failed to fetch transactions:', error)
        setLoading(false)
      }
    }

    fetchTransactions()
    // Significantly reduce polling frequency to avoid rate limiting
    const interval = setInterval(fetchTransactions, 30000) // 30 seconds
    return () => clearInterval(interval)
  }, [])

  return (
    <ActivityWidget title="Latest Transactions" icon="⚡" className="h-full">
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
      ) : transactions.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-4">No recent transactions</p>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {transactions.map((tx, index) => (
            <div
              key={tx.hash || index}
              className="block p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/explorer?tx=${tx.hash}`}
                      className="text-white font-mono text-sm truncate group-hover:text-orange-400 transition-colors"
                    >
                      {formatAddress(tx.hash, 8, 8)}
                    </Link>
                    <a
                      href={`https://www.mintscan.io/lava/txs/${tx.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-500 hover:text-orange-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Verify on Mintscan"
                    >
                      🔍 Verify
                    </a>
                  </div>
                  <p className="text-gray-400 text-xs mt-1">
                    Block {tx.height} • {(() => {
                      const date = parseBlockTime(tx.time)
                      return date ? formatDistanceToNow(date, { addSuffix: true }) : 'Unknown time'
                    })()}
                  </p>
                </div>
                <Link
                  href={`/explorer?tx=${tx.hash}`}
                  className="ml-3 text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </ActivityWidget>
  )
}

