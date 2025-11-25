import { NextResponse } from 'next/server'
import { apiCache } from '@/lib/api-cache'

const LAVA_REST_API = process.env.NEXT_PUBLIC_LAVA_REST_API || 'https://rest.lavenderfive.com:443/lava'

async function fetchBlock(height: string): Promise<any> {
  // Try mainnet only - disable Next.js caching (blocks are too large)
  let res = await fetch(`${LAVA_REST_API}/cosmos/base/tendermint/v1beta1/blocks/${height}`, {
    headers: {
      'Accept': 'application/json',
    },
    cache: 'no-store', // Disable Next.js caching
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()

  // Extract only the data we need (reduce size)
  const simplified = {
    block: {
      height: data.block?.height || data.block?.header?.height,
      time: data.block?.time || data.block?.header?.time,
      proposer: data.block?.proposer || data.block?.header?.proposer_address,
      txs: data.block?.txs || [],
      header: data.block?.header ? {
        height: data.block.header.height,
        time: data.block.header.time,
      } : undefined,
    }
  }

  return simplified
}

export async function GET(
  request: Request,
  { params }: { params: { height: string } }
) {
  try {
    const height = params.height

    // Use cache with 60 second TTL
    const data = await apiCache.fetch(
      `blocks:${height}`,
      () => fetchBlock(height),
      60000 // Cache for 60 seconds
    )

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    })
  } catch (error: any) {
    console.error('Failed to fetch block:', error)
    
    // Return cached data if available
    const cached = apiCache.get(`blocks:${params.height}`)
    if (cached) {
      return NextResponse.json(cached, {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
          'X-Cache': 'stale',
        },
      })
    }

    // Return fallback block structure instead of error
    const fallbackBlock = {
      block: {
        height: params.height,
        time: new Date().toISOString(),
        proposer: '',
        txs: [],
        header: {
          height: params.height,
          time: new Date().toISOString(),
        },
      },
    }

    console.error('Failed to fetch block:', error.message)
    return NextResponse.json(fallbackBlock, {
      status: 200, // Return 200 with fallback data
      headers: {
        'Cache-Control': 'no-cache',
        'X-Error': 'true',
        'X-Error-Message': error.message || 'Failed to fetch block',
      },
    })
  }
}

