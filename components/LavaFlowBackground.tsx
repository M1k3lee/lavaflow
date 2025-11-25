'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

export function LavaFlowBackground() {
  const [positions, setPositions] = useState<Array<{ startX: number; startY: number; endX: number; endY: number }>>([])
  const [dimensions, setDimensions] = useState({ width: 1920, height: 1080 })

  useEffect(() => {
    // Set dimensions from window
    if (typeof window !== 'undefined') {
      setDimensions({ width: window.innerWidth, height: window.innerHeight })

      const handleResize = () => {
        setDimensions({ width: window.innerWidth, height: window.innerHeight })
      }

      window.addEventListener('resize', handleResize)
      return () => window.removeEventListener('resize', handleResize)
    }
  }, [])

  useEffect(() => {
    // Generate positions only on client side to prevent hydration mismatch
    if (typeof window !== 'undefined') {
      const newPositions = Array.from({ length: 20 }).map(() => ({
        startX: Math.random() * dimensions.width,
        startY: Math.random() * dimensions.height,
        endX: Math.random() * dimensions.width,
        endY: Math.random() * dimensions.height,
      }))
      setPositions(newPositions)
    }
  }, [dimensions.width, dimensions.height])

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900" />
      <div className="absolute inset-0">
        {positions.map((pos, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-orange-500 rounded-full opacity-20"
            initial={{
              x: pos.startX,
              y: pos.startY,
            }}
            animate={{
              x: [pos.startX, pos.endX, pos.startX],
              y: [pos.startY, pos.endY, pos.startY],
            }}
            transition={{
              duration: 20 + Math.random() * 10,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}
      </div>
    </div>
  )
}

