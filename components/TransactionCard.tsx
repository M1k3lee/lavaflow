'use client'

import { motion } from 'framer-motion'
import { formatAddress, formatNumber } from '@/lib/utils'
import { formatTimeAgo } from '@/lib/date-utils'
import Link from 'next/link'

interface Transaction {
  hash: string
  height: string
  time: string
  messages?: any[]
  fee?: {
    amount?: Array<{ denom: string; amount: string }>
  }
  gasUsed?: string
  gasWanted?: string
  code?: number
  tx?: {
    body?: {
      messages?: any[]
    }
  }
}

interface TransactionCardProps {
  transaction: Transaction
  index?: number
}

export function TransactionCard({ transaction, index = 0 }: TransactionCardProps) {
  const isSuccess = transaction.code === 0 || transaction.code === undefined
  const feeAmount = transaction.fee?.amount?.[0]?.amount || '0'
  const feeDenom = transaction.fee?.amount?.[0]?.denom || ''
  const messages = transaction.tx?.body?.messages || transaction.messages || []
  const messageTypes = messages.map((msg: any) => {
    const type = msg['@type'] || msg.type || 'Unknown'
    return type.split('.').pop() || 'Unknown'
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 hover:border-orange-500/50 transition-all group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${isSuccess ? 'bg-green-500' : 'bg-red-500'}`} />
            <Link
              href={`/explorer?tx=${transaction.hash}`}
              className="text-white font-mono text-sm hover:text-orange-400 transition-colors truncate flex-1"
              title={transaction.hash}
            >
              {formatAddress(transaction.hash, 12, 8)}
            </Link>
            <a
              href={`https://www.mintscan.io/lava/txs/${transaction.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-500 hover:text-orange-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
              title="Verify on Mintscan"
            >
              🔍 Verify →
            </a>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <Link
              href={`/explorer?block=${transaction.height}`}
              className="text-gray-400 text-xs hover:text-orange-400 transition-colors"
            >
              Block {transaction.height}
            </Link>
            <span className="text-gray-600">•</span>
            <span className="text-gray-400 text-xs">{formatTimeAgo(transaction.time)}</span>
            {transaction.gasUsed && (
              <>
                <span className="text-gray-600">•</span>
                <span className="text-gray-400 text-xs">
                  {formatNumber(parseInt(transaction.gasUsed))} / {formatNumber(parseInt(transaction.gasWanted || transaction.gasUsed))} gas
                </span>
              </>
            )}
          </div>

          {messageTypes.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {messageTypes.slice(0, 3).map((type, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-xs rounded border border-orange-500/30"
                >
                  {type}
                </span>
              ))}
              {messageTypes.length > 3 && (
                <span className="px-2 py-0.5 bg-slate-700 text-gray-400 text-xs rounded">
                  +{messageTypes.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        <div className="text-right flex-shrink-0">
          {feeAmount !== '0' && (
            <div className="mb-1">
              <p className="text-white text-sm font-semibold">
                {parseFloat(feeAmount) / 1e6 > 0.01 ? (parseFloat(feeAmount) / 1e6).toFixed(6) : '< 0.01'}
              </p>
              <p className="text-gray-400 text-xs">
                {feeDenom || 'LAVA'}
              </p>
            </div>
          )}
          <div className={`px-2 py-1 rounded text-xs font-medium ${
            isSuccess 
              ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
              : 'bg-red-500/20 text-red-400 border border-red-500/30'
          }`}>
            {isSuccess ? 'Success' : 'Failed'}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

