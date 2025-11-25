'use client'

import { SUPPORTED_CHAINS } from '@/lib/constants'

interface ChainSelectorProps {
  selected: string[]
  onChange: (chains: string[]) => void
}

export function ChainSelector({ selected, onChange }: ChainSelectorProps) {
  const toggleChain = (chain: string) => {
    if (selected.includes(chain)) {
      onChange(selected.filter((c) => c !== chain))
    } else {
      onChange([...selected, chain])
    }
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <h3 className="text-xl font-semibold text-white mb-4">
        Select Chains
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
        {SUPPORTED_CHAINS.slice(0, 20).map((chain) => (
          <button
            key={chain}
            onClick={() => toggleChain(chain)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selected.includes(chain)
                ? 'bg-orange-600 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
            }`}
          >
            {chain}
          </button>
        ))}
      </div>
    </div>
  )
}



