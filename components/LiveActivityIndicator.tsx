'use client'

import { useEffect, useState } from 'react'
import { useSharedLatestBlock } from '@/hooks/useSharedData'
import { motion, AnimatePresence } from 'framer-motion'

interface ActivityEvent {
  type: 'block' | 'transaction' | 'validator'
  message: string
  timestamp: Date
  height?: string
}

export function LiveActivityIndicator() {
  const { block: latestBlock } = useSharedLatestBlock()
  const [activities, setActivities] = useState<ActivityEvent[]>([])
  const [lastBlockHeight, setLastBlockHeight] = useState<string | null>(null)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (!latestBlock) return

    const currentHeight = latestBlock.height || latestBlock.header?.height || ''
    
    if (currentHeight && currentHeight !== lastBlockHeight) {
      // New block detected
      const blockTime = latestBlock.time || latestBlock.header?.time || new Date().toISOString()
      const txCount = latestBlock.txs?.length || 0
      
      setActivities((prev) => [
        {
          type: 'block',
          message: `New block #${currentHeight}${txCount > 0 ? ` with ${txCount} transaction${txCount !== 1 ? 's' : ''}` : ''}`,
          timestamp: new Date(),
          height: currentHeight,
        },
        ...prev.slice(0, 4), // Keep last 5 activities
      ])
      
      setLastBlockHeight(currentHeight)
      
      // Auto-hide after 5 seconds
      setIsVisible(true)
      setTimeout(() => setIsVisible(false), 5000)
    }
  }, [latestBlock, lastBlockHeight])

  if (activities.length === 0) return null

  return (
    <AnimatePresence>
      {isVisible && activities.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-20 right-4 z-50 max-w-sm"
        >
          <div className="bg-slate-800/95 backdrop-blur-sm border border-orange-500/50 rounded-lg p-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-orange-400 font-semibold text-sm">🔴 LIVE</span>
                  <span className="text-gray-400 text-xs">Chain Activity</span>
                </div>
                <div className="space-y-1">
                  {activities.slice(0, 3).map((activity, index) => (
                    <motion.div
                      key={`${activity.height}-${activity.timestamp.getTime()}-${index}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-white text-sm"
                    >
                      <span className="text-orange-400">●</span> {activity.message}
                    </motion.div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setIsVisible(false)}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Close"
              >
                ×
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}


