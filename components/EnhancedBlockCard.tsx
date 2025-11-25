'use client'

import { motion } from 'framer-motion'
import { Block } from '@/lib/lava-api'
import { formatAddress, formatNumber } from '@/lib/utils'
import { formatBlockTime } from '@/lib/date-utils'
import Link from 'next/link'

interface EnhancedBlockCardProps {
  block: Block
  index?: number
}

export function EnhancedBlockCard({ block, index = 0 }: EnhancedBlockCardProps) {
  const blockHeight = block.height || block.header?.height || '0'
  const txCount = block.txs?.length || 0
  const proposer = block.proposer || ''
  const blockTime = block.header?.time || block.time || ''

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-lg p-4 backdrop-blur-sm hover:border-orange-400/60 transition-all group"
    >
      <div className="flex items-center justify-between gap-3">
        <Link href={`/explorer?block=${blockHeight}`} className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs">#{String(blockHeight).slice(-3)}</span>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-white font-bold text-base group-hover:text-orange-400 transition-colors truncate">
                Block {formatNumber(parseInt(blockHeight))}
              </h3>
              <span className="px-1.5 py-0.5 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30 flex-shrink-0">
                ✓
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1">
                <span className="text-gray-400">⚡</span>
                <span className="text-white font-medium">{txCount}</span>
                <span className="text-gray-400">tx{txCount !== 1 ? 's' : ''}</span>
              </div>
              <span className="text-gray-600">•</span>
              <span className="text-gray-400">{formatBlockTime(blockTime)}</span>
              {proposer && (
                <>
                  <span className="text-gray-600">•</span>
                  <span className="text-gray-400 font-mono truncate max-w-[100px]" title={proposer}>
                    {formatAddress(proposer, 6, 4)}
                  </span>
                </>
              )}
            </div>
          </div>
        </Link>

        <a
          href={`https://www.mintscan.io/lava/blocks/${blockHeight}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-orange-500 hover:text-orange-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap flex-shrink-0"
          title="View on Mintscan"
        >
          🔍
        </a>
      </div>
    </motion.div>
  )
}

