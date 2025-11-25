'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface PerformanceChartsProps {
  data: Array<{
    timestamp: string
    avg_latency: number
    success_rate: number
    relay_count: number
  }>
}

export function PerformanceCharts({ data }: PerformanceChartsProps) {
  if (data.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">
          Performance Trends
        </h3>
        <p className="text-gray-400">No historical data available</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <h3 className="text-xl font-semibold text-white mb-4">
        Performance Trends
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="timestamp"
            stroke="#9ca3af"
            tick={{ fill: '#9ca3af' }}
          />
          <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
          <YAxis
            yAxisId={1}
            orientation="right"
            stroke="#9ca3af"
            tick={{ fill: '#9ca3af' }}
            domain={[0, 1]}
            tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="avg_latency"
            stroke="#f97316"
            strokeWidth={2}
            name="Avg Latency (ms)"
          />
          <Line
            type="monotone"
            dataKey="success_rate"
            stroke="#10b981"
            strokeWidth={2}
            name="Success Rate"
            yAxisId={1}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

