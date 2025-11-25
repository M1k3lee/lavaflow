'use client'

import { ProfitabilityResult } from '@/lib/profitability'
import { formatNumber } from '@/lib/utils'

interface RecommendationsPanelProps {
  profitability: ProfitabilityResult[]
}

export function RecommendationsPanel({ profitability }: RecommendationsPanelProps) {
  if (profitability.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">
          Recommendations
        </h3>
        <p className="text-gray-400 text-sm">
          Configure your settings to get recommendations
        </p>
      </div>
    )
  }

  const topChain = profitability[0]
  const profitableChains = profitability.filter((p) => p.yearlyProfit > 0)

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <h3 className="text-xl font-semibold text-white mb-4">
        💡 Recommendations
      </h3>
      <div className="space-y-4">
        {topChain && (
          <div className="bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-500/30 rounded-lg p-4">
            <p className="text-sm text-gray-300 mb-2">Best ROI</p>
            <p className="text-lg font-bold text-white">{topChain.chain}</p>
            <p className="text-sm text-green-400 mt-1">
              {topChain.roi.toFixed(2)}% ROI • ${formatNumber(topChain.yearlyProfit)}/year
            </p>
          </div>
        )}

        {profitableChains.length > 0 && (
          <div>
            <p className="text-sm text-gray-300 mb-2">
              Profitable Chains ({profitableChains.length})
            </p>
            <div className="space-y-2">
              {profitableChains.slice(0, 3).map((item) => (
                <div
                  key={item.chain}
                  className="bg-slate-700/50 rounded-lg p-3 border border-slate-600"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{item.chain}</span>
                    <span className="text-sm text-green-400">
                      +${formatNumber(item.yearlyProfit)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {profitability.some((p) => p.breakEvenMonths !== Infinity) && (
          <div>
            <p className="text-sm text-gray-300 mb-2">Fastest Break Even</p>
            {[...profitability]
              .filter((p) => p.breakEvenMonths !== Infinity)
              .sort((a, b) => a.breakEvenMonths - b.breakEvenMonths)
              .slice(0, 1)
              .map((item) => (
                <div
                  key={item.chain}
                  className="bg-slate-700/50 rounded-lg p-3 border border-slate-600"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{item.chain}</span>
                    <span className="text-sm text-orange-400">
                      {item.breakEvenMonths.toFixed(1)} months
                    </span>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  )
}



