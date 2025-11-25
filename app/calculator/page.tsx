'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { ProfitChart } from '@/components/ProfitChart'
import { ChainSelector } from '@/components/ChainSelector'
import { ConfigPanel } from '@/components/ConfigPanel'
import { IncentivePoolPanel } from '@/components/IncentivePoolPanel'
import { RecommendationsPanel } from '@/components/RecommendationsPanel'
import { calculateProfitability, ProfitabilityConfig, Pool } from '@/lib/profitability'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function CalculatorPage() {
  const [config, setConfig] = useState<ProfitabilityConfig>({
    chains: ['LAV1', 'ETH1', 'NEAR'],
    hardwareCost: 5000,
    monthlyCost: 200,
    stake: 10000,
  })

  const { data: pools } = useSWR<Pool[]>('/api/incentive-pools', fetcher, {
    refreshInterval: 300000, // Refresh every 5 minutes (matches cache TTL)
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })
  
  const profitability = pools
    ? calculateProfitability(config, pools)
    : []

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-purple-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-white mb-8">
          💰 Node Profitability Calculator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <ChainSelector
              selected={config.chains}
              onChange={(chains) => setConfig({ ...config, chains })}
            />
            <ConfigPanel config={config} onChange={setConfig} />
            <ProfitChart data={profitability} />
          </div>

          <div className="space-y-6">
            <IncentivePoolPanel pools={pools || []} />
            <RecommendationsPanel profitability={profitability} />
          </div>
        </div>
      </div>
    </div>
  )
}

