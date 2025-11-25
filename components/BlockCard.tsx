'use client'

import { motion } from 'framer-motion'
import { Block } from '@/lib/lava-api'
import { formatAddress } from '@/lib/utils'
import { parseBlockTime, formatBlockTime } from '@/lib/date-utils'

interface BlockCardProps {
  block: Block
}

export function BlockCard({ block }: BlockCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-lg p-4 backdrop-blur-sm hover:border-orange-400/60 transition-all"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">#{block.height}</span>
          </div>
          <div>
            <p className="text-white font-semibold">Block {block.height}</p>
            <p className="text-gray-400 text-sm">
              {block.txs?.length || 0} transactions
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-orange-400 font-mono text-sm">
            {formatBlockTime(block.header?.time || block.time)}
          </p>
          <p className="text-gray-400 text-xs">
            {formatAddress(block.proposer)}
          </p>
        </div>
      </div>
    </motion.div>
  )
}

