'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface NodeProfitabilityExplainerProps {
  chain: string
  monthlyEarnings: number
  requiredStake: number
}

export function NodeProfitabilityExplainer({ 
  chain, 
  monthlyEarnings, 
  requiredStake = 10000 
}: NodeProfitabilityExplainerProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-lg p-6 mt-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">
            💡 How Does Node Profitability Work?
          </h3>
          <p className="text-gray-300 text-sm leading-relaxed">
            Running a Lava Network node isn&apos;t as simple as installing software on your laptop. 
            There are specific requirements and investments needed to generate profit.
          </p>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="ml-4 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
        >
          {isExpanded ? '▼ Show Less' : '▶ Learn More'}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-4 mt-4 pt-4 border-t border-blue-500/30">
          {/* Requirements Section */}
          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              🔒 Investment Requirements
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                  <span className="text-gray-400 text-sm">Required Stake (Bonded Tokens)</span>
                  <span className="text-white font-semibold">${requiredStake.toLocaleString()}</span>
                </div>
                <p className="text-gray-500 text-xs">
                  You must stake LAVA tokens to become a provider. This stake is locked (bonded) 
                  and can be slashed if you misbehave. Think of it as a security deposit.
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                  <span className="text-gray-400 text-sm">Hardware/Infrastructure</span>
                  <span className="text-white font-semibold">$5,000+</span>
                </div>
                <p className="text-gray-500 text-xs">
                  You need reliable server infrastructure (cloud or dedicated hardware) that runs 
                  24/7 with high uptime. Your home laptop won&apos;t work for production nodes.
                </p>
              </div>
            </div>
          </div>

          {/* How It Works Section */}
          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              ⚙️ How Node Profitability Works
            </h4>
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-blue-400 font-bold text-sm flex-shrink-0 mt-0.5">
                  1
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium mb-1">Stake Your Tokens</p>
                  <p className="text-gray-400 text-sm">
                    Bond ${requiredStake.toLocaleString()} worth of LAVA tokens to register as a provider. 
                    This stake is at risk if you provide bad service (slashing).
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-blue-400 font-bold text-sm flex-shrink-0 mt-0.5">
                  2
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium mb-1">Run Infrastructure 24/7</p>
                  <p className="text-gray-400 text-sm">
                    Deploy your node on reliable cloud infrastructure or dedicated servers. 
                    The node must be online continuously to serve RPC requests from consumers.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-blue-400 font-bold text-sm flex-shrink-0 mt-0.5">
                  3
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium mb-1">Earn Rewards</p>
                  <p className="text-gray-400 text-sm">
                    When consumers use your RPC endpoints, you earn LAVA tokens from the incentive pool. 
                    You also receive staking rewards for participating in consensus.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-blue-400 font-bold text-sm flex-shrink-0 mt-0.5">
                  4
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium mb-1">Cover Costs & Profit</p>
                  <p className="text-gray-400 text-sm">
                    Your monthly earnings (${monthlyEarnings.toFixed(2)}) must cover infrastructure costs 
                    (cloud hosting, bandwidth, etc.) and leave profit. The green profit shown is what 
                    remains after operational costs.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Reality Check Section */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
            <h4 className="text-yellow-400 font-semibold mb-2 flex items-center gap-2">
              ⚠️ Important Considerations
            </h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-0.5">•</span>
                <span>
                  <strong>Not just your laptop:</strong> You need 24/7 uptime, which requires 
                  professional cloud infrastructure or dedicated servers.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-0.5">•</span>
                <span>
                  <strong>Stake at risk:</strong> If your node goes offline frequently or provides 
                  bad service, you can lose (slash) your bonded stake.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-0.5">•</span>
                <span>
                  <strong>Competitive market:</strong> Earnings depend on demand and how many other 
                  providers are competing. Actual earnings may vary.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-0.5">•</span>
                <span>
                  <strong>Technical expertise required:</strong> You need to monitor, maintain, and 
                  troubleshoot your node infrastructure. This isn&apos;t passive income.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-0.5">•</span>
                <span>
                  <strong>Token price volatility:</strong> Your returns are in LAVA tokens. Token 
                  price changes affect your actual USD value.
                </span>
              </li>
            </ul>
          </div>

          {/* Minimum Viable vs Profitable */}
          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
            <h4 className="text-white font-semibold mb-3">📊 Minimum Requirements vs Profitable Setup</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <h5 className="text-red-400 font-semibold mb-2 text-sm">❌ Won&apos;t Work</h5>
                <ul className="space-y-1 text-xs text-gray-400">
                  <li>• Running from home laptop</li>
                  <li>• Consumer internet connection</li>
                  <li>• No stake/bonded tokens</li>
                  <li>• Occasional uptime</li>
                  <li>• Unreliable infrastructure</li>
                </ul>
              </div>
              
              <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                <h5 className="text-green-400 font-semibold mb-2 text-sm">✅ Works for Profit</h5>
                <ul className="space-y-1 text-xs text-gray-400">
                  <li>• Cloud VPS or dedicated server</li>
                  <li>• Professional infrastructure (99.9%+ uptime)</li>
                  <li>• ${requiredStake.toLocaleString()}+ stake bonded</li>
                  <li>• 24/7 monitoring and maintenance</li>
                  <li>• Technical knowledge for operations</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Note */}
          <div className="text-center pt-2">
            <p className="text-gray-500 text-xs">
              💡 <strong>Bottom Line:</strong> Running a profitable Lava node requires a significant 
              investment (stake + infrastructure) and technical expertise. The profit shown is 
              theoretical and assumes optimal conditions. Always do your own research!
            </p>
          </div>
        </div>
      )}
    </div>
  )
}



