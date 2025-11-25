'use client'

import { useEffect, useState } from 'react'
import { lavaAPI } from '@/lib/lava-api'
import { Block } from '@/lib/lava-api'

// Shared state for latest block to avoid multiple requests
let sharedLatestBlock: Block | null = null
let sharedBlockTimestamp = 0
const BLOCK_CACHE_TTL = 15000 // 15 seconds - matches server cache
const listeners = new Set<() => void>()

export function useSharedLatestBlock() {
  const [block, setBlock] = useState<Block | null>(sharedLatestBlock)
  const [loading, setLoading] = useState(!sharedLatestBlock)

  useEffect(() => {
    const updateBlock = () => {
      setBlock(sharedLatestBlock)
      setLoading(false)
    }

    listeners.add(updateBlock)

    // Fetch if cache is stale or doesn't exist
    const now = Date.now()
    if (!sharedLatestBlock || (now - sharedBlockTimestamp) > BLOCK_CACHE_TTL) {
      fetchLatestBlock()
    }

    return () => {
      listeners.delete(updateBlock)
    }
  }, [])

  return { block, loading }
}

async function fetchLatestBlock() {
  try {
    const blockData = await lavaAPI.getLatestBlock()
    if (blockData?.block) {
      sharedLatestBlock = blockData.block
      sharedBlockTimestamp = Date.now()
      
      // Notify all listeners
      listeners.forEach((listener) => listener())
    }
  } catch (error: any) {
    // Silently handle rate limits - we'll use cached data
    if (error.message === 'RATE_LIMITED' || error.message?.includes('429')) {
      // Rate limited - keep existing block data if available
      return
    }
    // Only log real errors
    console.error('Failed to fetch shared latest block:', error)
  }
}

// Fetch periodically, but only once globally
let fetchInterval: NodeJS.Timeout | null = null

export function startSharedBlockFetcher() {
  if (fetchInterval) return // Already started

  fetchLatestBlock() // Initial fetch
  
  fetchInterval = setInterval(() => {
    fetchLatestBlock()
  }, 20000) // Every 20 seconds - less frequent to avoid rate limits
}

// Call this from a provider or layout
export function useGlobalBlockFetcher() {
  useEffect(() => {
    startSharedBlockFetcher()
    return () => {
      if (fetchInterval) {
        clearInterval(fetchInterval)
        fetchInterval = null
      }
    }
  }, [])
}

