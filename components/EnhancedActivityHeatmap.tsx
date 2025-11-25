'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import * as d3 from 'd3'
import { formatNumber } from '@/lib/utils'
import { BlockActivity } from './VisualizationDataProvider'

interface EnhancedActivityHeatmapProps {
  blockActivities: BlockActivity[]
  width?: number
  height?: number
}

export function EnhancedActivityHeatmap({ 
  blockActivities, 
  width = 900, 
  height = 300 
}: EnhancedActivityHeatmapProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [hoveredCell, setHoveredCell] = useState<BlockActivity | null>(null)

  // Process data into time buckets
  const heatmapData = useMemo(() => {
    if (!blockActivities || blockActivities.length === 0) return []

    // Group by hour and day
    const hourMap = new Map<string, BlockActivity[]>()
    
    blockActivities.forEach((block) => {
      const date = new Date(block.timestamp)
      const hour = date.getHours()
      const dayOfWeek = date.getDay()
      const key = `${dayOfWeek}-${hour}`
      
      if (!hourMap.has(key)) {
        hourMap.set(key, [])
      }
      hourMap.get(key)!.push(block)
    })

    const cells: Array<{ 
      day: number
      hour: number
      value: number
      transactionCount: number
      blocks: BlockActivity[]
    }> = []

    hourMap.forEach((blocks, key) => {
      const [day, hour] = key.split('-').map(Number)
      const totalTx = blocks.reduce((sum, b) => sum + b.transactionCount, 0)
      cells.push({
        day,
        hour,
        value: totalTx,
        transactionCount: totalTx,
        blocks,
      })
    })

    return cells
  }, [blockActivities])

  useEffect(() => {
    if (!svgRef.current || heatmapData.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const margin = { top: 40, right: 20, bottom: 60, left: 80 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom

    const container = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    // Scales
    const hourScale = d3.scaleBand()
      .domain(d3.range(24).map(String))
      .range([0, innerWidth])
      .padding(0.05)

    const dayScale = d3.scaleBand()
      .domain(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
      .range([0, innerHeight])
      .padding(0.05)

    const maxValue = d3.max(heatmapData, (d) => d.value) || 1
    const colorScale = d3
      .scaleSequential(d3.interpolateViridis)
      .domain([0, Math.log10(maxValue + 1) * 10])

    // Create cells
    const cells = container
      .append('g')
      .attr('class', 'cells')
      .selectAll('rect')
      .data(heatmapData)
      .enter()
      .append('rect')
      .attr('x', (d) => hourScale(String(d.hour)) || 0)
      .attr('y', (d) => {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        return dayScale(dayNames[d.day]) || 0
      })
      .attr('width', hourScale.bandwidth())
      .attr('height', dayScale.bandwidth())
      .attr('fill', (d) => colorScale(Math.log10(d.value + 1) * 10))
      .attr('rx', 3)
      .attr('class', 'cursor-pointer transition-all duration-200')
      .on('mouseover', function (event, d) {
        d3.select(this)
          .attr('stroke', '#fff')
          .attr('stroke-width', 3)
          .attr('opacity', 1)
        setHoveredCell(d.blocks[0] || null)
      })
      .on('mouseout', function (event, d) {
        d3.select(this)
          .attr('stroke', 'none')
          .attr('opacity', 1)
        setHoveredCell(null)
      })

    // Add hour labels
    container
      .append('g')
      .attr('class', 'hour-labels')
      .selectAll('text')
      .data(d3.range(24))
      .enter()
      .append('text')
      .text((d) => `${d}:00`)
      .attr('x', (d) => (hourScale(String(d)) || 0) + hourScale.bandwidth() / 2)
      .attr('y', innerHeight + 20)
      .attr('font-size', '10px')
      .attr('fill', '#9ca3af')
      .attr('text-anchor', 'middle')

    // Add day labels
    container
      .append('g')
      .attr('class', 'day-labels')
      .selectAll('text')
      .data(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
      .enter()
      .append('text')
      .text((d) => d)
      .attr('x', -10)
      .attr('y', (d) => (dayScale(d) || 0) + dayScale.bandwidth() / 2)
      .attr('font-size', '11px')
      .attr('fill', '#9ca3af')
      .attr('text-anchor', 'end')
      .attr('dominant-baseline', 'middle')

    // Add value labels on cells
    container
      .append('g')
      .attr('class', 'value-labels')
      .selectAll('text')
      .data(heatmapData.filter((d) => d.value > 0))
      .enter()
      .append('text')
      .text((d) => d.transactionCount > 0 ? String(d.transactionCount) : '')
      .attr('x', (d) => (hourScale(String(d.hour)) || 0) + hourScale.bandwidth() / 2)
      .attr('y', (d) => {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        return (dayScale(dayNames[d.day]) || 0) + dayScale.bandwidth() / 2
      })
      .attr('font-size', '9px')
      .attr('fill', '#fff')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-weight', 'bold')
      .style('text-shadow', '0 1px 2px rgba(0,0,0,0.8)')
  }, [heatmapData, width, height])

  if (!blockActivities || blockActivities.length === 0) {
    return (
      <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[300px] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔥</div>
          <p className="text-gray-400 text-lg mb-2">No activity data available</p>
          <p className="text-gray-500 text-sm">Waiting for block data to build heatmap...</p>
          <p className="text-gray-500 text-xs mt-2">The visualization will appear once activity data is available</p>
        </div>
      </div>
    )
  }

  if (heatmapData.length === 0) {
    return (
      <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 min-h-[300px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Processing heatmap data...</p>
          <p className="text-gray-500 text-sm mt-2">Processing block activities over time</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">🔥 Activity Heatmap (Last 7 Days)</h3>
        {hoveredCell && (
          <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 shadow-xl text-xs">
            <p className="text-white font-mono mb-1">Block {hoveredCell.height}</p>
            <div className="flex items-center gap-4">
              <div>
                <span className="text-gray-400">Transactions: </span>
                <span className="text-orange-400 font-bold">{hoveredCell.transactionCount}</span>
              </div>
              <div>
                <span className="text-gray-400">Time: </span>
                <span className="text-white">{new Date(hoveredCell.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mb-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div>
            <p className="text-gray-400 text-xs mb-1">Time Periods</p>
            <p className="text-white font-bold text-lg">{heatmapData.length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Total Activity</p>
            <p className="text-white font-bold text-lg">{formatNumber(heatmapData.reduce((sum, d) => sum + d.value, 0))}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Peak Activity</p>
            <p className="text-white font-bold text-lg">{formatNumber(d3.max(heatmapData, (d) => d.value) || 0)}</p>
          </div>
        </div>
      </div>

      <div className="relative border border-slate-700 rounded-lg overflow-hidden bg-slate-950/50 p-4">
        <svg
          ref={svgRef}
          width={width}
          height={height + 100}
          className="w-full rounded-lg"
          style={{ minHeight: '400px' }}
        />
        
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-700">
          <span className="text-gray-400 text-xs">Less Activity</span>
          <div className="flex items-center gap-2">
            {[0, 0.2, 0.4, 0.6, 0.8, 1].map((value) => (
              <div key={value} className="flex items-center gap-1">
                <div
                  className="w-6 h-4 rounded"
                  style={{
                    background: d3.interpolateViridis(value),
                  }}
                />
              </div>
            ))}
          </div>
          <span className="text-gray-400 text-xs">More Activity</span>
        </div>
      </div>
    </div>
  )
}

