'use client'

import { useEffect, useState } from 'react'
import { useWebSocket } from '@/hooks/useWebSocket'
import { EnhancedBlockCard } from '@/components/EnhancedBlockCard'
import { LiveTransactionFeed } from '@/components/LiveTransactionFeed'
import { NetworkStats } from '@/components/NetworkStats'
import { AdvancedMetrics } from '@/components/AdvancedMetrics'
import { EnhancedNetworkFlowGraph } from '@/components/EnhancedNetworkFlowGraph'
import { EnhancedBubbleMap } from '@/components/EnhancedBubbleMap'
import { EnhancedActivityHeatmap } from '@/components/EnhancedActivityHeatmap'
import { Blockchain3D } from '@/components/Blockchain3D'
import { Network3D } from '@/components/Network3D'
import { ParticleSystem3D } from '@/components/ParticleSystem3D'
import { BlockStream3D } from '@/components/BlockStream3D'
import { NetworkGlobe3D } from '@/components/NetworkGlobe3D'
import { NetworkFiber3D } from '@/components/NetworkFiber3D'
import { useVisualizationData } from '@/components/VisualizationDataProvider'
import { lavaAPI, Block } from '@/lib/lava-api'
import { useSharedLatestBlock } from '@/hooks/useSharedData'

const LAVA_WEBSOCKET_URL = process.env.NEXT_PUBLIC_LAVA_WEBSOCKET || 'wss://rpc.lavenderfive.com:443/lava/websocket'

export default function ExplorerPage() {
  const [latestBlocks, setLatestBlocks] = useState<Block[]>([])
  const [activeTab, setActiveTab] = useState<'blocks' | 'visualizations'>('blocks')
  const [vizMode, setVizMode] = useState<'2d' | '3d'>('3d')
  const [newBlockCount, setNewBlockCount] = useState(0)
  const { block: latestBlock, loading: blockLoading } = useSharedLatestBlock()
  const { data: wsData, isConnected } = useWebSocket(LAVA_WEBSOCKET_URL)
  
  // Use visualization data provider for enhanced visualizations
  const { data: vizData, loading: vizLoading } = useVisualizationData(latestBlocks)

  useEffect(() => {
    let previousHeight: string | null = null

    async function fetchInitialBlocks() {
      try {
        const blockData = await lavaAPI.getLatestBlock().catch(() => null)
        if (blockData?.block) {
          setLatestBlocks([blockData.block])
          previousHeight = blockData.block.height || blockData.block.header?.height || null
        }
      } catch (error) {
        console.error('Failed to fetch initial blocks:', error)
      }
    }

    fetchInitialBlocks()

    // Poll for new blocks every 8 seconds
    const interval = setInterval(async () => {
      try {
        const blockData = await lavaAPI.getLatestBlock().catch(() => null)
        if (!blockData?.block) return

        const currentHeight = blockData.block.height || blockData.block.header?.height || '0'
        
        // Only update if we have a new block
        if (previousHeight !== currentHeight) {
          setLatestBlocks((prev) => {
            // Check if we already have this block
            const existingHeights = prev.map((b) => b.height || b.header?.height)
            if (existingHeights.includes(currentHeight)) return prev

            // Increment new block counter
            setNewBlockCount((count) => count + 1)
            
            // Add new block to the front
            return [blockData.block, ...prev].slice(0, 15) // Keep last 15 blocks
          })
          previousHeight = currentHeight
        }
      } catch (error) {
        // Silently handle errors
      }
    }, 8000)

    return () => clearInterval(interval)
  }, [])

  // Also update when shared latest block changes
  useEffect(() => {
    if (latestBlock) {
      const currentHeight = latestBlock.height || latestBlock.header?.height || '0'
      setLatestBlocks((prev) => {
        const existingHeights = prev.map((b) => b.height || b.header?.height)
        if (existingHeights.includes(currentHeight)) return prev
        return [latestBlock, ...prev].slice(0, 15)
      })
    }
  }, [latestBlock])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold text-white mb-2">
                🌋 Block Explorer
              </h1>
              <p className="text-gray-400 text-lg">
                Real-time blocks, transactions, and network metrics on Lava Network
              </p>
            </div>
            <div className="flex items-center gap-3">
              {newBlockCount > 0 && (
                <div className="flex items-center gap-2 bg-green-500/20 border border-green-500/50 rounded-lg px-4 py-2 animate-pulse">
                  <span className="text-green-400 font-semibold text-sm">
                    {newBlockCount} new block{newBlockCount !== 1 ? 's' : ''} detected
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg px-4 py-2">
                <div
                  className={`w-3 h-3 rounded-full ${
                    isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                  }`}
                />
                <span className="text-gray-300 text-sm">
                  {isConnected ? 'WebSocket Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Network Stats */}
        <NetworkStats />

        {/* Advanced Metrics */}
        <AdvancedMetrics />

        {/* Tabs */}
        <div className="flex gap-2 mb-6 mt-8">
          <button
            onClick={() => setActiveTab('blocks')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'blocks'
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800/50 text-gray-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            🔥 Blocks & Transactions
          </button>
          <button
            onClick={() => setActiveTab('visualizations')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'visualizations'
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800/50 text-gray-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            🎨 Visualizations
          </button>
        </div>

        {/* Visualization Mode Toggle */}
        {activeTab === 'visualizations' && (
          <div className="flex items-center justify-center gap-4 mb-6">
            <button
              onClick={() => setVizMode('2d')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                vizMode === '2d'
                  ? 'bg-slate-700 text-white'
                  : 'bg-slate-800/50 text-gray-400 hover:text-white'
              }`}
            >
              📊 2D Visualizations
            </button>
            <button
              onClick={() => setVizMode('3d')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                vizMode === '3d'
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-800/50 text-gray-400 hover:text-white'
              }`}
            >
              ✨ 3D Visualizations
            </button>
          </div>
        )}

        {/* Main Content Grid */}
        {activeTab === 'blocks' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* Live Blocks Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">
                🔥 Live Blocks
              </h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-gray-400 text-sm">Live Updates</span>
              </div>
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {latestBlocks.length === 0 && blockLoading ? (
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-12 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                    <p className="text-gray-400">Loading blocks...</p>
                  </div>
                </div>
              ) : latestBlocks.length === 0 ? (
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-12 text-center">
                  <p className="text-gray-400 mb-2">No blocks found</p>
                  <p className="text-gray-500 text-sm">Waiting for new blocks...</p>
                </div>
              ) : (
                latestBlocks.slice(0, 10).map((block, index) => {
                  const blockHeight = block.height || block.header?.height || `block-${Date.now()}`
                  return (
                    <EnhancedBlockCard 
                      key={`${blockHeight}-${index}`} 
                      block={block} 
                      index={index}
                    />
                  )
                })
              )}
            </div>
            {latestBlocks.length > 0 && (
              <div className="mt-4 text-center">
                <p className="text-gray-500 text-xs">
                  Tracking {latestBlocks.length} recent blocks • Auto-updates every ~8 seconds
                </p>
              </div>
            )}
          </div>

          {/* Live Transaction Feed */}
          <div>
            <LiveTransactionFeed />
          </div>
        </div>
        ) : (
        <div className="space-y-6 mt-8">
          {vizLoading ? (
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500"></div>
                <p className="text-gray-400 text-lg">Processing blockchain data for visualizations...</p>
                <p className="text-gray-500 text-sm">Extracting transactions, addresses, and patterns</p>
              </div>
            </div>
          ) : vizMode === '3d' ? (
            <>
              {/* 3D Blockchain Visualization */}
              <div>
                <Blockchain3D blocks={latestBlocks} />
              </div>

              {/* 3D Network Graph */}
              <div>
                <Network3D transactionFlows={vizData.transactionFlows} />
              </div>

              {/* 3D Particle System */}
              <div>
                <ParticleSystem3D transactionFlows={vizData.transactionFlows} />
              </div>

              {/* 3D Block Stream */}
              <div>
                <BlockStream3D blocks={latestBlocks} />
              </div>

              {/* 3D Network Globe */}
              <div>
                <NetworkGlobe3D blockActivities={vizData.blockActivities} />
              </div>

              {/* 3D Network Fiber */}
              <div>
                <NetworkFiber3D blocks={latestBlocks} transactionFlows={vizData.transactionFlows} />
              </div>
            </>
          ) : (
            <>
              {/* 2D Network Flow Graph */}
              <div>
                <EnhancedNetworkFlowGraph transactionFlows={vizData.transactionFlows} />
              </div>

              {/* 2D Bubble Map */}
              <div>
                <EnhancedBubbleMap blockActivities={vizData.blockActivities} />
              </div>

              {/* 2D Activity Heatmap */}
              <div>
                <EnhancedActivityHeatmap blockActivities={vizData.blockActivities} />
              </div>
            </>
          )}
        </div>
        )}

        {/* Footer Info */}
        <div className="mt-8 bg-slate-800/30 backdrop-blur-sm border border-slate-700 rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-gray-400 text-xs mb-1">Block Explorer</p>
              <p className="text-white text-sm font-semibold">Lava Network</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs mb-1">All Transactions Verifiable</p>
              <p className="text-white text-sm font-semibold">Mintscan Integration</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs mb-1">Real-Time Updates</p>
              <p className="text-white text-sm font-semibold">Live Feed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
