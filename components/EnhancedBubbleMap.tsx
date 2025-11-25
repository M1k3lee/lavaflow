'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import * as d3 from 'd3'
import { formatAddress, formatNumber } from '@/lib/utils'
import { BlockActivity } from './VisualizationDataProvider'

interface EnhancedBubbleMapProps {
  blockActivities: BlockActivity[]
  width?: number
  height?: number
}

export function EnhancedBubbleMap({ 
  blockActivities, 
  width = 900, 
  height = 600 
}: EnhancedBubbleMapProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [selectedBubble, setSelectedBubble] = useState<BlockActivity | null>(null)

  // Process and normalize data
  const normalizedData = useMemo(() => {
    if (!blockActivities || blockActivities.length === 0) return []

    const maxValue = d3.max(blockActivities, (d) => d.value) || 1
    const maxTx = d3.max(blockActivities, (d) => d.transactionCount) || 1

    return blockActivities.map((d) => ({
      ...d,
      normalizedValue: d.value / maxValue,
      normalizedTx: d.transactionCount / maxTx,
      radius: Math.sqrt(d.value / maxValue) * 80 + 20, // Base radius calculation
    }))
  }, [blockActivities])

  useEffect(() => {
    if (!svgRef.current || normalizedData.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    // Create container
    const container = svg.append('g')

    // Create force simulation with better parameters
    const simulation = d3
      .forceSimulation(normalizedData as any)
      .force(
        'collision',
        d3
          .forceCollide()
          .radius((d: any) => d.radius + 5)
          .strength(0.9)
      )
      .force('charge', d3.forceManyBody().strength(-150))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('x', d3.forceX(width / 2).strength(0.1))
      .force('y', d3.forceY(height / 2).strength(0.1))

    // Create color scale based on transaction count
    const colorScale = d3
      .scaleSequential(d3.interpolateViridis)
      .domain([0, d3.max(normalizedData, (d) => d.transactionCount) || 1])

    // Create bubbles with glow
    const bubbles = container
      .append('g')
      .attr('class', 'bubbles')
      .selectAll('g')
      .data(normalizedData)
      .enter()
      .append('g')
      .attr('class', 'cursor-pointer')
      .call(d3.drag<SVGGElement, any>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart()
          d.fx = d.x
          d.fy = d.y
        })
        .on('drag', (event, d) => {
          d.fx = event.x
          d.fy = event.y
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0)
          d.fx = null
          d.fy = null
        }) as any)

    // Add glow circles (back)
    bubbles
      .append('circle')
      .attr('r', (d: any) => d.radius + 5)
      .attr('fill', (d) => colorScale(d.transactionCount))
      .attr('opacity', 0.2)
      .attr('class', 'blur-xl')

    // Add main circles
    const circles = bubbles
      .append('circle')
      .attr('r', (d: any) => d.radius)
      .attr('fill', (d) => colorScale(d.transactionCount))
      .attr('fill-opacity', 0.75)
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('class', 'transition-all duration-300')
      .on('mouseover', function (event, d) {
        d3.select(this)
          .attr('r', (d: any) => d.radius * 1.15)
          .attr('fill-opacity', 1)
          .attr('stroke-width', 3)
        setSelectedBubble(d)
      })
      .on('mouseout', function (event, d) {
        d3.select(this)
          .attr('r', (d: any) => d.radius)
          .attr('fill-opacity', 0.75)
          .attr('stroke-width', 2)
        setSelectedBubble(null)
      })

    // Add labels
    const labels = container
      .append('g')
      .attr('class', 'labels')
      .selectAll('text')
      .data(normalizedData)
      .enter()
      .append('text')
      .text((d) => `Block ${d.height}`)
      .attr('font-size', (d: any) => Math.max(12, Math.min(18, d.radius / 4)))
      .attr('fill', '#fff')
      .attr('text-anchor', 'middle')
      .attr('font-weight', 'bold')
      .attr('class', 'pointer-events-none select-none')
      .style('text-shadow', '0 2px 4px rgba(0,0,0,0.9)')

    // Add value labels
    const valueLabels = container
      .append('g')
      .attr('class', 'value-labels')
      .selectAll('text')
      .data(normalizedData)
      .enter()
      .append('text')
      .text((d) => `${d.transactionCount} txs`)
      .attr('font-size', (d: any) => Math.max(9, Math.min(12, d.radius / 6)))
      .attr('fill', '#fff')
      .attr('text-anchor', 'middle')
      .attr('opacity', 0.9)
      .attr('class', 'pointer-events-none select-none')
      .style('text-shadow', '0 1px 3px rgba(0,0,0,0.8)')

    // Update positions on simulation tick
    simulation.on('tick', () => {
      bubbles.attr('transform', (d: any) => `translate(${d.x},${d.y})`)

      labels
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => (d.y || 0) - 5)

      valueLabels
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => (d.y || 0) + (d.radius || 0) + 15)
    })

    // Cleanup
    return () => {
      simulation.stop()
    }
  }, [normalizedData, width, height])

  if (!blockActivities || blockActivities.length === 0) {
    return (
      <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🫧</div>
          <p className="text-gray-400 text-lg mb-2">No block activity data available</p>
          <p className="text-gray-500 text-sm">Waiting for blocks to build bubble map...</p>
          <p className="text-gray-500 text-xs mt-2">The visualization will appear once block data is available</p>
        </div>
      </div>
    )
  }

  if (normalizedData.length === 0) {
    return (
      <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[600px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Processing bubble map data...</p>
          <p className="text-gray-500 text-sm mt-2">Processing block activities</p>
        </div>
      </div>
    )
  }

  const maxTx = d3.max(blockActivities, (d) => d.transactionCount) || 1

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">🫧 Block Activity Distribution</h3>
        {selectedBubble && (
          <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 shadow-xl">
            <p className="text-white text-sm font-mono mb-1">Block {selectedBubble.height}</p>
            <div className="flex items-center gap-4 text-xs">
              <div>
                <span className="text-gray-400">Transactions: </span>
                <span className="text-orange-400 font-bold">{selectedBubble.transactionCount}</span>
              </div>
              <div>
                <span className="text-gray-400">Proposer: </span>
                <span className="text-white font-mono">{formatAddress(selectedBubble.proposer, 6, 4)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mb-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div>
            <p className="text-gray-400 text-xs mb-1">Blocks</p>
            <p className="text-white font-bold text-lg">{blockActivities.length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Total Txs</p>
            <p className="text-white font-bold text-lg">{blockActivities.reduce((sum, b) => sum + b.transactionCount, 0)}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Avg Txs/Block</p>
            <p className="text-white font-bold text-lg">{(blockActivities.reduce((sum, b) => sum + b.transactionCount, 0) / blockActivities.length).toFixed(1)}</p>
          </div>
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-slate-950/50">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          className="w-full rounded-lg"
          style={{ minHeight: '600px', maxHeight: '700px' }}
        />
        
        <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-lg p-3">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-gray-400 text-xs">Size = Activity</span>
            <span className="text-gray-600">•</span>
            <span className="text-gray-400 text-xs">Color = Transaction Count</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-500">Low</span>
            <div className="flex gap-1">
              {[0, 0.25, 0.5, 0.75, 1].map((value) => (
                <div
                  key={value}
                  className="w-4 h-4 rounded-full"
                  style={{
                    background: d3.interpolateViridis(value),
                  }}
                />
              ))}
            </div>
            <span className="text-gray-500">High</span>
          </div>
        </div>

        <div className="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-lg p-2 text-xs text-gray-400">
          <p>💡 Hover to see details • Drag bubbles to explore</p>
        </div>
      </div>
    </div>
  )
}

