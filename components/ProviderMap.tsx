'use client'

import { useEffect, useState } from 'react'
import { getColorByLatency } from '@/lib/utils'
import { ProviderMetrics } from '@/lib/alerts'
import dynamic from 'next/dynamic'

// Leaflet CSS is imported in globals.css

// Dynamically import map component to avoid SSR issues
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

interface ProviderMapProps {
  providers: ProviderMetrics[]
}

export function ProviderMap({ providers }: ProviderMapProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [mapKey, setMapKey] = useState(0)

  useEffect(() => {
    setIsMounted(true)
    // Force map re-initialization on mount
    setMapKey(prev => prev + 1)
  }, [])

  // Filter providers with valid geo locations
  const validProviders = providers?.filter((p) => p.geo_location && 
    typeof p.geo_location.lat === 'number' && 
    typeof p.geo_location.lng === 'number' &&
    !isNaN(p.geo_location.lat) && 
    !isNaN(p.geo_location.lng)) || []

  if (!isMounted || typeof window === 'undefined') {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">
          🌍 Provider Geographic Distribution
        </h3>
        <div className="h-[600px] rounded-lg overflow-hidden bg-slate-900/50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading map...</p>
          </div>
        </div>
      </div>
    )
  }

  if (validProviders.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">
          🌍 Provider Geographic Distribution
        </h3>
        <div className="h-[600px] rounded-lg overflow-hidden bg-slate-900/50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-400 text-lg mb-2">No geographic data available</p>
            <p className="text-gray-500 text-sm">Provider locations will appear here once available</p>
          </div>
        </div>
      </div>
    )
  }

  // Calculate center based on providers
  const avgLat = validProviders.reduce((sum, p) => sum + p.geo_location!.lat, 0) / validProviders.length
  const avgLng = validProviders.reduce((sum, p) => sum + p.geo_location!.lng, 0) / validProviders.length

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-white">
          🌍 Provider Geographic Distribution
        </h3>
        <div className="text-sm text-gray-400">
          {validProviders.length} provider{validProviders.length !== 1 ? 's' : ''}
        </div>
      </div>
      <div className="h-[600px] w-full rounded-lg overflow-hidden border border-slate-700">
        <MapContainer
          key={mapKey}
          center={[avgLat || 20, avgLng || 0]}
          zoom={validProviders.length > 1 ? 2 : 1}
          style={{ height: '100%', width: '100%', zIndex: 0 }}
          className="rounded-lg"
          scrollWheelZoom={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            maxZoom={19}
          />
          {validProviders.map((provider) => {
            const color = getColorByLatency(provider.latency_ms)
            const radius = Math.max(6, Math.min(15, provider.relay_count / 10000))
            
            return (
              <CircleMarker
                key={provider.address}
                center={[provider.geo_location!.lat, provider.geo_location!.lng]}
                radius={radius}
                pathOptions={{
                  fillColor: color,
                  fillOpacity: 0.7,
                  color: color,
                  weight: 2,
                  opacity: 0.8,
                }}
              >
                <Popup>
                  <div className="text-black min-w-[200px]">
                    <p className="font-semibold text-lg mb-2">{provider.chain}</p>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Latency:</span> {provider.latency_ms}ms</p>
                      <p><span className="font-medium">Uptime:</span> {(provider.uptime_percentage * 100).toFixed(2)}%</p>
                      <p><span className="font-medium">Success Rate:</span> {(provider.success_rate * 100).toFixed(2)}%</p>
                      <p><span className="font-medium">Relays:</span> {provider.relay_count.toLocaleString()}</p>
                      <p><span className="font-medium">QoS Score:</span> {provider.qos_score}</p>
                      <p className="text-xs font-mono mt-2 pt-2 border-t border-gray-300">
                        {provider.address}
                      </p>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            )
          })}
        </MapContainer>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>&lt; 100ms</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>100-200ms</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span>200-300ms</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>&gt; 300ms</span>
          </div>
        </div>
      </div>
    </div>
  )
}

