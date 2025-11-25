import { NextResponse } from 'next/server'
import { Pool } from '@/lib/profitability'
import { apiCache } from '@/lib/api-cache'

const LAVA_REST_API = process.env.NEXT_PUBLIC_LAVA_REST_API || 'https://rest.lavenderfive.com:443/lava'

// Retry with exponential backoff
async function fetchWithRetry(url: string, options: RequestInit = {}, maxRetries = 3): Promise<Response> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(10000),
      })

      // If rate limited, wait and retry
      if (response.status === 429) {
        const waitTime = Math.min(1000 * Math.pow(2, attempt), 10000) // Exponential backoff, max 10s
        if (attempt < maxRetries - 1) {
          console.warn(`Rate limited (429), waiting ${waitTime}ms before retry ${attempt + 1}/${maxRetries}`)
          await new Promise(resolve => setTimeout(resolve, waitTime))
          continue
        }
        throw new Error('RATE_LIMITED')
      }

      return response
    } catch (error: any) {
      if (error.message === 'RATE_LIMITED') throw error
      if (attempt === maxRetries - 1) throw error
      const waitTime = Math.min(1000 * Math.pow(2, attempt), 5000)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
  throw new Error('Max retries exceeded')
}

// Fetch real incentive pool data from Lava Network
async function fetchRealPools(): Promise<Pool[]> {
  try {
    // Try to fetch pools from Lava Network pairing/spec module
    const response = await fetchWithRetry(
      `${LAVA_REST_API}/lavanet/lava/spec/show_all_chains`,
      {
        headers: { 'Accept': 'application/json' },
      }
    )

    if (!response.ok) {
      console.warn('Failed to fetch chains from spec API, trying alternative endpoint')
      
      // Try alternative endpoint for provider/pool data
      const altResponse = await fetchWithRetry(
        `${LAVA_REST_API}/lavanet/lava/pairing/providers`,
        {
          headers: { 'Accept': 'application/json' },
        }
      )

      if (!altResponse.ok) {
        return []
      }

      const altData = await altResponse.json()
      
      // Process provider data to extract pool information
      if (altData.providers && Array.isArray(altData.providers)) {
        // Group by chain and calculate pool metrics
        const chainMap = new Map<string, { providers: any[], totalRelays: number, totalRewards: number }>()
        
        altData.providers.forEach((provider: any) => {
          const chainId = provider.chain_id || provider.chain || 'UNKNOWN'
          if (chainId === 'UNKNOWN') return
          
          if (!chainMap.has(chainId)) {
            chainMap.set(chainId, { providers: [], totalRelays: 0, totalRewards: 0 })
          }
          
          const chainData = chainMap.get(chainId)!
          chainData.providers.push(provider)
          chainData.totalRelays += provider.relay_count || 0
          chainData.totalRewards += provider.reward_amount || 0
        })

        return Array.from(chainMap.entries()).map(([chainId, data]) => ({
          chain_id: chainId,
          reward_amount: data.totalRewards,
          total_relays: data.totalRelays,
          provider_count: data.providers.length,
          total_rewards: data.totalRewards,
          active_providers: data.providers.length,
        }))
      }

      return []
    }

    const data = await response.json()
    
    // Process chain data to create pools
    if (data.chains && Array.isArray(data.chains)) {
      // Fetch additional pool data if available
      return data.chains.map((chain: any) => ({
        chain_id: chain.chain_id || chain.name || 'UNKNOWN',
        reward_amount: chain.reward_amount || 0,
        total_relays: chain.total_relays || 0,
        provider_count: chain.provider_count || 0,
        total_rewards: chain.total_rewards || chain.reward_amount || 0,
        active_providers: chain.active_providers || chain.provider_count || 0,
      })).filter((p: Pool) => p.chain_id !== 'UNKNOWN')
    }

    return []
  } catch (error) {
    console.error('Error fetching real pools:', error)
    return []
  }
}

export async function GET() {
  try {
    // Use cache with 5 minute TTL to reduce API calls
    const cached = apiCache.get<Pool[]>('incentive-pools')
    if (cached) {
      return NextResponse.json(cached, {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
          'X-Cache': 'hit',
        },
      })
    }

    // Fetch real pool data from Lava Network
    const pools = await fetchRealPools()

    // If no real data available, return empty array
    // (Don't use mock data in production)
    if (pools.length === 0) {
      console.warn('No incentive pool data available from Lava Network API')
      // Cache empty response for shorter time (30 seconds)
      apiCache.set('incentive-pools', [], 30000)
      return NextResponse.json([], {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      })
    }

    // Cache successful response for 5 minutes
    apiCache.set('incentive-pools', pools, 300000)

    return NextResponse.json(pools, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    })
  } catch (error: any) {
    console.error('Failed to fetch incentive pools:', error)
    
    // Return cached data if available (especially for rate limits)
    const cached = apiCache.get<Pool[]>('incentive-pools')
    if (cached) {
      return NextResponse.json(cached, {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
          'X-Cache': 'stale',
          'X-Rate-Limited': error.message === 'RATE_LIMITED' ? 'true' : 'false',
        },
      })
    }
    
    // Return empty array on error instead of 500
    return NextResponse.json([], {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        'X-Error': 'true',
      },
    })
  }
}


