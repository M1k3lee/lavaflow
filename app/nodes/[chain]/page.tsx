'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { calculateProfitability, Pool, ProfitabilityResult } from '@/lib/profitability'
import { formatNumber } from '@/lib/utils'
import { NodeSetupGuide } from '@/components/NodeSetupGuide'
import { NodeProfitabilityExplainer } from '@/components/NodeProfitabilityExplainer'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function NodeDetailPage() {
  const params = useParams()
  const chain = params?.chain as string
  const [nodeData, setNodeData] = useState<ProfitabilityResult | null>(null)
  const [pools, setPools] = useState<Pool[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchNodeData() {
      try {
        const poolsData = await fetcher('/api/incentive-pools')
        setPools(poolsData || [])
        
        const pool = poolsData?.find((p: Pool) => p.chain_id === chain)
        
        // If pool found, calculate profitability
        if (pool) {
          const config = {
            chains: [chain],
            hardwareCost: 5000,
            monthlyCost: 200,
            stake: 10000,
          }
          
          const results = calculateProfitability(config, [pool])
          if (results.length > 0) {
            setNodeData(results[0])
          }
        } else {
          // If no pool data, create a basic result for display
          // This allows the page to show RPC details and setup guide even without pool data
          const basicResult: ProfitabilityResult = {
            chain,
            dailyEarnings: 0,
            monthlyEarnings: 0,
            yearlyEarnings: 0,
            yearlyProfit: 0,
            roi: 0,
            breakEvenMonths: Infinity,
            poolSize: 0,
            providerCount: 0,
          }
          setNodeData(basicResult)
        }
        setLoading(false)
      } catch (error) {
        console.error('Failed to fetch node data:', error)
        // Even on error, create basic result so page can still show RPC details
        const basicResult: ProfitabilityResult = {
          chain,
          dailyEarnings: 0,
          monthlyEarnings: 0,
          yearlyEarnings: 0,
          yearlyProfit: 0,
          roi: 0,
          breakEvenMonths: Infinity,
          poolSize: 0,
          providerCount: 0,
        }
        setNodeData(basicResult)
        setLoading(false)
      }
    }

    if (chain) {
      fetchNodeData()
    }
  }, [chain])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        </div>
      </div>
    )
  }

  // Don't show "not found" - always show the page with available data
  // Even if pool data isn't available, we can show RPC details and setup guide

  const pool = pools.find((p) => p.chain_id === chain)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/"
            className="text-orange-400 hover:text-orange-300 transition-colors font-medium mb-4 inline-block"
          >
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">
            💰 Node Details: {chain}
          </h1>
          <p className="text-gray-400">
            Detailed profitability analysis and information for this node
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profitability Overview */}
          {pool && nodeData && nodeData.roi > 0 ? (
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Profitability Overview</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg">
                  <span className="text-gray-400">ROI</span>
                  <span className="text-3xl font-bold text-green-400">
                    {nodeData.roi.toFixed(2)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-900/50 rounded-lg">
                    <p className="text-gray-400 text-sm mb-1">Yearly Profit</p>
                    <p className="text-2xl font-bold text-white">
                      ${formatNumber(nodeData.yearlyProfit)}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-900/50 rounded-lg">
                    <p className="text-gray-400 text-sm mb-1">Monthly Earnings</p>
                    <p className="text-2xl font-bold text-white">
                      ${formatNumber(nodeData.monthlyEarnings)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Chain Information</h2>
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Chain ID</p>
                  <p className="text-2xl font-bold text-white">{chain}</p>
                </div>
                {chain === 'LAV1' && (
                  <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <p className="text-blue-400 text-sm">
                      💡 <strong>Lava Network Mainnet:</strong> This is the Lava Network mainnet chain. 
                      For profitability calculations for other chains, use the <Link href="/calculator" className="underline hover:text-blue-300">Calculator</Link>.
                    </p>
                  </div>
                )}
                {!pool && (
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <p className="text-yellow-400 text-sm">
                      ⚠️ <strong>No Pool Data Available:</strong> Incentive pool data for this chain is not currently available. 
                      RPC connection details and setup guide are still available below.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Pool Metrics */}
          {pool && (
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Pool Metrics</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg">
                  <div>
                    <span className="text-gray-400 block text-sm mb-1">Reward per Relay</span>
                    <span className="text-xs text-gray-500">Estimated from pool data</span>
                  </div>
                  <span className="text-white font-semibold">
                    ${pool.total_relays > 0 ? formatNumber(pool.reward_amount / pool.total_relays) : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg">
                  <div>
                    <span className="text-gray-400 block text-sm mb-1">Daily Relays per Provider</span>
                    <span className="text-xs text-gray-500">Average across all providers</span>
                  </div>
                  <span className="text-white font-semibold">
                    {pool.provider_count > 0 ? formatNumber(pool.total_relays / pool.provider_count / 365) : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg">
                  <div>
                    <span className="text-gray-400 block text-sm mb-1">Estimated Monthly Earnings</span>
                    <span className="text-xs text-gray-500">Based on current pool data</span>
                  </div>
                  <span className="text-white font-semibold">
                    ${formatNumber(nodeData?.monthlyEarnings || 0)}
                  </span>
                </div>
              </div>
              <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                <p className="text-xs text-orange-300">
                  💡 <strong>Note:</strong> These calculations use example assumptions (hardware: $5,000, monthly costs: $200, stake: $10,000). 
                  Use the <Link href="/calculator" className="underline hover:text-orange-200">Calculator</Link> to customize these values.
                </p>
              </div>
            </div>
          )}

          {/* RPC Connection Details */}
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">🔌 RPC Connection Details</h2>
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">Lava Network RPC Endpoint</p>
                <div className="flex items-center gap-2 mb-2">
                  <code className="flex-1 p-3 bg-slate-800 rounded-lg text-orange-400 font-mono text-sm break-all">
                    https://g.w.lavanet.xyz:443/gateway/{chain}/rpc
                  </code>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`https://g.w.lavanet.xyz:443/gateway/${chain}/rpc`)
                    }}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-gray-500 text-xs">Use this endpoint to connect your node or dApp to {chain}</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">WebSocket Endpoint</p>
                <div className="flex items-center gap-2 mb-2">
                  <code className="flex-1 p-3 bg-slate-800 rounded-lg text-orange-400 font-mono text-sm break-all">
                    wss://g.w.lavanet.xyz:443/gateway/{chain}/rpc
                  </code>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`wss://g.w.lavanet.xyz:443/gateway/${chain}/rpc`)
                    }}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-gray-500 text-xs">WebSocket connection for real-time updates</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-2">REST API Endpoint</p>
                <div className="flex items-center gap-2 mb-2">
                  <code className="flex-1 p-3 bg-slate-800 rounded-lg text-orange-400 font-mono text-sm break-all">
                    https://rest.lavenderfive.com:443/lava
                  </code>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText('https://rest.lavenderfive.com:443/lava')
                    }}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-gray-500 text-xs">REST API for querying blockchain data</p>
              </div>
              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <p className="text-blue-400 text-sm">
                  💡 <strong>Note:</strong> To use Lava Network RPC, you&apos;ll need a Lava Project ID. 
                  Learn more in the <a href="https://docs.lavanet.xyz" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-300">Lava Network Documentation</a> or visit the <a href="https://www.lavanet.xyz" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-300">official website</a>.
                </p>
              </div>
            </div>
          </div>

          {/* Pool Information */}
          {pool && (
            <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Incentive Pool Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-900/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Chain ID</p>
                  <p className="text-white font-semibold">{pool.chain_id}</p>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Total Rewards</p>
                  <p className="text-white font-semibold">
                    {pool.reward_amount ? formatNumber(pool.reward_amount) : 'N/A'}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-lg">
                  <p className="text-gray-400 text-sm mb-1">Total Providers</p>
                  <p className="text-white font-semibold">
                    {pool.provider_count || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Calculator Link */}
          <div className="lg:col-span-2 bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Want to calculate with different parameters?
                </h3>
                <p className="text-gray-400">
                  Use our profitability calculator to adjust costs and see how they affect your ROI
                </p>
              </div>
              <Link
                href="/calculator"
                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
              >
                Go to Calculator →
              </Link>
            </div>
          </div>
        </div>

        {/* Profitability Explainer - Only show if we have pool data */}
        {pool && nodeData && nodeData.roi > 0 && (
          <NodeProfitabilityExplainer
            chain={chain}
            monthlyEarnings={nodeData.monthlyEarnings}
            requiredStake={10000}
          />
        )}
        
        {/* Info message when no pool data */}
        {!pool && (
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 mt-6">
            <h3 className="text-xl font-bold text-white mb-3">📊 About This Chain</h3>
            <p className="text-gray-300 mb-4">
              {chain === 'LAV1' 
                ? 'LAV1 is the Lava Network mainnet. This chain is used for Lava Network\'s own blockchain operations. For profitability calculations for other supported chains, please use the Calculator.'
                : `Incentive pool data for ${chain} is not currently available. This may be because the chain is new, the API is temporarily unavailable, or the chain doesn't have active incentive pools yet.`}
            </p>
            <p className="text-gray-400 text-sm">
              You can still use the RPC endpoints above to connect to this chain, and the setup guide below provides instructions for running a node.
            </p>
          </div>
        )}

        {/* Node Setup Guide */}
        <div className="mt-8">
          <NodeSetupGuide 
            chain={chain} 
            monthlyEarnings={nodeData?.monthlyEarnings || 0}
          />
        </div>
      </div>
    </div>
  )
}

