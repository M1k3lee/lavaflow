export interface Pool {
  chain_id: string
  reward_amount: number
  total_relays: number
  provider_count: number
}

export interface ProfitabilityConfig {
  chains: string[]
  hardwareCost: number
  monthlyCost: number
  stake: number
}

export interface ProfitabilityResult {
  chain: string
  dailyEarnings: number
  monthlyEarnings: number
  yearlyEarnings: number
  yearlyProfit: number
  roi: number
  breakEvenMonths: number
  poolSize: number
  providerCount: number
}

export function calculateProfitability(
  config: ProfitabilityConfig,
  pools: Pool[]
): ProfitabilityResult[] {
  const results = config.chains.map((chain) => {
    const pool = pools.find((p) => p.chain_id === chain)

    if (!pool) {
      return {
        chain,
        dailyEarnings: 0,
        monthlyEarnings: 0,
        yearlyEarnings: 0,
        yearlyProfit: 0,
        roi: 0,
        breakEvenMonths: Infinity,
        poolSize: 0,
        providerCount: 0,
      }
    }

    // Estimated daily relays per provider
    const dailyRelays = pool.total_relays / pool.provider_count / 365

    // Reward per relay (simplified)
    const rewardPerRelay = pool.reward_amount / pool.total_relays

    // Daily earnings
    const dailyEarnings = dailyRelays * rewardPerRelay
    const monthlyEarnings = dailyEarnings * 30
    const yearlyEarnings = dailyEarnings * 365

    // Costs
    const yearlyOperatingCost = config.monthlyCost * 12
    const totalFirstYearCost = config.hardwareCost + yearlyOperatingCost

    // Profit
    const yearlyProfit = yearlyEarnings - yearlyOperatingCost
    const roi = totalFirstYearCost > 0 
      ? ((yearlyProfit - config.hardwareCost) / totalFirstYearCost) * 100 
      : 0
    const breakEvenMonths = monthlyEarnings > 0 
      ? totalFirstYearCost / monthlyEarnings 
      : Infinity

    return {
      chain,
      dailyEarnings,
      monthlyEarnings,
      yearlyEarnings,
      yearlyProfit,
      roi,
      breakEvenMonths,
      poolSize: pool.reward_amount,
      providerCount: pool.provider_count,
    }
  })

  return results.sort((a, b) => b.yearlyProfit - a.yearlyProfit)
}



