'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { ProviderNetwork3D } from '@/components/ProviderNetwork3D'
import { ChainHealthGrid } from '@/components/ChainHealthGrid'
import { PerformanceCharts } from '@/components/PerformanceCharts'
import { AlertPanel } from '@/components/AlertPanel'
import { MetricCard } from '@/components/MetricCard'
import { LatencyDistribution } from '@/components/LatencyDistribution'
import { ProviderRankings } from '@/components/ProviderRankings'
import { ChainComparison } from '@/components/ChainComparison'
import { RelayVolumeAnalysis } from '@/components/RelayVolumeAnalysis'
import { PerformanceHeatmap } from '@/components/PerformanceHeatmap'
import { RealTimeMetrics } from '@/components/RealTimeMetrics'
import { IncentivePoolPanel } from '@/components/IncentivePoolPanel'
import { Pool } from '@/lib/profitability'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function DashboardPage() {
  const { data: metrics, error, isLoading } = useSWR('/api/metrics/providers', fetcher, {
    refreshInterval: 300000, // Refresh every 5 minutes (matches cache TTL)
    revalidateOnFocus: false, // Don't refetch on window focus
    revalidateOnReconnect: true, // Only refetch on reconnect
  })
  const { data: pools } = useSWR<Pool[]>('/api/incentive-pools', fetcher, {
    refreshInterval: 300000, // Refresh every 5 minutes (matches cache TTL)
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">Failed to load dashboard data</p>
          <p className="text-gray-400 text-sm">{error.message}</p>
          <p className="text-gray-500 text-xs mt-2">Please check your connection and try refreshing the page</p>
        </div>
      </div>
    )
  }

  if (isLoading && !metrics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-400 text-lg">Loading dashboard data...</p>
          <p className="text-gray-500 text-sm mt-2">Fetching provider metrics from Lava Network</p>
        </div>
      </div>
    )
  }

  // Calculate additional metrics
  const totalRelays = metrics?.providers?.reduce((sum: number, p: any) => sum + (p.relay_count || 0), 0) || 0
  const avgSuccessRate = metrics?.providers?.length > 0
    ? (metrics.providers.reduce((sum: number, p: any) => sum + (p.success_rate || 0), 0) / metrics.providers.length * 100).toFixed(2)
    : '0.00'

  // Check if real data is available
  const dataAvailable = metrics?.data_available !== false

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-4 py-8">
        {/* Real-time Activity Banner */}
        <div className="mb-6 p-3 bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <div className="flex-1">
              <p className="text-orange-300 font-semibold text-sm">🔴 Live Chain Monitoring</p>
              <p className="text-gray-400 text-xs">
                Real-time updates from Lava Network. New blocks and transactions appear automatically.
              </p>
            </div>
            {metrics?.timestamp && (
              <div className="text-xs text-gray-500">
                Updated {new Date(metrics.timestamp).toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>
        <div className="mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">
            🌐 RPC Performance Dashboard
          </h1>
          <p className="text-gray-400 text-lg">
            Real-time analytics and monitoring for Lava Network providers
          </p>
        </div>

        {/* Data Availability Warning */}
        {!dataAvailable && (
          <div className="mb-6 p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
            <div className="flex items-start gap-3">
              <span className="text-yellow-400 text-xl">⚠️</span>
              <div>
                <p className="text-yellow-300 font-semibold mb-1">Provider Data Not Available</p>
                <p className="text-yellow-200/80 text-sm">
                  {metrics?.message || 'Provider metrics are currently unavailable. The dashboard will show data once provider metrics are available from the Lava Network API.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Performance Metrics Note */}
        {dataAvailable && metrics?.providers?.length > 0 && (
          <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg">
            <div className="flex items-start gap-3">
              <span className="text-blue-400 text-xl">ℹ️</span>
              <div>
                <p className="text-blue-300 font-semibold mb-1">Using Validator Data</p>
                <p className="text-blue-200/80 text-sm">
                  Provider data is derived from Lava Network validators (real blockchain data). Performance metrics (latency, uptime) are estimated placeholders. For real-time performance metrics, a monitoring service integration is required.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Metrics */}
        <RealTimeMetrics metrics={metrics} />

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Providers"
            value={metrics?.total_providers || 0}
            icon="🖥️"
            trend="+12%"
          />
          <MetricCard
            title="Avg Latency"
            value={`${metrics?.avg_latency || 0}ms`}
            icon="⚡"
            trend="-8%"
          />
          <MetricCard
            title="Success Rate"
            value={`${avgSuccessRate}%`}
            icon="✅"
            trend="+0.5%"
          />
          <MetricCard
            title="Total Relays"
            value={totalRelays.toLocaleString()}
            icon="📊"
            trend="+15%"
          />
        </div>

        {/* 3D Provider Network Visualization - Full Width */}
        <div className="mb-8">
          <ProviderNetwork3D providers={metrics?.providers || []} />
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <LatencyDistribution providers={metrics?.providers || []} />
          <ChainComparison chains={metrics?.chains || []} />
        </div>

        {/* Performance Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ProviderRankings providers={metrics?.providers || []} />
          <RelayVolumeAnalysis providers={metrics?.providers || []} />
        </div>

        {/* Historical Charts */}
        <div className="mb-8">
          <PerformanceCharts data={metrics?.historical || []} />
        </div>

        {/* Performance Heatmap */}
        <div className="mb-8">
          <PerformanceHeatmap providers={metrics?.providers || []} />
        </div>

        {/* Chain Health and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ChainHealthGrid chains={metrics?.chains || []} />
          <AlertPanel alerts={metrics?.alerts || []} />
        </div>

        {/* Incentive Pools */}
        <div className="mb-8">
          <IncentivePoolPanel pools={pools || []} />
        </div>
      </div>
    </div>
  )
}

