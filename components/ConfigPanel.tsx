'use client'

import { ProfitabilityConfig } from '@/lib/profitability'

interface ConfigPanelProps {
  config: ProfitabilityConfig
  onChange: (config: ProfitabilityConfig) => void
}

export function ConfigPanel({ config, onChange }: ConfigPanelProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <h3 className="text-xl font-semibold text-white mb-4">
        Configuration
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Hardware Cost ($)
          </label>
          <input
            type="number"
            value={config.hardwareCost}
            onChange={(e) =>
              onChange({ ...config, hardwareCost: parseFloat(e.target.value) || 0 })
            }
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Monthly Operating Cost ($)
          </label>
          <input
            type="number"
            value={config.monthlyCost}
            onChange={(e) =>
              onChange({ ...config, monthlyCost: parseFloat(e.target.value) || 0 })
            }
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Initial Stake ($)
          </label>
          <input
            type="number"
            value={config.stake}
            onChange={(e) =>
              onChange({ ...config, stake: parseFloat(e.target.value) || 0 })
            }
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>
    </div>
  )
}



