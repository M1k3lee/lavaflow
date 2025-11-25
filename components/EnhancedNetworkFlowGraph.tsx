'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import * as d3 from 'd3'
import { formatAddress, formatNumber } from '@/lib/utils'
import { TransactionFlow } from './VisualizationDataProvider'

interface EnhancedNetworkFlowGraphProps {
  transactionFlows: TransactionFlow[]
  width?: number
  height?: number
}

export function EnhancedNetworkFlowGraph({ 
  transactionFlows, 
  width = 900, 
  height = 700 
}: EnhancedNetworkFlowGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [nodeStats, setNodeStats] = useState<{ totalIn: number; totalOut: number; txs: number } | null>(null)

  // Process transactions to create nodes and links
  const { nodes, links } = useMemo(() => {
    if (!transactionFlows || transactionFlows.length === 0) {
      return { nodes: [], links: [] }
    }

    const nodeMap = new Map<string, { 
      id: string
      value: number
      type: 'sender' | 'receiver' | 'both'
      inValue: number
      outValue: number
      txs: number
    }>()

    const links: Array<{ source: string; target: string; value: number; hash: string }> = []

    transactionFlows.forEach((tx) => {
      // Process from node
      if (!nodeMap.has(tx.from)) {
        nodeMap.set(tx.from, { 
          id: tx.from, 
          value: 0, 
          type: 'sender',
          inValue: 0,
          outValue: 0,
          txs: 0
        })
      }
      const fromNode = nodeMap.get(tx.from)!
      fromNode.outValue += tx.amount
      fromNode.value += tx.amount
      fromNode.txs += 1
      if (fromNode.type === 'receiver') fromNode.type = 'both'

      // Process to node
      if (!nodeMap.has(tx.to)) {
        nodeMap.set(tx.to, { 
          id: tx.to, 
          value: 0, 
          type: 'receiver',
          inValue: 0,
          outValue: 0,
          txs: 0
        })
      }
      const toNode = nodeMap.get(tx.to)!
      toNode.inValue += tx.amount
      toNode.value += tx.amount
      toNode.txs += 1
      if (toNode.type === 'sender') toNode.type = 'both'

      // Add link
      links.push({
        source: tx.from,
        target: tx.to,
        value: tx.amount,
        hash: tx.hash,
      })
    })

    // Limit to top 30 nodes by value to keep visualization clean
    const sortedNodes = Array.from(nodeMap.values()).sort((a, b) => b.value - a.value)
    const topNodes = sortedNodes.slice(0, 30)
    const topNodeIds = new Set(topNodes.map(n => n.id))
    
    // Filter links to only include top nodes
    const filteredLinks = links.filter(l => topNodeIds.has(l.source) || topNodeIds.has(l.target))

    return { nodes: topNodes, links: filteredLinks }
  }, [transactionFlows])

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    // Create container with zoom
    const container = svg.append('g')
    
    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        container.attr('transform', event.transform)
      })
    
    svg.call(zoom as any)

    // Create simulation
    const simulation = d3
      .forceSimulation(nodes as any)
      .force(
        'link',
        d3
          .forceLink(links)
          .id((d: any) => d.id)
          .distance((d: any) => {
            const sourceValue = (d.source as any).value || 1
            const targetValue = (d.target as any).value || 1
            return 50 + (sourceValue + targetValue) / 10
          })
          .strength(0.5)
      )
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => {
        const radius = Math.sqrt(d.value) * 3 + 20
        return radius
      }).strength(0.8))

    // Create links with gradient
    const defs = svg.append('defs')
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'linkGradient')
      .attr('gradientUnits', 'userSpaceOnUse')
    
    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#f97316').attr('stop-opacity', 0.6)
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#10b981').attr('stop-opacity', 0.6)

    const link = container
      .append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#ef4444')
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', (d) => Math.max(1, Math.min(5, Math.sqrt(d.value) * 0.5)))
      .attr('class', 'transition-all duration-300')

    // Create nodes
    const node = container
      .append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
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

    // Add circles
    node
      .append('circle')
      .attr('r', (d) => Math.max(10, Math.min(40, Math.sqrt(d.value) * 2)))
      .attr('fill', (d) => {
        if (d.type === 'sender') return '#f97316'
        if (d.type === 'receiver') return '#10b981'
        return '#8b5cf6'
      })
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('opacity', 0.9)
      .on('mouseover', function (event, d) {
        d3.select(this)
          .attr('r', (d: any) => Math.max(15, Math.min(50, Math.sqrt(d.value) * 2.5)))
          .attr('opacity', 1)
          .attr('stroke-width', 3)
        setSelectedNode(d.id)
        setNodeStats({
          totalIn: d.inValue,
          totalOut: d.outValue,
          txs: d.txs
        })
      })
      .on('mouseout', function (event, d) {
        d3.select(this)
          .attr('r', (d: any) => Math.max(10, Math.min(40, Math.sqrt(d.value) * 2)))
          .attr('opacity', 0.9)
          .attr('stroke-width', 2)
        setSelectedNode(null)
        setNodeStats(null)
      })

    // Add glow effect
    node
      .append('circle')
      .attr('r', (d) => Math.max(10, Math.min(40, Math.sqrt(d.value) * 2)) + 3)
      .attr('fill', 'none')
      .attr('stroke', (d) => {
        if (d.type === 'sender') return '#f97316'
        if (d.type === 'receiver') return '#10b981'
        return '#8b5cf6'
      })
      .attr('stroke-width', 4)
      .attr('opacity', 0.3)
      .attr('class', 'blur-sm')

    // Add labels
    const labels = container
      .append('g')
      .attr('class', 'labels')
      .selectAll('text')
      .data(nodes)
      .enter()
      .append('text')
      .text((d) => formatAddress(d.id, 4, 4))
      .attr('font-size', '11px')
      .attr('fill', '#fff')
      .attr('text-anchor', 'middle')
      .attr('font-weight', 'bold')
      .attr('class', 'pointer-events-none select-none')
      .style('text-shadow', '0 1px 3px rgba(0,0,0,0.8)')

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y)

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`)

      labels
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => (d.y || 0) + Math.max(15, Math.min(45, Math.sqrt(d.value) * 2) + 15))
    })

    // Cleanup
    return () => {
      simulation.stop()
    }
  }, [nodes, links, width, height])

  if (!transactionFlows || transactionFlows.length === 0) {
    return (
      <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[700px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌐</div>
          <p className="text-gray-400 text-lg mb-2">No transaction data available</p>
          <p className="text-gray-500 text-sm">Waiting for transactions to build network graph...</p>
          <p className="text-gray-500 text-xs mt-2">The visualization will appear once transaction data is available</p>
        </div>
      </div>
    )
  }

  if (nodes.length === 0) {
    return (
      <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[700px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Processing network flow data...</p>
          <p className="text-gray-500 text-sm mt-2">Building network graph from transactions</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">🌐 Transaction Flow Network</h3>
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Senders</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Receivers</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-purple-500" />
            <span>Both</span>
          </div>
        </div>
      </div>
      
      <div className="mb-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div>
            <p className="text-gray-400 text-xs mb-1">Nodes</p>
            <p className="text-white font-bold text-lg">{nodes.length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Connections</p>
            <p className="text-white font-bold text-lg">{links.length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Transactions</p>
            <p className="text-white font-bold text-lg">{transactionFlows.length}</p>
          </div>
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-slate-950/50">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          className="w-full rounded-lg"
          style={{ minHeight: '700px', maxHeight: '800px' }}
        />
        
        {(selectedNode || nodeStats) && (
          <div className="absolute top-4 left-4 bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-lg p-4 shadow-xl z-10">
            <p className="text-white text-sm font-mono mb-2 break-all">{selectedNode}</p>
            {nodeStats && (
              <div className="space-y-1 text-xs">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Transactions:</span>
                  <span className="text-white font-bold">{nodeStats.txs}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Total In:</span>
                  <span className="text-green-400 font-bold">{formatNumber(nodeStats.totalIn)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Total Out:</span>
                  <span className="text-orange-400 font-bold">{formatNumber(nodeStats.totalOut)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-lg p-2 text-xs text-gray-400">
          <p>💡 Drag nodes to explore • Scroll to zoom</p>
        </div>
      </div>
    </div>
  )
}

