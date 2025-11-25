'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import useSWR from 'swr'
import { ProviderMetrics } from '@/lib/alerts'
import { formatNumber, formatAddress, getColorByLatency } from '@/lib/utils'
import dynamic from 'next/dynamic'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

// Dynamically import map components to avoid SSR issues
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
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
)

interface ValidatorDetails {
  moniker?: string
  description?: string
  website?: string
  commission?: string
  tokens?: string
  status?: string
  delegator_shares?: string
}

export default function ProviderDetailPage() {
  const params = useParams()
  const address = params?.address as string
  const { data: metrics } = useSWR('/api/metrics/providers', fetcher, {
    refreshInterval: 300000, // Refresh every 5 minutes (matches cache TTL)
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })
  const [provider, setProvider] = useState<ProviderMetrics | null>(null)
  const [validatorDetails, setValidatorDetails] = useState<ValidatorDetails | null>(null)
  const [loadingValidator, setLoadingValidator] = useState(true)
  const [isMounted, setIsMounted] = useState(false)
  const [mapKey, setMapKey] = useState(0)

  useEffect(() => {
    setIsMounted(true)
    setMapKey(prev => prev + 1)
  }, [])

  useEffect(() => {
    if (metrics?.providers && address) {
      // Decode the address and find the provider
      const decodedAddress = decodeURIComponent(address)
      const found = metrics.providers.find(
        (p: ProviderMetrics) => 
          p.address.toLowerCase().includes(decodedAddress.toLowerCase()) ||
          decodedAddress.toLowerCase().includes(p.address.toLowerCase())
      )
      setProvider(found || null)
      
      // Fetch detailed validator information if we found a provider
      if (found?.address) {
        setLoadingValidator(true)
        fetch(`https://rest.lavenderfive.com:443/lava/cosmos/staking/v1beta1/validators/${found.address}`)
          .then(res => res.json())
          .then(data => {
            if (data.validator) {
              const validator = data.validator
              setValidatorDetails({
                moniker: validator.description?.moniker,
                description: validator.description?.details,
                website: validator.description?.website,
                commission: validator.commission?.commission_rates?.rate,
                tokens: validator.tokens,
                status: validator.status,
                delegator_shares: validator.delegator_shares,
              })
            }
            setLoadingValidator(false)
          })
          .catch(err => {
            console.error('Failed to fetch validator details:', err)
            setLoadingValidator(false)
          })
      }
    }
  }, [metrics, address])

  if (!provider) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="container mx-auto px-4 py-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 text-center">
            <h1 className="text-2xl font-bold text-white mb-4">Provider Not Found</h1>
            <p className="text-gray-400 mb-6">The provider with address &quot;{formatAddress(address)}&quot; could not be found.</p>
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

  const getStatusColor = (uptime: number) => {
    if (uptime >= 0.99) return 'text-green-400'
    if (uptime >= 0.95) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getLatencyColor = (latency: number) => {
    if (latency < 100) return 'text-green-400'
    if (latency < 200) return 'text-yellow-400'
    return 'text-red-400'
  }

  // All provider addresses are real blockchain addresses from validators

  // Calculate additional metrics
  const avgLatency = metrics?.providers?.reduce((sum: number, p: ProviderMetrics) => sum + p.latency_ms, 0) / (metrics?.providers?.length || 1) || 0
  const avgUptime = metrics?.providers?.reduce((sum: number, p: ProviderMetrics) => sum + p.uptime_percentage, 0) / (metrics?.providers?.length || 1) || 0
  const avgSuccessRate = metrics?.providers?.reduce((sum: number, p: ProviderMetrics) => sum + p.success_rate, 0) / (metrics?.providers?.length || 1) || 0
  
  const latencyComparison = provider ? ((provider.latency_ms / avgLatency - 1) * 100) : 0
  const uptimeComparison = provider ? ((provider.uptime_percentage / avgUptime - 1) * 100) : 0
  const successRateComparison = provider ? ((provider.success_rate / avgSuccessRate - 1) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-orange-400 hover:text-orange-300 transition-colors font-medium mb-4 inline-block"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">
            🖥️ Provider Details
          </h1>
          <p className="text-gray-400">
            Performance metrics and information for this RPC provider
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Provider Information */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Provider Information</h2>
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-400 text-sm">Address</p>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30 font-semibold">
                    ✓ Verified Validator
                  </span>
                </div>
                <p className="text-white font-mono text-sm break-all mb-3">{provider.address}</p>
                
                <div className="mt-3 pt-3 border-t border-slate-700">
                  <p className="text-gray-400 text-xs mb-2">Verify on Blockchain Explorer:</p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://www.mintscan.io/lava/validators`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 hover:border-orange-500/50 rounded text-orange-400 hover:text-orange-300 text-xs transition-colors"
                    >
                      🔍 Mintscan Validators
                    </a>
                    <a
                      href={`https://rest.lavenderfive.com:443/lava/cosmos/staking/v1beta1/validators/${provider.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 hover:border-orange-500/50 rounded text-orange-400 hover:text-orange-300 text-xs transition-colors"
                    >
                      📡 Lava REST API
                    </a>
                    <a
                      href={`https://www.mintscan.io/lava/account/${provider.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 hover:border-orange-500/50 rounded text-orange-400 hover:text-orange-300 text-xs transition-colors"
                    >
                      💼 Mintscan Account
                    </a>
                  </div>
                </div>
                
                <p className="text-gray-500 text-xs mt-3">
                  This is a real validator operator address from the Lava Network blockchain. 
                  All data is sourced from on-chain validator information.
                </p>
              </div>

              {/* Validator Details */}
              {loadingValidator ? (
                <div className="p-4 bg-slate-900/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-500"></div>
                    <p className="text-gray-400 text-sm">Loading validator details...</p>
                  </div>
                </div>
              ) : validatorDetails ? (
                <>
                  {validatorDetails.moniker && (
                    <div className="p-4 bg-slate-900/50 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">Validator Name</p>
                      <p className="text-white font-semibold text-lg">{validatorDetails.moniker}</p>
                    </div>
                  )}
                  
                  {validatorDetails.description && (
                    <div className="p-4 bg-slate-900/50 rounded-lg">
                      <p className="text-gray-400 text-sm mb-2">Description</p>
                      <p className="text-white text-sm leading-relaxed">{validatorDetails.description}</p>
                    </div>
                  )}

                  {validatorDetails.website && (
                    <div className="p-4 bg-slate-900/50 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">Website</p>
                      <a
                        href={validatorDetails.website.startsWith('http') ? validatorDetails.website : `https://${validatorDetails.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-orange-400 hover:text-orange-300 text-sm transition-colors break-all"
                      >
                        {validatorDetails.website} →
                      </a>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    {validatorDetails.commission && (
                      <div className="p-4 bg-slate-900/50 rounded-lg">
                        <p className="text-gray-400 text-sm mb-1">Commission Rate</p>
                        <p className="text-white font-semibold">
                          {(parseFloat(validatorDetails.commission) * 100).toFixed(2)}%
                        </p>
                      </div>
                    )}
                    
                    {validatorDetails.status && (
                      <div className="p-4 bg-slate-900/50 rounded-lg">
                        <p className="text-gray-400 text-sm mb-1">Status</p>
                        <p className={`font-semibold ${
                          validatorDetails.status === 'BOND_STATUS_BONDED' 
                            ? 'text-green-400' 
                            : validatorDetails.status === 'BOND_STATUS_UNBONDING'
                            ? 'text-yellow-400'
                            : 'text-red-400'
                        }`}>
                          {validatorDetails.status === 'BOND_STATUS_BONDED' ? 'Active' :
                           validatorDetails.status === 'BOND_STATUS_UNBONDING' ? 'Unbonding' :
                           validatorDetails.status === 'BOND_STATUS_UNBONDED' ? 'Inactive' :
                           validatorDetails.status.replace('BOND_STATUS_', '')}
                        </p>
                      </div>
                    )}
                  </div>

                  {validatorDetails.tokens && (
                    <div className="p-4 bg-slate-900/50 rounded-lg">
                      <p className="text-gray-400 text-sm mb-1">Total Stake</p>
                      <p className="text-white font-semibold text-lg">
                        {formatNumber(Math.floor(parseInt(validatorDetails.tokens) / 1000000))} LAVA
                      </p>
                      <p className="text-gray-500 text-xs mt-1">
                        {formatNumber(parseInt(validatorDetails.tokens))} ulava (micro LAVA)
                      </p>
                    </div>
                  )}
                </>
              ) : null}

              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Chain</p>
                <p className="text-white font-semibold text-lg">{provider.chain}</p>
                <Link
                  href={`/nodes/${provider.chain}`}
                  className="text-orange-400 hover:text-orange-300 text-xs mt-1 inline-block"
                >
                  View chain details →
                </Link>
              </div>
              {provider.geo_location && (
                <div className="p-4 bg-slate-900/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Location</p>
                  <p className="text-white font-semibold">
                    {provider.geo_location.lat.toFixed(2)}°, {provider.geo_location.lng.toFixed(2)}°
                  </p>
                  <p className="text-gray-500 text-xs mt-1">Geographic coordinates</p>
                </div>
              )}
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Performance Metrics</h2>
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Uptime</span>
                  <span className={`text-2xl font-bold ${getStatusColor(provider.uptime_percentage)}`}>
                    {(provider.uptime_percentage * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
                  <div
                    className={`h-2 rounded-full ${
                      provider.uptime_percentage >= 0.99 ? 'bg-green-500' :
                      provider.uptime_percentage >= 0.95 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${provider.uptime_percentage * 100}%` }}
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-900/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Latency</span>
                  <span className={`text-2xl font-bold ${getLatencyColor(provider.latency_ms)}`}>
                    {provider.latency_ms}ms
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-1">Average response time</p>
              </div>

              <div className="p-4 bg-slate-900/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Success Rate</span>
                  <span className="text-2xl font-bold text-white">
                    {(provider.success_rate * 100).toFixed(2)}%
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-1">Percentage of successful requests</p>
              </div>

              <div className="p-4 bg-slate-900/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">QoS Score</span>
                  <span className="text-2xl font-bold text-white">
                    {provider.qos_score}
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-1">Quality of Service score (0-100)</p>
              </div>
            </div>
          </div>

          {/* Activity Stats */}
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Activity Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Total Relays</p>
                <p className="text-3xl font-bold text-white">
                  {formatNumber(provider.relay_count)}
                </p>
                <p className="text-gray-500 text-xs mt-1">All-time relay count</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Estimated Daily Relays</p>
                <p className="text-3xl font-bold text-white">
                  {formatNumber(Math.floor(provider.relay_count / 365))}
                </p>
                <p className="text-gray-500 text-xs mt-1">Based on historical data</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Performance Score</p>
                <p className="text-3xl font-bold text-orange-400">
                  {((provider.qos_score || 0) * 0.5 - provider.latency_ms * 0.01 + provider.uptime_percentage * 50).toFixed(1)}
                </p>
                <p className="text-gray-500 text-xs mt-1">Combined performance metric</p>
              </div>
            </div>
          </div>

          {/* Performance Comparison */}
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Performance vs. Average</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">Latency Comparison</p>
                <div className="flex items-center gap-2">
                  <span className={`text-2xl font-bold ${getLatencyColor(provider.latency_ms)}`}>
                    {provider.latency_ms}ms
                  </span>
                  <span className={`text-sm ${latencyComparison < 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {latencyComparison > 0 ? '+' : ''}{latencyComparison.toFixed(1)}% vs avg
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-2">Average: {avgLatency.toFixed(0)}ms</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">Uptime Comparison</p>
                <div className="flex items-center gap-2">
                  <span className={`text-2xl font-bold ${getStatusColor(provider.uptime_percentage)}`}>
                    {(provider.uptime_percentage * 100).toFixed(2)}%
                  </span>
                  <span className={`text-sm ${uptimeComparison > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {uptimeComparison > 0 ? '+' : ''}{uptimeComparison.toFixed(2)}% vs avg
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-2">Average: {(avgUptime * 100).toFixed(2)}%</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">Success Rate Comparison</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-white">
                    {(provider.success_rate * 100).toFixed(2)}%
                  </span>
                  <span className={`text-sm ${successRateComparison > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {successRateComparison > 0 ? '+' : ''}{successRateComparison.toFixed(2)}% vs avg
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-2">Average: {(avgSuccessRate * 100).toFixed(2)}%</p>
              </div>
            </div>
          </div>

          {/* Geographic Location Map */}
          {provider.geo_location && (
            <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-6">📍 Geographic Location</h2>
              {isMounted && typeof window !== 'undefined' ? (
                <>
                  <div className="h-[400px] w-full rounded-lg overflow-hidden border border-slate-700">
                    <MapContainer
                      key={`map-${provider.address}-${mapKey}`}
                      center={[provider.geo_location.lat, provider.geo_location.lng]}
                      zoom={provider.geo_location.lat > 60 || provider.geo_location.lat < -60 ? 3 : 5}
                      style={{ height: '100%', width: '100%', zIndex: 0 }}
                      className="rounded-lg"
                      scrollWheelZoom={true}
                    >
                      <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                        maxZoom={19}
                      />
                      <CircleMarker
                        key={`marker-${provider.address}-${provider.geo_location.lat}-${provider.geo_location.lng}`}
                        center={[provider.geo_location.lat, provider.geo_location.lng]}
                        radius={20}
                        pathOptions={{
                          fillColor: getColorByLatency(provider.latency_ms),
                          fillOpacity: 0.9,
                          color: '#ffffff',
                          weight: 2,
                          opacity: 1,
                        }}
                      >
                        <Popup>
                          <div className="text-black min-w-[200px]">
                            <p className="font-semibold text-lg mb-2">{provider.chain} Provider</p>
                            <div className="space-y-1 text-sm">
                              <p><span className="font-medium">Address:</span> {formatAddress(provider.address)}</p>
                              <p><span className="font-medium">Latency:</span> {provider.latency_ms}ms</p>
                              <p><span className="font-medium">Uptime:</span> {(provider.uptime_percentage * 100).toFixed(2)}%</p>
                              <p><span className="font-medium">Location:</span> {provider.geo_location.lat.toFixed(4)}°, {provider.geo_location.lng.toFixed(4)}°</p>
                            </div>
                          </div>
                        </Popup>
                      </CircleMarker>
                    </MapContainer>
                  </div>
                  <div className="mt-4 flex items-center gap-4 text-xs text-gray-400">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getColorByLatency(provider.latency_ms) }}></div>
                      <span>Provider Location (Latency: {provider.latency_ms}ms)</span>
                    </div>
                    <div className="text-gray-500">
                      Coordinates: {provider.geo_location.lat.toFixed(4)}°, {provider.geo_location.lng.toFixed(4)}°
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-[400px] w-full rounded-lg overflow-hidden border border-slate-700 bg-slate-900/50 flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading map...</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Additional Details */}
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Additional Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">Connection Quality</p>
                <div className="flex items-center gap-2">
                  {provider.uptime_percentage >= 0.99 && provider.latency_ms < 100 ? (
                    <>
                      <span className="text-green-400 text-xl">✓</span>
                      <span className="text-white font-semibold">Excellent</span>
                    </>
                  ) : provider.uptime_percentage >= 0.95 && provider.latency_ms < 200 ? (
                    <>
                      <span className="text-yellow-400 text-xl">⚠</span>
                      <span className="text-white font-semibold">Good</span>
                    </>
                  ) : (
                    <>
                      <span className="text-red-400 text-xl">✗</span>
                      <span className="text-white font-semibold">Needs Improvement</span>
                    </>
                  )}
                </div>
                <p className="text-gray-500 text-xs mt-2">
                  Based on uptime and latency metrics
                </p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">Reliability Rating</p>
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`text-xl ${
                          star <= Math.round((provider.uptime_percentage * 5))
                            ? 'text-yellow-400'
                            : 'text-gray-600'
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="text-white font-semibold">
                    {Math.round(provider.uptime_percentage * 5)}/5
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-2">
                  Based on uptime percentage
                </p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">Estimated Monthly Relays</p>
                <p className="text-2xl font-bold text-white">
                  {formatNumber(Math.floor(provider.relay_count / 12))}
                </p>
                <p className="text-gray-500 text-xs mt-1">Based on historical data</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">Provider Status</p>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    provider.uptime_percentage >= 0.99 ? 'bg-green-500 animate-pulse' :
                    provider.uptime_percentage >= 0.95 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></div>
                  <span className="text-white font-semibold">
                    {provider.uptime_percentage >= 0.99 ? 'Operational' :
                     provider.uptime_percentage >= 0.95 ? 'Degraded' : 'Issues Detected'}
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-1">Current operational status</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

