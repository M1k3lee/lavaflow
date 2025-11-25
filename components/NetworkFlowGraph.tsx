'use client'

import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { formatAddress } from '@/lib/utils'

interface TransactionFlow {
  from: string
  to: string
  amount: number
  hash: string
  timestamp: number
}

interface NetworkFlowGraphProps {
  transactions: TransactionFlow[]
  width?: number
  height?: number
}

export function NetworkFlowGraph({ transactions, width = 800, height = 600 }: NetworkFlowGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)

  useEffect(() => {
    if (!svgRef.current || transactions.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    // Create container
    const container = svg.append('g')

    // Process transactions to create nodes and links
    const nodeMap = new Map<string, { id: string; value: number; type: 'sender' | 'receiver' }>()
    const links: Array<{ source: string; target: string; value: number }> = []

    transactions.forEach((tx) => {
      // Add from node
      if (!nodeMap.has(tx.from)) {
        nodeMap.set(tx.from, { id: tx.from, value: 0, type: 'sender' })
      }
      const fromNode = nodeMap.get(tx.from)!
      fromNode.value += tx.amount

      // Add to node
      if (!nodeMap.has(tx.to)) {
        nodeMap.set(tx.to, { id: tx.to, value: 0, type: 'receiver' })
      }
      const toNode = nodeMap.get(tx.to)!
      toNode.value += tx.amount

      // Add link
      links.push({
        source: tx.from,
        target: tx.to,
        value: tx.amount,
      })
    })

    const nodes = Array.from(nodeMap.values())

    // Create simulation
    const simulation = d3
      .forceSimulation(nodes as any)
      .force(
        'link',
        d3
          .forceLink(links)
          .id((d: any) => d.id)
          .distance(100)
          .strength(0.5)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(30))

    // Create links
    const link = container
      .append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#ef4444')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', (d) => Math.sqrt(d.value) * 0.5)
      .attr('class', 'transition-all duration-300')

    // Create nodes
    const node = container
      .append('g')
      .selectAll('circle')
      .data(nodes)
      .enter()
      .append('circle')
      .attr('r', (d) => Math.max(8, Math.min(30, Math.sqrt(d.value) * 2)))
      .attr('fill', (d) => (d.type === 'sender' ? '#f97316' : '#10b981'))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('class', 'cursor-pointer transition-all duration-300')
      .on('mouseover', function (event, d) {
        d3.select(this).attr('r', (d: any) => Math.max(12, Math.min(35, Math.sqrt(d.value) * 2.5)))
        setSelectedNode(d.id)
      })
      .on('mouseout', function (event, d) {
        d3.select(this).attr('r', (d: any) => Math.max(8, Math.min(30, Math.sqrt(d.value) * 2)))
        setSelectedNode(null)
      })

    // Add labels
    const labels = container
      .append('g')
      .selectAll('text')
      .data(nodes)
      .enter()
      .append('text')
      .text((d) => formatAddress(d.id, 4, 4))
      .attr('font-size', '10px')
      .attr('fill', '#fff')
      .attr('text-anchor', 'middle')
      .attr('dy', (d) => Math.max(35, Math.sqrt(d.value) * 2 + 12))
      .attr('class', 'pointer-events-none select-none')

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y)

      node.attr('cx', (d: any) => d.x).attr('cy', (d: any) => d.y)

      labels.attr('x', (d: any) => d.x).attr('y', (d: any) => d.y)
    })

    // Cleanup
    return () => {
      simulation.stop()
    }
  }, [transactions, width, height])

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">🌐 Network Flow Graph</h3>
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Senders</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Receivers</span>
          </div>
        </div>
      </div>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="w-full h-full rounded-lg"
        style={{ maxHeight: '600px' }}
      />
      {selectedNode && (
        <div className="absolute top-4 left-4 bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3">
          <p className="text-white text-sm font-mono">{selectedNode}</p>
        </div>
      )}
    </div>
  )
}



