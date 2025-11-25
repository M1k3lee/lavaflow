'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { ProfitabilityResult } from '@/lib/profitability'
import { formatNumber } from '@/lib/utils'

interface ProfitChartProps {
  data: ProfitabilityResult[]
}

export function ProfitChart({ data }: ProfitChartProps) {
  if (data.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">
          Profitability Analysis
        </h3>
        <p className="text-gray-400">Select chains and configure costs to see analysis</p>
      </div>
    )
  }

  const chartData = data.map((item) => ({
    chain: item.chain,
    yearlyProfit: item.yearlyProfit,
    yearlyEarnings: item.yearlyEarnings,
    roi: item.roi,
  }))

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <h3 className="text-xl font-semibold text-white mb-4">
        Profitability Analysis
      </h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="chain"
            stroke="#9ca3af"
            tick={{ fill: '#9ca3af' }}
          />
          <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
            }}
            formatter={(value: number) => `$${formatNumber(value)}`}
          />
          <Legend />
          <Bar dataKey="yearlyProfit" fill="#10b981" name="Yearly Profit ($)" />
          <Bar dataKey="yearlyEarnings" fill="#3b82f6" name="Yearly Earnings ($)" />
        </BarChart>
      </ResponsiveContainer>
      
      <div className="mt-6 space-y-3">
        {data.map((item) => (
          <div
            key={item.chain}
            className="bg-slate-700/50 rounded-lg p-4 border border-slate-600"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-white">{item.chain}</h4>
              <span
                className={`px-3 py-1 rounded text-sm font-medium ${
                  item.yearlyProfit > 0
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                ROI: {item.roi.toFixed(2)}%
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Daily Earnings</p>
                <p className="text-white font-semibold">
                  ${item.dailyEarnings.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Monthly Earnings</p>
                <p className="text-white font-semibold">
                  ${item.monthlyEarnings.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Yearly Profit</p>
                <p className="text-white font-semibold">
                  ${item.yearlyProfit.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Break Even</p>
                <p className="text-white font-semibold">
                  {item.breakEvenMonths === Infinity
                    ? 'N/A'
                    : `${item.breakEvenMonths.toFixed(1)} months`}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}



