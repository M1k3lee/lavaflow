'use client'

import { useEffect, useState } from 'react'
import { lavaAPI, Transaction } from '@/lib/lava-api'
import { formatAddress } from '@/lib/utils'
import { parseBlockTime, formatBlockTime } from '@/lib/date-utils'
import Link from 'next/link'

export function TransactionList() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchTransactions() {
      try {
        // For now, we'll simulate transactions since we need block data
        // In production, you'd fetch from a transaction indexer
        const blockData = await lavaAPI.getLatestBlock()
        setTransactions([]) // Placeholder
        setLoading(false)
      } catch (error) {
        console.error('Failed to fetch transactions:', error)
        setLoading(false)
      }
    }

    fetchTransactions()
    const interval = setInterval(fetchTransactions, 15000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
        <p className="text-gray-400">Loading transactions...</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="space-y-4">
        {transactions.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            No recent transactions. Check back soon!
          </p>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx.hash}
              className="border-b border-slate-700 pb-4 last:border-0 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Link
                      href={`/explorer?tx=${tx.hash}`}
                      className="text-white font-mono text-sm hover:text-orange-400 transition-colors truncate"
                    >
                      {formatAddress(tx.hash)}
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
                  <p className="text-gray-400 text-xs">
                    Block {tx.height}
                  </p>
                </div>
                <p className="text-orange-400 text-xs">
                  {formatBlockTime(tx.time)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

