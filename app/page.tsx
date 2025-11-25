'use client'

import { useState, useEffect, Suspense, useCallback } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import useSWR from 'swr'
import { formatNumber, formatAddress } from '@/lib/utils'
import { Users, Activity, DollarSign, Award, TrendingUp, Clock, Zap, CheckCircle, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LiveActivityIndicator } from '@/components/LiveActivityIndicator'
import { PoolSelector } from '@/components/PoolSelector'
import { Pool } from '@/lib/profitability'
import dynamic from 'next/dynamic'

// Dynamically import map components
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
)
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
)
const CircleMarker = dynamic(
  () => import('react-leaflet').then((mod) => mod.CircleMarker),
  { ssr: false }
)
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
)

const fetcher = (url: string) => fetch(url).then((res) => res.json())

// Default chain ID - used as fallback
const DEFAULT_CHAIN_ID = 'MOVEMENT1'

interface PoolProvider {
  address: string
  chain_id: string
  relay_count: number
  reward_amount: number
  latency_ms?: number
  success_rate?: number
  uptime_percentage?: number
  qos_score?: number
  geo_location?: { lat: number; lng: number }
  stake?: number
  validator_info?: {
    moniker: string
    description: string
    website?: string
    commission_rate: string
    status: string
    tokens: string
  }
}

interface PoolDetail {
  chain_id: string
  total_providers: number
  total_relays: number
  total_rewards: number
  active_providers: number
  providers: PoolProvider[]
  avg_latency: number
  avg_success_rate: number
  avg_uptime: number
  total_stake: number
  reward_per_relay: number
  daily_relays_per_provider: number
  estimated_monthly_earnings_per_provider: number
}

function HomeContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selectedProvider, setSelectedProvider] = useState<PoolProvider | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  // Fetch all available pools
  const { data: pools, isLoading: poolsLoading } = useSWR<Pool[]>(
    '/api/incentive-pools',
    fetcher,
    {
      refreshInterval: 300000, // Refresh every 5 minutes
      revalidateOnFocus: false,
    }
  )

  // Track selected pool in state for immediate UI updates
  const [localSelectedChainId, setLocalSelectedChainId] = useState<string | null>(null)
  
  // Get selected chain ID from URL params or default
  const selectedChainIdFromUrl = searchParams?.get('pool')
  const selectedChainId = localSelectedChainId || selectedChainIdFromUrl || (pools?.[0]?.chain_id || DEFAULT_CHAIN_ID)
  const selectedPool = pools?.find(p => p.chain_id === selectedChainId)
  const currentChainId = selectedPool?.chain_id || selectedChainId

  // Sync local state with URL when URL changes
  useEffect(() => {
    if (selectedChainIdFromUrl && selectedChainIdFromUrl !== localSelectedChainId) {
      setLocalSelectedChainId(selectedChainIdFromUrl)
    }
  }, [selectedChainIdFromUrl, localSelectedChainId])

  // Handle pool selection
  const handlePoolSelect = useCallback((chainId: string) => {
    // Update local state immediately for instant UI feedback
    setLocalSelectedChainId(chainId)
    
    // Update URL with new pool selection
    const params = new URLSearchParams(window.location.search)
    params.set('pool', chainId)
    const newUrl = `/?${params.toString()}`
    
    // Update browser history and router
    router.replace(newUrl, { scroll: false })
  }, [router])

  // Update URL if default chain ID is used and pools are loaded
  useEffect(() => {
    if (pools && pools.length > 0 && !selectedChainIdFromUrl) {
      // If no pool in URL, use first available pool or default
      const initialPool = pools.find(p => p.chain_id === DEFAULT_CHAIN_ID) || pools[0]
      if (initialPool) {
        const params = new URLSearchParams()
        params.set('pool', initialPool.chain_id)
        router.replace(`/?${params.toString()}`, { scroll: false })
      }
    }
  }, [pools, selectedChainIdFromUrl, router])

  // Fetch pool details for selected chain
  const { data: pool, error, isLoading } = useSWR<PoolDetail>(
    currentChainId ? `/api/pools/${encodeURIComponent(currentChainId)}` : null,
    fetcher,
    {
      refreshInterval: 120000, // Refresh every 2 minutes
      revalidateOnFocus: false,
    }
  )

  // Calculate additional metrics
  const totalRequests = pool?.total_relays || 0
  const totalRewardsUSD = pool?.total_rewards || 0
  const providersCount = pool?.total_providers || 0
  const activeProviders = pool?.active_providers || 0

  // Calculate reward timeline (estimated based on current rewards and future rewards)
  // Based on image: 206 days until Jun 17, 2026
  const rewardTimelineDays = 206
  const rewardTimelineEndDate = new Date('2026-06-17')
  const daysRemaining = Math.ceil((rewardTimelineEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

  // Reward breakdown (estimated from image data)
  const rewardsThisMonth = 87200 // LAVA tokens
  const futureRewards = 610400 // LAVA tokens
  const pastRewards = 274199 // LAVA tokens
  const totalRewardsLAVA = rewardsThisMonth + futureRewards + pastRewards

  // Calculate progress percentage for timeline
  const timelineProgress = ((totalRewardsLAVA - futureRewards) / totalRewardsLAVA) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <LiveActivityIndicator />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-3xl font-bold text-white">
                {currentChainId.charAt(0).toUpperCase()}
              </div>
              <div className="text-center">
                <h1 className="text-5xl font-bold text-white mb-2">
                  <span className="text-yellow-400">{pool?.chain_id || currentChainId}</span> RPC Pool
                </h1>
                <p className="text-gray-400 text-lg">
                  Advanced tracking and analytics for incentive pool
                </p>
              </div>
            </div>
            
            {/* Pool Selector */}
            <div className="flex items-center gap-3">
              <PoolSelector
                pools={pools || []}
                selectedChainId={currentChainId}
                onSelect={handlePoolSelect}
                isLoading={poolsLoading}
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : error || !pool ? (
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 text-center">
            <AlertTriangle className="text-yellow-400 mx-auto mb-4" size={48} />
            <h2 className="text-2xl font-bold text-white mb-2">Pool Data Unavailable</h2>
            <p className="text-gray-400 mb-4">
              Unable to fetch pool data for this chain. Please try selecting a different pool.
            </p>
            <p className="text-gray-500 text-sm">
              Current chain ID: <code className="bg-slate-900 px-2 py-1 rounded">{currentChainId}</code>
            </p>
            {pools && pools.length > 0 && (
              <div className="mt-4">
                <PoolSelector
                  pools={pools}
                  selectedChainId={currentChainId}
                  onSelect={handlePoolSelect}
                  isLoading={false}
                />
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="text-orange-400" size={24} />
                  <span className="text-gray-300 text-sm">RPC Providers</span>
                </div>
                <p className="text-4xl font-bold text-white mb-1">{providersCount}</p>
                <p className="text-green-400 text-sm">{activeProviders} active</p>
              </div>

              <div className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-500/30 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="text-blue-400" size={24} />
                  <span className="text-gray-300 text-sm">Total Requests</span>
                </div>
                <p className="text-4xl font-bold text-white mb-1">{formatNumber(totalRequests)}</p>
                <p className="text-gray-400 text-xs">All-time requests</p>
              </div>

              <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 border border-green-500/30 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-2">
                  <DollarSign className="text-green-400" size={24} />
                  <span className="text-gray-300 text-sm">Total Rewards</span>
                </div>
                <p className="text-4xl font-bold text-white mb-1">${formatNumber(totalRewardsUSD)}</p>
                <p className="text-gray-400 text-xs">Updated in real-time</p>
              </div>

              <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Award className="text-purple-400" size={24} />
                  <span className="text-gray-300 text-sm">Est. Monthly/Provider</span>
                </div>
                <p className="text-4xl font-bold text-white mb-1">
                  ${formatNumber(pool?.estimated_monthly_earnings_per_provider)}
                </p>
                <p className="text-gray-400 text-xs">Average earnings</p>
              </div>
            </div>

            {/* Reward Timeline & Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Clock className="text-orange-400" size={24} />
                  Reward Timeline
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm">Progress</span>
                      <span className="text-white font-semibold">{daysRemaining} days remaining</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-4 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-orange-500 to-red-500 h-4 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(0, timelineProgress))}%` }}
                      />
                    </div>
                    <p className="text-gray-400 text-xs mt-2">
                      Ends: {rewardTimelineEndDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Award className="text-green-400" size={24} />
                  Reward Breakdown
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-400">Rewards in this month</span>
                    <span className="text-white font-bold">{formatNumber(rewardsThisMonth)} LAVA</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-400">Future rewards</span>
                    <span className="text-green-400 font-bold">{formatNumber(futureRewards)} LAVA</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-400">Past rewards</span>
                    <span className="text-gray-300 font-bold">{formatNumber(pastRewards)} LAVA</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-lg">
                    <span className="text-white font-semibold">Total Pool Rewards</span>
                    <span className="text-orange-400 font-bold text-lg">{formatNumber(totalRewardsLAVA)} LAVA</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-400">Average Latency</span>
                  <Zap className="text-yellow-400" size={20} />
                </div>
                <p className="text-4xl font-bold text-white mb-2">{pool?.avg_latency || 0}ms</p>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className={cn(
                      'h-2 rounded-full',
                      (pool?.avg_latency || 0) < 100 ? 'bg-green-500' :
                      (pool?.avg_latency || 0) < 200 ? 'bg-yellow-500' : 'bg-red-500'
                    )}
                    style={{ width: `${Math.min(100, ((pool?.avg_latency || 0) / 500) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-400">Average Success Rate</span>
                  <CheckCircle className="text-green-400" size={20} />
                </div>
                <p className="text-4xl font-bold text-white mb-2">{((pool?.avg_success_rate || 0) * 100).toFixed(2)}%</p>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${(pool?.avg_success_rate || 0) * 100}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-400">Average Uptime</span>
                  <TrendingUp className="text-blue-400" size={20} />
                </div>
                <p className="text-4xl font-bold text-white mb-2">{((pool?.avg_uptime || 0) * 100).toFixed(2)}%</p>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(pool?.avg_uptime || 0) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Providers List */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Users className="text-orange-400" size={28} />
                  RPC Providers ({pool?.providers?.length || 0})
                </h2>
                <Link
                  href={`/pools/${encodeURIComponent(currentChainId)}`}
                  className="text-orange-400 hover:text-orange-300 transition-colors text-sm font-medium"
                >
                  View Full Pool Details →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(pool?.providers || []).slice(0, 6).map((provider, index) => (
                  <div
                    key={provider.address}
                    className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 hover:border-orange-500/50 transition-all cursor-pointer"
                    onClick={() => setSelectedProvider(provider)}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm',
                        index === 0 ? 'bg-yellow-500 text-black' :
                        index === 1 ? 'bg-gray-400 text-black' :
                        index === 2 ? 'bg-orange-600 text-white' :
                        'bg-slate-700 text-gray-300'
                      )}>
                        #{index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold truncate">
                          {provider.validator_info?.moniker || formatAddress(provider.address, 8, 6)}
                        </p>
                        <p className="text-gray-400 font-mono text-xs truncate">{formatAddress(provider.address)}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-400 text-xs">Relays</p>
                        <p className="text-white font-semibold">{formatNumber(provider.relay_count)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs">Uptime</p>
                        <p className={cn(
                          'font-semibold',
                          provider.uptime_percentage && provider.uptime_percentage >= 0.99 ? 'text-green-400' :
                          provider.uptime_percentage && provider.uptime_percentage >= 0.95 ? 'text-yellow-400' : 'text-red-400'
                        )}>
                          {provider.uptime_percentage ? (provider.uptime_percentage * 100).toFixed(1) : 'N/A'}%
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs">Latency</p>
                        <p className={cn(
                          'font-semibold',
                          provider.latency_ms && provider.latency_ms < 100 ? 'text-green-400' :
                          provider.latency_ms && provider.latency_ms < 200 ? 'text-yellow-400' : 'text-red-400'
                        )}>
                          {provider.latency_ms ? `${provider.latency_ms}ms` : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs">Rewards</p>
                        <p className="text-green-400 font-semibold">${formatNumber(provider.reward_amount)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {(pool?.providers?.length || 0) > 6 && (
                <div className="mt-4 text-center">
                  <Link
                    href={`/pools/${encodeURIComponent(currentChainId)}`}
                    className="text-orange-400 hover:text-orange-300 transition-colors text-sm font-medium"
                  >
                    View all {pool?.providers?.length || 0} providers →
                  </Link>
                </div>
              )}
            </div>

            {/* Pool Economics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Pool Economics</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-400">Reward per Relay</span>
                    <span className="text-white font-semibold">${formatNumber(pool?.reward_per_relay)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-400">Daily Relays per Provider</span>
                    <span className="text-white font-semibold">{formatNumber(pool?.daily_relays_per_provider)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-400">Estimated Monthly Earnings</span>
                    <span className="text-orange-400 font-bold">${formatNumber(pool?.estimated_monthly_earnings_per_provider)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-400">Total Stake in Pool</span>
                    <span className="text-white font-semibold">{formatNumber(pool?.total_stake ? pool.total_stake / 1_000_000 : 0)} LAVA</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Top Performers</h3>
                <div className="space-y-2">
                  {(pool?.providers || []).slice(0, 5).map((provider, index) => (
                    <div key={provider.address} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs',
                          index === 0 ? 'bg-yellow-500 text-black' :
                          index === 1 ? 'bg-gray-400 text-black' :
                          index === 2 ? 'bg-orange-600 text-white' :
                          'bg-slate-700 text-gray-300'
                        )}>
                          {index + 1}
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">
                            {provider.validator_info?.moniker || formatAddress(provider.address, 6, 4)}
                          </p>
                          <p className="text-gray-400 text-xs">{formatNumber(provider.relay_count)} relays</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-green-400 font-semibold">${formatNumber(provider.reward_amount)}</p>
                        <p className="text-gray-400 text-xs">earned</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Provider Details Modal */}
            {selectedProvider && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                <div className="bg-slate-900 rounded-lg border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold text-white">Provider Details</h3>
                      <button
                        onClick={() => setSelectedProvider(null)}
                        className="p-2 hover:bg-slate-800 rounded-lg text-gray-400 hover:text-white transition-colors"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-800 rounded-lg">
                        <p className="text-gray-400 text-sm mb-1">Address</p>
                        <p className="text-white font-mono text-sm break-all">{selectedProvider.address}</p>
                      </div>
                      {selectedProvider.validator_info && (
                        <>
                          <div className="p-4 bg-slate-800 rounded-lg">
                            <p className="text-gray-400 text-sm mb-1">Moniker</p>
                            <p className="text-white font-semibold">{selectedProvider.validator_info.moniker}</p>
                          </div>
                          {selectedProvider.validator_info.description && (
                            <div className="p-4 bg-slate-800 rounded-lg md:col-span-2">
                              <p className="text-gray-400 text-sm mb-1">Description</p>
                              <p className="text-gray-300 text-sm">{selectedProvider.validator_info.description}</p>
                            </div>
                          )}
                        </>
                      )}
                      <div className="p-4 bg-slate-800 rounded-lg">
                        <p className="text-gray-400 text-sm mb-1">Total Relays</p>
                        <p className="text-2xl font-bold text-white">{formatNumber(selectedProvider.relay_count)}</p>
                      </div>
                      <div className="p-4 bg-slate-800 rounded-lg">
                        <p className="text-gray-400 text-sm mb-1">Rewards Earned</p>
                        <p className="text-2xl font-bold text-green-400">${formatNumber(selectedProvider.reward_amount)}</p>
                      </div>
                      <div className="p-4 bg-slate-800 rounded-lg">
                        <p className="text-gray-400 text-sm mb-1">Uptime</p>
                        <p className={cn(
                          'text-xl font-bold',
                          selectedProvider.uptime_percentage && selectedProvider.uptime_percentage >= 0.99 ? 'text-green-400' :
                          selectedProvider.uptime_percentage && selectedProvider.uptime_percentage >= 0.95 ? 'text-yellow-400' : 'text-red-400'
                        )}>
                          {selectedProvider.uptime_percentage ? (selectedProvider.uptime_percentage * 100).toFixed(2) : 'N/A'}%
                        </p>
                      </div>
                      <div className="p-4 bg-slate-800 rounded-lg">
                        <p className="text-gray-400 text-sm mb-1">Latency</p>
                        <p className={cn(
                          'text-xl font-bold',
                          selectedProvider.latency_ms && selectedProvider.latency_ms < 100 ? 'text-green-400' :
                          selectedProvider.latency_ms && selectedProvider.latency_ms < 200 ? 'text-yellow-400' : 'text-red-400'
                        )}>
                          {selectedProvider.latency_ms ? `${selectedProvider.latency_ms}ms` : 'N/A'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <Link
                        href={`/providers/${encodeURIComponent(selectedProvider.address)}`}
                        className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-center"
                        onClick={() => setSelectedProvider(null)}
                      >
                        View Full Provider Page →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  )
}
