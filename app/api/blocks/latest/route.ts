import { NextResponse } from 'next/server'
import { apiCache } from '@/lib/api-cache'

const LAVA_REST_API = process.env.NEXT_PUBLIC_LAVA_REST_API || 'https://rest.lavenderfive.com:443/lava'
const LAVA_TESTNET_REST_API = 'https://rest-testnet.lavenderfive.com:443/lava'

async function fetchLatestBlock(): Promise<any> {
  // Try mainnet first - disable Next.js caching (it's too large for Next.js cache)
  let res = await fetch(`${LAVA_REST_API}/cosmos/base/tendermint/v1beta1/blocks/latest`, {
    headers: {
      'Accept': 'application/json',
    },
    cache: 'no-store', // Disable Next.js caching - blocks are too large
  })

  // If mainnet fails with rate limit, don't try testnet (it may not exist)
  if (res.status === 429) {
    throw new Error('RATE_LIMITED')
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()

  // Verify we got real blockchain data
  if (!data.block || (!data.block.height && !data.block.header?.height)) {
    throw new Error('Invalid block data: missing height')
  }

  // Extract only the data we need (reduce size from 3-7MB to <100KB)
  const simplified = {
    block: {
      height: data.block.height || data.block.header?.height,
      time: data.block.time || data.block.header?.time,
      proposer: data.block.proposer || data.block.header?.proposer_address,
      txs: data.block.txs || [],
      header: data.block.header ? {
        height: data.block.header.height,
        time: data.block.header.time,
      } : undefined,
    }
  }

  return simplified
}

export async function GET() {
  try {
    // Use cache with 15 second TTL to avoid hitting rate limits
    const data = await apiCache.fetch(
      'blocks:latest',
      fetchLatestBlock,
      15000 // Cache for 15 seconds - reduces API calls significantly
    )

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30',
      },
    })
  } catch (error: any) {
    // If rate limited or any error, try to return cached data first
    const cached = apiCache.get('blocks:latest')
    if (cached) {
      // Return cached data even on errors
      return NextResponse.json(cached, {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30',
          'X-Cache': 'stale',
          'X-Rate-Limited': error.message === 'RATE_LIMITED' ? 'true' : 'false',
        },
      })
    }

    // If no cached data, return a mock/fallback block structure to prevent errors
    // This ensures the UI doesn't break while we wait for the API to recover
    const fallbackBlock = {
      block: {
        height: '0',
        time: new Date().toISOString(),
        proposer: '',
        txs: [],
        header: {
          height: '0',
          time: new Date().toISOString(),
        },
      },
    }

    // Only log real errors (not rate limiting)
    if (error.message !== 'RATE_LIMITED') {
      console.error('Failed to fetch latest block:', error.message)
    }

    // Return fallback data with error flag instead of 500
    return NextResponse.json(fallbackBlock, {
      status: 200, // Return 200 with fallback data
      headers: {
        'Cache-Control': 'no-cache',
        'X-Error': 'true',
        'X-Error-Message': error.message || 'Failed to fetch latest block',
      },
    })
  }
}

