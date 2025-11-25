'use client'

import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { formatNumber } from '@/lib/utils'

interface HeatmapData {
  time: number // Unix timestamp
  blockHeight: number
  transactionCount: number
  value: number
}

interface ActivityHeatmapProps {
  data: HeatmapData[]
  width?: number
  height?: number
}

export function ActivityHeatmap({ data, width = 800, height = 200 }: ActivityHeatmapProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [hoveredCell, setHoveredCell] = useState<HeatmapData | null>(null)

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    // Create container
    const container = svg.append('g')

    // Group data by hour
    const hourGroups = d3.group(
      data,
      (d) => new Date(d.time * 1000).getHours(),
      (d) => new Date(d.time * 1000).getDate()
    )

    const cells: Array<{ hour: number; day: number; value: number; data: HeatmapData[] }> = []
    hourGroups.forEach((dayMap, hour) => {
      dayMap.forEach((dayData, day) => {
        const totalValue = d3.sum(dayData, (d) => d.value)
        cells.push({ hour, day, value: totalValue, data: dayData })
      })
    })

    // Create scales
    const xScale = d3.scaleBand().domain(d3.range(24).map(String)).range([0, width]).padding(0.05)

    const days = Array.from(new Set(cells.map((c) => c.day)))
    const yScale = d3.scaleBand().domain(days.map(String)).range([0, height]).padding(0.05)

    const maxValue = d3.max(cells, (d) => d.value) || 1
    const colorScale = d3
      .scaleSequential(d3.interpolateViridis)
      .domain([0, Math.log10(maxValue + 1) * 10])

    // Create cells
    const cellsGroup = container
      .append('g')
      .selectAll('rect')
      .data(cells)
      .enter()
      .append('rect')
      .attr('x', (d) => xScale(String(d.hour)) || 0)
      .attr('y', (d) => yScale(String(d.day)) || 0)
      .attr('width', xScale.bandwidth())
      .attr('height', yScale.bandwidth())
      .attr('fill', (d) => colorScale(Math.log10(d.value + 1) * 10))
      .attr('rx', 2)
      .attr('class', 'cursor-pointer transition-all duration-200')
      .on('mouseover', function (event, d) {
        d3.select(this).attr('stroke', '#fff').attr('stroke-width', 2)
        setHoveredCell(d.data[0] || null)
      })
      .on('mouseout', function (event, d) {
        d3.select(this).attr('stroke', 'none')
        setHoveredCell(null)
      })

    // Add hour labels
    const hourLabels = container
      .append('g')
      .selectAll('text')
      .data(d3.range(24))
      .enter()
      .append('text')
      .text((d) => `${d}:00`)
      .attr('x', (d) => (xScale(String(d)) || 0) + xScale.bandwidth() / 2)
      .attr('y', height + 15)
      .attr('font-size', '10px')
      .attr('fill', '#9ca3af')
      .attr('text-anchor', 'middle')

    // Cleanup
    return () => {}
  }, [data, width, height])

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">🔥 Activity Heatmap</h3>
        {hoveredCell && (
          <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-2 text-xs">
            <p className="text-white">Block {hoveredCell.blockHeight}</p>
            <p className="text-orange-400 font-bold">{formatNumber(hoveredCell.transactionCount)} txs</p>
          </div>
        )}
      </div>
      <svg
        ref={svgRef}
        width={width}
        height={height + 30}
        className="w-full rounded-lg"
        style={{ maxHeight: '250px' }}
      />
      <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
        <span>Less Activity</span>
        <div className="flex items-center gap-1">
          {[0, 25, 50, 75, 100].map((value) => (
            <div
              key={value}
              className="w-4 h-4 rounded"
              style={{
                background: d3.interpolateViridis(value / 100),
              }}
            />
          ))}
        </div>
        <span>More Activity</span>
      </div>
    </div>
  )
}



