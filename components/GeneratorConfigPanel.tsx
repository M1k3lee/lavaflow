'use client'

import { Template, TemplateConfig } from '@/lib/template-generator'
import { SUPPORTED_CHAINS } from '@/lib/constants'

interface GeneratorConfigPanelProps {
  config: TemplateConfig
  onChange: (config: TemplateConfig) => void
  template: Template
}

export function GeneratorConfigPanel({
  config,
  onChange,
  template,
}: GeneratorConfigPanelProps) {
  const availableChains = SUPPORTED_CHAINS.filter((chain) =>
    template.chains.includes(chain)
  )

  const toggleFeature = (feature: string) => {
    if (config.features.includes(feature)) {
      onChange({
        ...config,
        features: config.features.filter((f) => f !== feature),
      })
    } else {
      onChange({
        ...config,
        features: [...config.features, feature],
      })
    }
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 mb-6">
      <h3 className="text-xl font-semibold text-white mb-4">
        Template Configuration
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Chain
          </label>
          <select
            value={config.chain}
            onChange={(e) => onChange({ ...config, chain: e.target.value })}
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
          >
            {availableChains.map((chain) => (
              <option key={chain} value={chain}>
                {chain}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Theme
          </label>
          <select
            value={config.theme}
            onChange={(e) => onChange({ ...config, theme: e.target.value })}
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-orange-500"
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="auto">Auto</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Features
          </label>
          <div className="flex flex-wrap gap-3">
            {[
              { id: 'wallet-connect', label: 'Wallet Connect' },
              { id: 'lava-rpc', label: 'Lava RPC' },
              { id: 'multi-chain', label: 'Multi-Chain' },
              { id: 'analytics', label: 'Analytics' },
            ].map((feature) => (
              <button
                key={feature.id}
                onClick={() => toggleFeature(feature.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  config.features.includes(feature.id)
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                {feature.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}



