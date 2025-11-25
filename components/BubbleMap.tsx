'use client'

import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { formatAddress, formatNumber } from '@/lib/utils'

interface BubbleData {
  id: string
  value: number
  label?: string
  color?: string
}

interface BubbleMapProps {
  data: BubbleData[]
  width?: number
  height?: number
  title?: string
}

export function BubbleMap({ data, width = 800, height = 600, title = 'Token Distribution' }: BubbleMapProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [selectedBubble, setSelectedBubble] = useState<BubbleData | null>(null)

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    // Create container
    const container = svg.append('g')

    // Normalize data
    const maxValue = d3.max(data, (d) => d.value) || 1
    const normalizedData = data.map((d) => ({
      ...d,
      normalizedValue: d.value / maxValue,
    }))

    // Create force simulation
    const simulation = d3
      .forceSimulation(normalizedData as any)
      .force(
        'collision',
        d3
          .forceCollide()
          .radius((d: any) => Math.sqrt(d.normalizedValue) * 50 + 20)
          .strength(0.8)
      )
      .force('charge', d3.forceManyBody().strength(-100))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('x', d3.forceX(width / 2).strength(0.05))
      .force('y', d3.forceY(height / 2).strength(0.05))

    // Create color scale
    const colorScale = d3
      .scaleSequential(d3.interpolateViridis)
      .domain([0, normalizedData.length - 1])

    // Create bubbles
    const bubbles = container
      .append('g')
      .selectAll('circle')
      .data(normalizedData)
      .enter()
      .append('circle')
      .attr('r', (d: any) => Math.sqrt(d.normalizedValue) * 50)
      .attr('fill', (d, i) => d.color || colorScale(i))
      .attr('fill-opacity', 0.7)
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('class', 'cursor-pointer transition-all duration-300')
      .on('mouseover', function (event, d) {
        d3.select(this)
          .attr('fill-opacity', 1)
          .attr('stroke-width', 3)
          .attr('r', (d: any) => Math.sqrt(d.normalizedValue) * 55)
        setSelectedBubble(d)
      })
      .on('mouseout', function (event, d) {
        d3.select(this)
          .attr('fill-opacity', 0.7)
          .attr('stroke-width', 2)
          .attr('r', (d: any) => Math.sqrt(d.normalizedValue) * 50)
        setSelectedBubble(null)
      })

    // Add labels
    const labels = container
      .append('g')
      .selectAll('text')
      .data(normalizedData)
      .enter()
      .append('text')
      .text((d) => d.label || formatAddress(d.id, 4, 4))
      .attr('font-size', (d: any) => Math.max(10, Math.sqrt(d.normalizedValue) * 8))
      .attr('fill', '#fff')
      .attr('text-anchor', 'middle')
      .attr('font-weight', 'bold')
      .attr('class', 'pointer-events-none select-none')
      .style('text-shadow', '0 1px 2px rgba(0,0,0,0.5)')

    // Add value labels
    const valueLabels = container
      .append('g')
      .selectAll('text')
      .data(normalizedData)
      .enter()
      .append('text')
      .text((d) => formatNumber(d.value))
      .attr('font-size', '9px')
      .attr('fill', '#fff')
      .attr('text-anchor', 'middle')
      .attr('dy', (d: any) => Math.sqrt(d.normalizedValue) * 8 + 12)
      .attr('class', 'pointer-events-none select-none')
      .style('text-shadow', '0 1px 2px rgba(0,0,0,0.5)')

    // Update positions on simulation tick
    simulation.on('tick', () => {
      bubbles.attr('cx', (d: any) => d.x).attr('cy', (d: any) => d.y)

      labels.attr('x', (d: any) => d.x).attr('y', (d: any) => (d.y || 0) - 5)

      valueLabels.attr('x', (d: any) => d.x).attr('y', (d: any) => d.y)
    })

    // Cleanup
    return () => {
      simulation.stop()
    }
  }, [data, width, height])

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">🫧 {title}</h3>
        {selectedBubble && (
          <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-2 text-xs">
            <p className="text-white font-mono">{selectedBubble.id}</p>
            <p className="text-orange-400 font-bold">{formatNumber(selectedBubble.value)}</p>
          </div>
        )}
      </div>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="w-full h-full rounded-lg"
        style={{ maxHeight: '600px' }}
      />
    </div>
  )
}

