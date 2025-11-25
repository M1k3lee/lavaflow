'use client'

import { useGlobalBlockFetcher } from '@/hooks/useSharedData'

export function GlobalBlockFetcher() {
  useGlobalBlockFetcher()
  return null // This component doesn't render anything
}



