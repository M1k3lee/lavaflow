'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import useSWR from 'swr'
import { formatNumber, formatAddress, getColorByLatency } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { Star, Zap, TrendingUp, TrendingDown, Clock, DollarSign, Users, Activity, Award } from 'lucide-react'
import { cn } from '@/lib/utils'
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
  joined_date?: string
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

export default function PoolDetailPage() {
  const params = useParams()
  const chainId = params?.chain_id as string
  const [isMounted, setIsMounted] = useState(false)
  const [selectedProvider, setSelectedProvider] = useState<PoolProvider | null>(null)

  const { data: pool, error, isLoading } = useSWR<PoolDetail>(
    chainId ? `/api/pools/${encodeURIComponent(chainId)}` : null,
    fetcher,
    {
      refreshInterval: 120000, // Refresh every 2 minutes
      revalidateOnFocus: false,
    }
  )

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !pool) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="container mx-auto px-4 py-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 text-center">
            <h1 className="text-2xl font-bold text-white mb-4">Pool Not Found</h1>
            <p className="text-gray-400 mb-6">
              The pool for chain &quot;{chainId}&quot; could not be found or data is not available.
            </p>
            <Link
              href="/dashboard"
              className="text-orange-400 hover:text-orange-300 transition-colors font-medium"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-orange-400 hover:text-orange-300 transition-colors font-medium mb-4 inline-block"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-5xl font-bold text-white mb-2">
            🌊 Pool Tracker: {pool.chain_id}
          </h1>
          <p className="text-gray-400 text-lg">
            Comprehensive tracking and analytics for this Lava Network pool
          </p>
        </div>

        {/* Pool Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-orange-400" size={24} />
              <span className="text-gray-400 text-sm">Total Providers</span>
            </div>
            <p className="text-3xl font-bold text-white">{pool.total_providers}</p>
            <p className="text-green-400 text-sm mt-1">{pool.active_providers} active</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="text-blue-400" size={24} />
              <span className="text-gray-400 text-sm">Total Relays</span>
            </div>
            <p className="text-3xl font-bold text-white">{formatNumber(pool.total_relays)}</p>
            <p className="text-gray-400 text-sm mt-1">All-time</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="text-green-400" size={24} />
              <span className="text-gray-400 text-sm">Total Rewards</span>
            </div>
            <p className="text-3xl font-bold text-white">${formatNumber(pool.total_rewards)}</p>
            <p className="text-gray-400 text-sm mt-1">Distributed</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <Award className="text-purple-400" size={24} />
              <span className="text-gray-400 text-sm">Est. Monthly/Provider</span>
            </div>
            <p className="text-3xl font-bold text-white">${formatNumber(pool.estimated_monthly_earnings_per_provider)}</p>
            <p className="text-gray-400 text-sm mt-1">Average</p>
          </div>
        </div>

        {/* Pool Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-400">Average Latency</span>
              <Zap className="text-yellow-400" size={20} />
            </div>
            <p className="text-4xl font-bold text-white mb-2">{pool.avg_latency}ms</p>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div
                className={cn(
                  'h-2 rounded-full',
                  pool.avg_latency < 100 ? 'bg-green-500' :
                  pool.avg_latency < 200 ? 'bg-yellow-500' : 'bg-red-500'
                )}
                style={{ width: `${Math.min(100, (pool.avg_latency / 500) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-400">Average Success Rate</span>
              <TrendingUp className="text-green-400" size={20} />
            </div>
            <p className="text-4xl font-bold text-white mb-2">{(pool.avg_success_rate * 100).toFixed(2)}%</p>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full"
                style={{ width: `${pool.avg_success_rate * 100}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-400">Average Uptime</span>
              <Clock className="text-blue-400" size={20} />
            </div>
            <p className="text-4xl font-bold text-white mb-2">{(pool.avg_uptime * 100).toFixed(2)}%</p>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: `${pool.avg_uptime * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Providers List */}
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">
            🖥️ Providers ({pool.providers.length})
          </h2>
          <div className="space-y-4">
            {pool.providers.map((provider, index) => (
              <div
                key={provider.address}
                className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 hover:border-orange-500/50 transition-all cursor-pointer"
                onClick={() => setSelectedProvider(provider)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-600 text-white font-bold">
                      #{index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-white font-semibold">
                          {provider.validator_info?.moniker || formatAddress(provider.address, 8, 6)}
                        </p>
                        {provider.validator_info && (
                          <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                            Validator
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 font-mono text-xs">{formatAddress(provider.address)}</p>
                      {provider.validator_info?.website && (
                        <a
                          href={provider.validator_info.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-orange-400 hover:text-orange-300 text-xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {provider.validator_info.website} →
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-center">
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Relays</p>
                      <p className="text-white font-semibold">{formatNumber(provider.relay_count)}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Uptime</p>
                      <p className={cn(
                        'font-semibold',
                        provider.uptime_percentage && provider.uptime_percentage >= 0.99 ? 'text-green-400' :
                        provider.uptime_percentage && provider.uptime_percentage >= 0.95 ? 'text-yellow-400' : 'text-red-400'
                      )}>
                        {provider.uptime_percentage ? (provider.uptime_percentage * 100).toFixed(1) : 'N/A'}%
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Latency</p>
                      <p className={cn(
                        'font-semibold',
                        provider.latency_ms && provider.latency_ms < 100 ? 'text-green-400' :
                        provider.latency_ms && provider.latency_ms < 200 ? 'text-yellow-400' : 'text-red-400'
                      )}>
                        {provider.latency_ms ? `${provider.latency_ms}ms` : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">QoS</p>
                      <p className="text-white font-semibold">{provider.qos_score || 'N/A'}</p>
                    </div>
                  </div>
                </div>
                {provider.validator_info?.description && (
                  <p className="text-gray-400 text-sm mt-3 line-clamp-2">{provider.validator_info.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Provider Details Modal */}
        {selectedProvider && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-slate-900 rounded-lg border border-slate-700 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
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
                          <div className="p-4 bg-slate-800 rounded-lg">
                            <p className="text-gray-400 text-sm mb-1">Description</p>
                            <p className="text-gray-300 text-sm">{selectedProvider.validator_info.description}</p>
                          </div>
                        )}
                        <div className="p-4 bg-slate-800 rounded-lg">
                          <p className="text-gray-400 text-sm mb-1">Stake</p>
                          <p className="text-white font-semibold">
                            {formatNumber(parseFloat(selectedProvider.validator_info.tokens) / 1_000_000)} LAVA
                          </p>
                        </div>
                        <div className="p-4 bg-slate-800 rounded-lg">
                          <p className="text-gray-400 text-sm mb-1">Commission</p>
                          <p className="text-white font-semibold">
                            {(parseFloat(selectedProvider.validator_info.commission_rate) * 100).toFixed(2)}%
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-slate-800 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">Total Relays</p>
                      <p className="text-3xl font-bold text-white">{formatNumber(selectedProvider.relay_count)}</p>
                    </div>
                    <div className="p-4 bg-slate-800 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">Rewards Earned</p>
                      <p className="text-2xl font-bold text-green-400">${formatNumber(selectedProvider.reward_amount)}</p>
                    </div>
                    <div className="p-4 bg-slate-800 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">Uptime</p>
                      <p className={cn(
                        'text-2xl font-bold',
                        selectedProvider.uptime_percentage && selectedProvider.uptime_percentage >= 0.99 ? 'text-green-400' :
                        selectedProvider.uptime_percentage && selectedProvider.uptime_percentage >= 0.95 ? 'text-yellow-400' : 'text-red-400'
                      )}>
                        {selectedProvider.uptime_percentage ? (selectedProvider.uptime_percentage * 100).toFixed(2) : 'N/A'}%
                      </p>
                    </div>
                    <div className="p-4 bg-slate-800 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">Latency</p>
                      <p className={cn(
                        'text-2xl font-bold',
                        selectedProvider.latency_ms && selectedProvider.latency_ms < 100 ? 'text-green-400' :
                        selectedProvider.latency_ms && selectedProvider.latency_ms < 200 ? 'text-yellow-400' : 'text-red-400'
                      )}>
                        {selectedProvider.latency_ms ? `${selectedProvider.latency_ms}ms` : 'N/A'}
                      </p>
                    </div>
                    <div className="p-4 bg-slate-800 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">QoS Score</p>
                      <p className="text-2xl font-bold text-white">{selectedProvider.qos_score || 'N/A'}</p>
                    </div>
                    <div className="p-4 bg-slate-800 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">Estimated Monthly Earnings</p>
                      <p className="text-2xl font-bold text-orange-400">
                        ${formatNumber(pool.estimated_monthly_earnings_per_provider)}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedProvider.geo_location && isMounted && (
                  <div className="mt-6">
                    <p className="text-gray-400 text-sm mb-2">Geographic Location</p>
                    <div className="h-64 w-full rounded-lg overflow-hidden border border-slate-700">
                      <MapContainer
                        center={[selectedProvider.geo_location.lat, selectedProvider.geo_location.lng]}
                        zoom={5}
                        style={{ height: '100%', width: '100%', zIndex: 0 }}
                        scrollWheelZoom={true}
                      >
                        <TileLayer
                          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                        />
                        <CircleMarker
                          center={[selectedProvider.geo_location.lat, selectedProvider.geo_location.lng]}
                          radius={15}
                          pathOptions={{
                            fillColor: getColorByLatency(selectedProvider.latency_ms || 0),
                            fillOpacity: 0.9,
                            color: '#ffffff',
                            weight: 2,
                          }}
                        >
                          <Popup>
                            <div className="text-black">
                              <p className="font-semibold">{selectedProvider.validator_info?.moniker || formatAddress(selectedProvider.address)}</p>
                              <p className="text-sm">{selectedProvider.geo_location.lat.toFixed(4)}°, {selectedProvider.geo_location.lng.toFixed(4)}°</p>
                            </div>
                          </Popup>
                        </CircleMarker>
                      </MapContainer>
                    </div>
                  </div>
                )}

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

        {/* Pool Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4">Pool Economics</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                <span className="text-gray-400">Reward per Relay</span>
                <span className="text-white font-semibold">${formatNumber(pool.reward_per_relay)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                <span className="text-gray-400">Daily Relays per Provider</span>
                <span className="text-white font-semibold">{formatNumber(pool.daily_relays_per_provider)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                <span className="text-gray-400">Estimated Monthly Earnings</span>
                <span className="text-orange-400 font-bold">${formatNumber(pool.estimated_monthly_earnings_per_provider)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                <span className="text-gray-400">Total Stake in Pool</span>
                <span className="text-white font-semibold">{formatNumber(pool.total_stake / 1_000_000)} LAVA</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4">Provider Rankings</h3>
            <div className="space-y-2">
              {pool.providers.slice(0, 5).map((provider, index) => (
                <div key={provider.address} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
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

        {/* RPC Connection Info */}
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">🔌 RPC Connection Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-900/50 rounded-lg">
              <p className="text-gray-400 text-sm mb-2">RPC Endpoint</p>
              <code className="text-orange-400 font-mono text-xs break-all block mb-2">
                https://g.w.lavanet.xyz:443/gateway/{pool.chain_id}/rpc
              </code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`https://g.w.lavanet.xyz:443/gateway/${pool.chain_id}/rpc`)
                }}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs transition-colors"
              >
                Copy
              </button>
            </div>
            <div className="p-4 bg-slate-900/50 rounded-lg">
              <p className="text-gray-400 text-sm mb-2">WebSocket Endpoint</p>
              <code className="text-orange-400 font-mono text-xs break-all block mb-2">
                wss://g.w.lavanet.xyz:443/gateway/{pool.chain_id}/rpc
              </code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`wss://g.w.lavanet.xyz:443/gateway/${pool.chain_id}/rpc`)
                }}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs transition-colors"
              >
                Copy
              </button>
            </div>
            <div className="p-4 bg-slate-900/50 rounded-lg">
              <p className="text-gray-400 text-sm mb-2">REST API</p>
              <code className="text-orange-400 font-mono text-xs break-all block mb-2">
                https://rest.lavenderfive.com:443/lava
              </code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText('https://rest.lavenderfive.com:443/lava')
                }}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs transition-colors"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


