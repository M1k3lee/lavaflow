'use client'

import { useEffect, useState } from 'react'
import { Block } from '@/lib/lava-api'
import { ActivityWidget } from './ActivityWidget'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { useSharedLatestBlock } from '@/hooks/useSharedData'
import { parseBlockTime } from '@/lib/date-utils'

export function LatestBlocksWidget() {
  const [blocks, setBlocks] = useState<Block[]>([])
  const [newBlockIndicator, setNewBlockIndicator] = useState(false)
  const { block: latestBlock, loading } = useSharedLatestBlock()

  useEffect(() => {
    if (latestBlock && (latestBlock.height || latestBlock.header?.height)) {
      setBlocks((prev) => {
        const currentHeight = latestBlock.height || latestBlock.header?.height || ''
        const prevHeights = prev.map(b => b.height || b.header?.height || '')
        
        // Check if this is a new block
        if (!prevHeights.includes(currentHeight)) {
          setNewBlockIndicator(true)
          setTimeout(() => setNewBlockIndicator(false), 2000)
        }
        
        const newBlocks = [latestBlock, ...prev.filter(b => {
          const prevHeight = b.height || b.header?.height || ''
          return prevHeight !== currentHeight
        })].slice(0, 5)
        return newBlocks
      })
    }
  }, [latestBlock])

  // If no blocks but we're not loading, show empty state
  const showLoading = loading && blocks.length === 0

  return (
    <ActivityWidget 
      title={
        <div className="flex items-center gap-2">
          <span>Latest Blocks</span>
          {newBlockIndicator && (
            <span className="text-xs text-green-400 animate-pulse">● NEW</span>
          )}
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        </div>
      }
      icon="🔢"
      className="h-full"
      footer={
        <Link 
          href="/explorer" 
          className="text-sm text-orange-400 hover:text-orange-300 transition-colors font-medium"
        >
          View All Blocks →
        </Link>
      }
    >
      {showLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
      ) : blocks.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-4">No blocks available</p>
      ) : (
        <div className="space-y-2">
          {blocks.map((block, index) => {
            const blockHeight = block.height || block.header?.height || `block-${index}`
            return (
              <Link
                key={blockHeight}
                href={`/explorer?block=${blockHeight}`}
                className="block p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-600/20 to-red-600/20 border border-orange-500/30 flex items-center justify-center">
                      <span className="text-orange-400 font-bold text-xs">
                        #{block.height ? String(block.height).slice(-2) : '--'}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">
                        Block {block.height || block.header?.height || 'N/A'}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {(() => {
                          const date = parseBlockTime(block.header?.time || block.time)
                          return date ? formatDistanceToNow(date, { addSuffix: true }) : 'Unknown time'
                        })()}
                      </p>
                    </div>
                  </div>
                  <div className="text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    →
                  </div>
                </div>
                {block.txs && block.txs.length > 0 && (
                  <p className="text-gray-500 text-xs mt-2 ml-[52px]">
                    {block.txs.length} transaction{block.txs.length !== 1 ? 's' : ''}
                  </p>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </ActivityWidget>
  )
}
