import { NextResponse } from 'next/server'
import { apiCache } from '@/lib/api-cache'

const LAVA_REST_API = process.env.NEXT_PUBLIC_LAVA_REST_API || 'https://rest.lavenderfive.com:443/lava'

async function fetchValidators(): Promise<any> {
  // Try mainnet only - disable Next.js caching and skip testnet fallback
  let res = await fetch(`${LAVA_REST_API}/cosmos/staking/v1beta1/validators`, {
    headers: {
      'Accept': 'application/json',
    },
    cache: 'no-store', // Disable Next.js caching
  })

  // If rate limited, signal this so we can use cached data
  if (res.status === 429) {
    throw new Error('RATE_LIMITED')
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()

  // Verify we got real data
  if (!data.validators || !Array.isArray(data.validators)) {
    throw new Error('Invalid validators data')
  }

  return data
}

export async function GET() {
  try {
    // Use cache with 60 second TTL
    const data = await apiCache.fetch(
      'validators',
      fetchValidators,
      60000 // Cache for 60 seconds
    )

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    })
  } catch (error: any) {
    // Return cached data if available (especially for rate limits)
    const cached = apiCache.get('validators')
    if (cached) {
      return NextResponse.json(cached, {
        status: 200, // Always return 200 with cached data
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
          'X-Cache': 'stale',
          'X-Rate-Limited': error.message === 'RATE_LIMITED' ? 'true' : 'false',
        },
      })
    }

    // If no cached data, return empty validators array instead of error
    // This ensures the UI doesn't break
    const fallbackData = {
      validators: [],
    }

    // Only log real errors
    if (error.message !== 'RATE_LIMITED') {
      console.error('Failed to fetch validators:', error.message)
    }

    // Return fallback data with error flag instead of 500
    return NextResponse.json(fallbackData, {
      status: 200, // Return 200 with fallback data
      headers: {
        'Cache-Control': 'no-cache',
        'X-Error': 'true',
        'X-Error-Message': error.message || 'Failed to fetch validators',
      },
    })
  }
}

