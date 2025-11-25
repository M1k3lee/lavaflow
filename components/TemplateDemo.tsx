'use client'

import { useState } from 'react'
import { Template } from '@/lib/template-generator'
import { cn } from '@/lib/utils'

interface TemplateDemoProps {
  template: Template
  onClose: () => void
}

export function TemplateDemo({ template, onClose }: TemplateDemoProps) {
  const [activeTab, setActiveTab] = useState<'demo' | 'features'>('demo')

  const demos: Record<string, React.ReactNode> = {
    'nft-marketplace': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">NFT Marketplace Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700 hover:border-orange-500/50 transition-all cursor-pointer">
                <div className="w-full h-48 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-lg mb-3 flex items-center justify-center">
                  <span className="text-4xl">🖼️</span>
                </div>
                <h4 className="text-white font-semibold mb-1">NFT #{i}</h4>
                <p className="text-gray-400 text-sm mb-2">Collection Name</p>
                <div className="flex items-center justify-between">
                  <span className="text-orange-400 font-bold">0.05 ETH</span>
                  <button className="px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white text-sm rounded transition-colors">
                    Buy
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity">
              🎨 Mint NFT
            </button>
            <button className="px-6 py-3 bg-slate-700 text-white font-semibold rounded-lg hover:bg-slate-600 transition-colors">
              📊 View Collection
            </button>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">
            💡 <strong>Live Demo:</strong> This template includes NFT minting, marketplace browsing, buying/selling functionality, and collection management.
          </p>
        </div>
      </div>
    ),
    'token-dashboard': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Token Dashboard Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <p className="text-gray-400 text-sm mb-1">Total Balance</p>
              <p className="text-3xl font-bold text-white mb-2">$12,450.32</p>
              <p className="text-green-400 text-sm">+12.5% (24h)</p>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <p className="text-gray-400 text-sm mb-1">Portfolio Value</p>
              <p className="text-3xl font-bold text-white mb-2">$45,230.18</p>
              <p className="text-green-400 text-sm">+8.2% (24h)</p>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <p className="text-gray-400 text-sm mb-1">Active Tokens</p>
              <p className="text-3xl font-bold text-white mb-2">24</p>
              <p className="text-gray-400 text-sm">Across 5 chains</p>
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <h4 className="text-white font-semibold mb-3">Token Holdings</h4>
            <div className="space-y-2">
              {[
                { name: 'Ethereum', symbol: 'ETH', balance: '2.45', value: '$5,234.50', change: '+5.2%' },
                { name: 'Polygon', symbol: 'MATIC', balance: '12,450', value: '$8,123.20', change: '+12.1%' },
                { name: 'Avalanche', symbol: 'AVAX', balance: '145.2', value: '$4,567.80', change: '-2.3%' },
              ].map((token, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-bold">
                      {token.symbol[0]}
                    </div>
                    <div>
                      <p className="text-white font-semibold">{token.name}</p>
                      <p className="text-gray-400 text-xs">{token.balance} {token.symbol}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">{token.value}</p>
                    <p className={cn('text-xs', token.change.startsWith('+') ? 'text-green-400' : 'text-red-400')}>
                      {token.change}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">
            💡 <strong>Live Demo:</strong> Real-time portfolio tracking, token price charts, transaction history, and multi-chain balance aggregation.
          </p>
        </div>
      </div>
    ),
    'defi-dashboard': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">DeFi Dashboard Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">💎 Staking</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                  <div>
                    <p className="text-white font-medium">Staked Amount</p>
                    <p className="text-gray-400 text-sm">ETH Staking Pool</p>
                  </div>
                  <span className="text-orange-400 font-bold">12.5 ETH</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                  <div>
                    <p className="text-white font-medium">APY</p>
                    <p className="text-gray-400 text-sm">Annual Yield</p>
                  </div>
                  <span className="text-green-400 font-bold">5.2%</span>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">
                  Stake More
                </button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">🔄 Swap</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">From</span>
                    <span className="text-gray-400 text-sm">Balance: 10.5 ETH</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="0.0"
                      className="flex-1 bg-transparent text-white text-xl font-semibold outline-none"
                      defaultValue="1.0"
                    />
                    <button className="px-3 py-1 bg-slate-700 text-white rounded-lg text-sm">
                      ETH
                    </button>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button className="p-2 bg-slate-800 rounded-lg text-white hover:bg-slate-700 transition-colors">
                    ⇅
                  </button>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">To</span>
                    <span className="text-gray-400 text-sm">Balance: 0 USDC</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="0.0"
                      className="flex-1 bg-transparent text-white text-xl font-semibold outline-none"
                      defaultValue="3,250"
                      readOnly
                    />
                    <button className="px-3 py-1 bg-slate-700 text-white rounded-lg text-sm">
                      USDC
                    </button>
                  </div>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">
                  Swap
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">
            💡 <strong>Live Demo:</strong> Token swapping, staking interfaces, liquidity pools, yield farming, and DeFi protocol integrations.
          </p>
        </div>
      </div>
    ),
    'dao-governance': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">DAO Governance Demo</h3>
          <div className="space-y-4">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="text-white font-semibold mb-1">Proposal #42: Upgrade Treasury Contract</h4>
                  <p className="text-gray-400 text-sm">Proposed by 0x1234...5678 • Ends in 3 days</p>
                </div>
                <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                  Active
                </span>
              </div>
              <p className="text-gray-300 text-sm mb-4">
                This proposal seeks to upgrade the DAO treasury contract to implement new security features and gas optimizations.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Votes For</p>
                  <p className="text-green-400 text-xl font-bold">1,234 ETH</p>
                  <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                  </div>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Votes Against</p>
                  <p className="text-red-400 text-xl font-bold">567 ETH</p>
                  <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: '32%' }}></div>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 font-semibold rounded-lg border border-green-500/30 transition-colors">
                  ✅ Vote For
                </button>
                <button className="flex-1 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded-lg border border-red-500/30 transition-colors">
                  ❌ Vote Against
                </button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Voting Power</h4>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">50.5 ETH</p>
                  <p className="text-gray-400 text-sm">Staked in DAO</p>
                </div>
                <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">
                  Delegate Votes
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">
            💡 <strong>Live Demo:</strong> Create proposals, vote on governance decisions, delegate voting power, and track proposal status.
          </p>
        </div>
      </div>
    ),
    'wallet-connector': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Wallet Connector Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Connect Wallet</h4>
              <div className="space-y-2">
                {['MetaMask', 'WalletConnect', 'Coinbase Wallet', 'TronLink'].map((wallet) => (
                  <button
                    key={wallet}
                    className="w-full p-3 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 hover:border-orange-500/50 transition-all flex items-center justify-between group"
                  >
                    <span className="text-white font-medium">{wallet}</span>
                    <span className="text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Connected Account</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Address</p>
                  <p className="text-white font-mono text-sm">0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Network</p>
                  <p className="text-white font-semibold">Ethereum Mainnet</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Balance</p>
                  <p className="text-white font-semibold text-xl">2.45 ETH</p>
                </div>
                <button className="w-full px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded-lg border border-red-500/30 transition-colors">
                  Disconnect
                </button>
              </div>
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <h4 className="text-white font-semibold mb-3">Supported Chains</h4>
            <div className="flex flex-wrap gap-2">
              {['Ethereum', 'Polygon', 'Avalanche', 'Base', 'Arbitrum', 'Optimism'].map((chain) => (
                <span
                  key={chain}
                  className="px-3 py-1 bg-slate-800 text-gray-300 text-sm rounded-lg border border-slate-700"
                >
                  {chain}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">
            💡 <strong>Live Demo:</strong> Multi-chain wallet connection, account management, network switching, and balance display across 40+ chains.
          </p>
        </div>
      </div>
    ),
    'dex-swap': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">DEX Swap Interface Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Swap Tokens</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">From</span>
                    <span className="text-gray-400 text-sm">Balance: 10.5 ETH</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" placeholder="0.0" className="flex-1 bg-transparent text-white text-xl font-semibold outline-none" defaultValue="1.0" />
                    <button className="px-3 py-1 bg-slate-700 text-white rounded-lg text-sm">ETH</button>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button className="p-2 bg-slate-800 rounded-lg text-white hover:bg-slate-700 transition-colors">⇅</button>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">To</span>
                    <span className="text-gray-400 text-sm">Balance: 0 USDC</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" placeholder="0.0" className="flex-1 bg-transparent text-white text-xl font-semibold outline-none" defaultValue="3,250" readOnly />
                    <button className="px-3 py-1 bg-slate-700 text-white rounded-lg text-sm">USDC</button>
                  </div>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Price Impact</span>
                    <span className="text-green-400">0.12%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-1">
                    <span className="text-gray-400">Slippage</span>
                    <span className="text-gray-300">0.5%</span>
                  </div>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Swap</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Liquidity Pools</h4>
              <div className="space-y-2">
                {[
                  { pair: 'ETH/USDC', tvl: '$2.4M', volume: '$450K', apy: '12.5%' },
                  { pair: 'BTC/ETH', tvl: '$1.8M', volume: '$320K', apy: '8.3%' },
                ].map((pool, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold">{pool.pair}</span>
                      <span className="text-green-400 text-sm">{pool.apy} APY</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>TVL: {pool.tvl}</span>
                      <span>24h Vol: {pool.volume}</span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-3 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 font-semibold rounded-lg border border-blue-500/30 transition-colors">Add Liquidity</button>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Token swapping, liquidity pool management, price charts, and slippage protection.</p>
        </div>
      </div>
    ),
    'yield-farming': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Yield Farming Platform Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              { name: 'ETH/USDC Pool', apy: '24.5%', staked: '5.2 ETH', rewards: '0.12 ETH', tvl: '$2.4M' },
              { name: 'BTC/ETH Pool', apy: '18.2%', staked: '2.1 BTC', rewards: '0.05 BTC', tvl: '$1.8M' },
            ].map((farm, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <h4 className="text-white font-semibold mb-3">{farm.name}</h4>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">APY</span>
                    <span className="text-green-400 font-bold">{farm.apy}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">Staked</span>
                    <span className="text-white font-semibold">{farm.staked}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">Rewards</span>
                    <span className="text-orange-400 font-semibold">{farm.rewards}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">Total Value Locked</span>
                    <span className="text-gray-300 text-sm">{farm.tvl}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">Stake</button>
                  <button className="flex-1 px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 font-semibold rounded-lg border border-green-500/30 transition-colors text-sm">Harvest</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Stake liquidity, earn rewards, compound yields, and track farming performance.</p>
        </div>
      </div>
    ),
    'lending-borrowing': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Lending & Borrowing Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">💵 Lend Assets</h4>
              <div className="space-y-3">
                {[
                  { asset: 'ETH', apy: '5.2%', supplied: '12.5 ETH', available: '8.3 ETH' },
                  { asset: 'USDC', apy: '8.5%', supplied: '45,000', available: '30,000' },
                ].map((asset, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-semibold">{asset.asset}</span>
                      <span className="text-green-400 text-sm">{asset.apy} APY</span>
                    </div>
                    <div className="text-xs text-gray-400 mb-2">
                      Supplied: {asset.supplied} • Available: {asset.available}
                    </div>
                    <button className="w-full px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">Supply</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">📊 Borrow Assets</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Collateral Value</span>
                    <span className="text-white font-semibold">$25,450</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Borrowed</span>
                    <span className="text-orange-400 font-semibold">$5,200</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: '20%' }}></div>
                  </div>
                  <div className="text-xs text-gray-400 mb-3">Health Factor: 4.89 (Safe)</div>
                  <button className="w-full px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 font-semibold rounded-lg border border-blue-500/30 transition-colors text-sm">Borrow</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Supply assets to earn interest, borrow against collateral, and manage loan health.</p>
        </div>
      </div>
    ),
    'staking-platform': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Staking Platform Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Stake Tokens</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Staked Amount</span>
                    <span className="text-white font-semibold">12.5 ETH</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">APY</span>
                    <span className="text-green-400 font-bold">8.5%</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Rewards Earned</span>
                    <span className="text-orange-400 font-semibold">1.06 ETH</span>
                  </div>
                  <input type="number" placeholder="Amount to stake" className="w-full p-2 bg-slate-700 rounded-lg text-white mb-2 outline-none" />
                  <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Stake</button>
                </div>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Validators</h4>
              <div className="space-y-2">
                {[
                  { name: 'Validator #1', commission: '5%', staked: '1,234 ETH', apy: '8.2%' },
                  { name: 'Validator #2', commission: '7%', staked: '987 ETH', apy: '7.8%' },
                ].map((validator, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{validator.name}</span>
                      <span className="text-green-400 text-xs">{validator.apy} APY</span>
                    </div>
                    <div className="text-xs text-gray-400">Commission: {validator.commission} • Staked: {validator.staked}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Stake tokens, select validators, earn rewards, and manage staking positions.</p>
        </div>
      </div>
    ),
    'token-vesting': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Token Vesting Dashboard Demo</h3>
          <div className="space-y-4">
            {[
              { name: 'Team Allocation', total: '1,000,000', vested: '450,000', unlocked: '125,000', cliff: '6 months', duration: '4 years' },
              { name: 'Advisor Pool', total: '500,000', vested: '200,000', unlocked: '50,000', cliff: '3 months', duration: '2 years' },
            ].map((schedule, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-white font-semibold">{schedule.name}</h4>
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">Active</span>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Total Allocation</p>
                    <p className="text-white font-semibold">{schedule.total.toLocaleString()} tokens</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Vested</p>
                    <p className="text-green-400 font-semibold">{schedule.vested.toLocaleString()} tokens</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Unlocked</p>
                    <p className="text-orange-400 font-semibold">{schedule.unlocked.toLocaleString()} tokens</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Cliff Period</p>
                    <p className="text-gray-300 text-sm">{schedule.cliff}</p>
                  </div>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2 mb-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${(parseInt(schedule.vested) / parseInt(schedule.total)) * 100}%` }}></div>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">Claim</button>
                  <button className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors text-sm">View Details</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Manage vesting schedules, track allocations, claim unlocked tokens, and view vesting timelines.</p>
        </div>
      </div>
    ),
    'multi-sig-wallet': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Multi-Sig Wallet Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Wallet Details</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Wallet Address</p>
                  <p className="text-white font-mono text-sm">0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Required Signatures</p>
                  <p className="text-white font-semibold">3 of 5</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Balance</p>
                  <p className="text-white font-semibold text-xl">12.5 ETH</p>
                </div>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Signers</h4>
              <div className="space-y-2">
                {['0x1234...5678', '0x2345...6789', '0x3456...7890', '0x4567...8901', '0x5678...9012'].map((signer, i) => (
                  <div key={i} className="p-2 bg-slate-800 rounded-lg flex items-center justify-between">
                    <span className="text-white font-mono text-xs">{signer}</span>
                    <span className={cn('text-xs px-2 py-1 rounded', i < 3 ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400')}>
                      {i < 3 ? '✓ Active' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <h4 className="text-white font-semibold mb-3">Pending Transactions</h4>
            <div className="space-y-2">
              <div className="p-3 bg-slate-800 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-white font-semibold text-sm">Send 2.5 ETH</p>
                    <p className="text-gray-400 text-xs">To: 0x9876...5432</p>
                  </div>
                  <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full border border-yellow-500/30">2/3 Signatures</span>
                </div>
                <div className="flex gap-2 mt-2">
                  <button className="flex-1 px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 font-semibold rounded-lg border border-green-500/30 transition-colors text-sm">Approve</button>
                  <button className="flex-1 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded-lg border border-red-500/30 transition-colors text-sm">Reject</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Create multi-sig wallets, manage signers, approve/reject transactions, and track pending approvals.</p>
        </div>
      </div>
    ),
    'proposal-system': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Proposal System Demo</h3>
          <div className="space-y-4">
            {[
              { id: 42, title: 'Upgrade Treasury Contract', status: 'Active', votesFor: 1234, votesAgainst: 567, endsIn: '3 days' },
              { id: 41, title: 'Add New Validator', status: 'Passed', votesFor: 2345, votesAgainst: 123, endsIn: 'Ended' },
            ].map((proposal) => (
              <div key={proposal.id} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-white font-semibold mb-1">Proposal #{proposal.id}: {proposal.title}</h4>
                    <p className="text-gray-400 text-sm">Ends in {proposal.endsIn}</p>
                  </div>
                  <span className={cn('px-3 py-1 text-xs rounded-full border', proposal.status === 'Active' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30')}>
                    {proposal.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div className="p-2 bg-slate-800 rounded-lg">
                    <p className="text-gray-400 text-xs mb-1">Votes For</p>
                    <p className="text-green-400 text-lg font-bold">{proposal.votesFor.toLocaleString()}</p>
                  </div>
                  <div className="p-2 bg-slate-800 rounded-lg">
                    <p className="text-gray-400 text-xs mb-1">Votes Against</p>
                    <p className="text-red-400 text-lg font-bold">{proposal.votesAgainst.toLocaleString()}</p>
                  </div>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">View Details</button>
              </div>
            ))}
            <button className="w-full px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 font-semibold rounded-lg border border-purple-500/30 transition-colors">+ Create New Proposal</button>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Create proposals, vote with tokens, delegate voting power, and track proposal outcomes.</p>
        </div>
      </div>
    ),
    'nft-staking': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">NFT Staking Platform Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Staked NFTs</h4>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-slate-800 rounded-lg p-2 border border-slate-700 hover:border-orange-500/50 transition-all cursor-pointer">
                    <div className="w-full h-24 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-lg mb-2 flex items-center justify-center">
                      <span className="text-2xl">🖼️</span>
                    </div>
                    <p className="text-white text-xs font-semibold text-center">NFT #{i}</p>
                    <p className="text-gray-400 text-xs text-center">+0.05/day</p>
                  </div>
                ))}
              </div>
              <div className="p-3 bg-slate-800 rounded-lg mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-gray-400 text-sm">Total Rewards</span>
                  <span className="text-orange-400 font-bold">12.5 tokens</span>
                </div>
                <button className="w-full mt-2 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">Harvest</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Staking Pools</h4>
              <div className="space-y-2">
                {[
                  { name: 'Common NFTs', apy: '15%', staked: '1,234', rewards: '0.05/day' },
                  { name: 'Rare NFTs', apy: '25%', staked: '567', rewards: '0.12/day' },
                  { name: 'Legendary NFTs', apy: '50%', staked: '89', rewards: '0.25/day' },
                ].map((pool, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{pool.name}</span>
                      <span className="text-green-400 text-xs">{pool.apy} APY</span>
                    </div>
                    <div className="text-xs text-gray-400">Staked: {pool.staked} • Rewards: {pool.rewards}</div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-3 px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 font-semibold rounded-lg border border-purple-500/30 transition-colors">Stake NFTs</button>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Stake NFTs to earn rewards, manage staking positions, and harvest accumulated tokens.</p>
        </div>
      </div>
    ),
    'gaming-rewards': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Gaming & Rewards Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">🎮 Leaderboard</h4>
              <div className="space-y-2">
                {[
                  { rank: 1, player: '0x1234...5678', score: 12500, rewards: '250 tokens' },
                  { rank: 2, player: '0x2345...6789', score: 9800, rewards: '180 tokens' },
                  { rank: 3, player: '0x3456...7890', score: 8700, rewards: '150 tokens' },
                ].map((entry) => (
                  <div key={entry.rank} className="p-3 bg-slate-800 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={cn('w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm', entry.rank === 1 ? 'bg-yellow-500 text-black' : entry.rank === 2 ? 'bg-gray-400 text-black' : 'bg-orange-600 text-white')}>
                        {entry.rank}
                      </span>
                      <div>
                        <p className="text-white font-semibold text-sm">{entry.player}</p>
                        <p className="text-gray-400 text-xs">Score: {entry.score.toLocaleString()}</p>
                      </div>
                    </div>
                    <span className="text-orange-400 font-semibold text-sm">{entry.rewards}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Stats</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Total Score</p>
                  <p className="text-white font-bold text-2xl">5,420</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Rank</p>
                  <p className="text-white font-bold text-xl">#42</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Rewards Earned</p>
                  <p className="text-orange-400 font-bold text-xl">125 tokens</p>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Claim Rewards</button>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Play games, earn tokens, compete on leaderboards, and claim rewards based on performance.</p>
        </div>
      </div>
    ),
    'nft-launchpad': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">NFT Launchpad Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
              { name: 'Collection Alpha', status: 'Live', price: '0.05 ETH', minted: '2,450', supply: '10,000' },
              { name: 'Collection Beta', status: 'Upcoming', price: '0.08 ETH', minted: '0', supply: '5,000' },
            ].map((collection, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <div className="w-full h-48 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-lg mb-3 flex items-center justify-center">
                  <span className="text-4xl">🖼️</span>
                </div>
                <h4 className="text-white font-semibold mb-1">{collection.name}</h4>
                <p className="text-gray-400 text-xs mb-2">{collection.status}</p>
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Price</span>
                    <span className="text-white font-semibold">{collection.price}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Minted</span>
                    <span className="text-white">{collection.minted} / {collection.supply}</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-1.5">
                    <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${(parseInt(collection.minted) / parseInt(collection.supply)) * 100}%` }}></div>
                  </div>
                </div>
                <button className={cn('w-full px-3 py-2 font-semibold rounded-lg transition-colors text-sm', collection.status === 'Live' ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-slate-700 text-gray-400')}>
                  {collection.status === 'Live' ? 'Mint Now' : 'Join Whitelist'}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Launch NFT collections, manage whitelists, track mint progress, and handle reveal mechanics.</p>
        </div>
      </div>
    ),
    'cross-chain-bridge': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Cross-Chain Bridge Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Bridge Assets</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-2">From Chain</p>
                  <button className="w-full p-2 bg-slate-700 text-white rounded-lg text-sm flex items-center justify-between">
                    <span>Ethereum</span>
                    <span>↓</span>
                  </button>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-2">Amount</p>
                  <div className="flex items-center gap-2">
                    <input type="number" placeholder="0.0" className="flex-1 bg-transparent text-white text-xl font-semibold outline-none" defaultValue="1.0" />
                    <button className="px-3 py-1 bg-slate-700 text-white rounded-lg text-sm">ETH</button>
                  </div>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-2">To Chain</p>
                  <button className="w-full p-2 bg-slate-700 text-white rounded-lg text-sm flex items-center justify-between">
                    <span>Polygon</span>
                    <span>↓</span>
                  </button>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-400">Bridge Fee</span>
                    <span className="text-gray-300">0.001 ETH</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Estimated Time</span>
                    <span className="text-gray-300">~5 minutes</span>
                  </div>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Bridge</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Recent Bridges</h4>
              <div className="space-y-2">
                {[
                  { from: 'ETH', to: 'POLYGON', amount: '2.5 ETH', status: 'Completed', time: '2m ago' },
                  { from: 'AVAX', to: 'ETH', amount: '50 AVAX', status: 'Pending', time: '5m ago' },
                ].map((bridge, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{bridge.amount}</span>
                      <span className={cn('text-xs px-2 py-1 rounded', bridge.status === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400')}>
                        {bridge.status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">{bridge.from} → {bridge.to} • {bridge.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Bridge assets between chains, track bridge transactions, and manage cross-chain transfers.</p>
        </div>
      </div>
    ),
    'token-launchpad': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Token Launchpad Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              { name: 'Project Alpha', status: 'Live', price: '$0.10', raised: '$450K', target: '$1M', participants: '2,345' },
              { name: 'Project Beta', status: 'Upcoming', price: '$0.25', raised: '$0', target: '$500K', participants: '0' },
            ].map((project, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-white font-semibold">{project.name}</h4>
                  <span className={cn('px-3 py-1 text-xs rounded-full border', project.status === 'Live' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30')}>
                    {project.status}
                  </span>
                </div>
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Price</span>
                    <span className="text-white font-semibold">{project.price}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Raised</span>
                    <span className="text-orange-400 font-semibold">{project.raised} / {project.target}</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${(parseFloat(project.raised.replace(/[^0-9.]/g, '')) / parseFloat(project.target.replace(/[^0-9.]/g, ''))) * 100}%` }}></div>
                  </div>
                  <div className="text-xs text-gray-400">Participants: {project.participants}</div>
                </div>
                <button className={cn('w-full px-3 py-2 font-semibold rounded-lg transition-colors text-sm', project.status === 'Live' ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-slate-700 text-gray-400')}>
                  {project.status === 'Live' ? 'Participate' : 'Join Waitlist'}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Launch tokens via IDO/ICO, manage fundraising, track participation, and handle vesting.</p>
        </div>
      </div>
    ),
    'analytics-dashboard': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Blockchain Analytics Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <p className="text-gray-400 text-sm mb-1">Total Transactions</p>
              <p className="text-3xl font-bold text-white mb-2">1.2M</p>
              <p className="text-green-400 text-sm">+15.3% (24h)</p>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <p className="text-gray-400 text-sm mb-1">Active Addresses</p>
              <p className="text-3xl font-bold text-white mb-2">45.2K</p>
              <p className="text-green-400 text-sm">+8.7% (24h)</p>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <p className="text-gray-400 text-sm mb-1">TVL</p>
              <p className="text-3xl font-bold text-white mb-2">$125M</p>
              <p className="text-green-400 text-sm">+12.5% (24h)</p>
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <h4 className="text-white font-semibold mb-3">Top Contracts</h4>
            <div className="space-y-2">
              {[
                { address: '0x1234...5678', txs: '45.2K', volume: '$12.5M' },
                { address: '0x2345...6789', txs: '32.1K', volume: '$8.3M' },
              ].map((contract, i) => (
                <div key={i} className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <p className="text-white font-mono text-sm">{contract.address}</p>
                    <div className="text-right text-xs">
                      <p className="text-gray-300">{contract.txs} txs</p>
                      <p className="text-gray-400">{contract.volume}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Real-time blockchain analytics, transaction tracking, contract monitoring, and network insights.</p>
        </div>
      </div>
    ),
    'social-platform': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Social Media dApp Demo</h3>
          <div className="space-y-4">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                  U
                </div>
                <div className="flex-1">
                  <textarea placeholder="What's on your mind?" className="w-full bg-slate-800 rounded-lg p-3 text-white placeholder-gray-400 outline-none resize-none" rows={3}></textarea>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-3 text-sm text-gray-400">
                  <span>📷 Photo</span>
                  <span>🎥 Video</span>
                  <span>💰 Tip</span>
                </div>
                <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Post</button>
              </div>
            </div>
            {[
              { user: '0x1234...5678', content: 'Just deployed my first dApp! 🚀', likes: 42, tips: '0.5 ETH', time: '2h ago' },
              { user: '0x2345...6789', content: 'The future of DeFi is here! 💎', likes: 89, tips: '1.2 ETH', time: '5h ago' },
            ].map((post, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                    {post.user[2]}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold text-sm">{post.user}</p>
                    <p className="text-gray-400 text-xs">{post.time}</p>
                  </div>
                </div>
                <p className="text-white mb-3">{post.content}</p>
                <div className="flex items-center gap-4 text-sm">
                  <button className="flex items-center gap-1 text-gray-400 hover:text-red-400 transition-colors">
                    ❤️ {post.likes}
                  </button>
                  <button className="flex items-center gap-1 text-gray-400 hover:text-blue-400 transition-colors">
                    💬 Comment
                  </button>
                  <button className="flex items-center gap-1 text-gray-400 hover:text-orange-400 transition-colors">
                    💰 Tip {post.tips}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Create posts, tip creators, earn tokens for engagement, and build a decentralized social network.</p>
        </div>
      </div>
    ),
    'crowdfunding': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Crowdfunding Platform Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              { name: 'Eco-Friendly Project', goal: '$50K', raised: '$32.5K', backers: 234, daysLeft: 12 },
              { name: 'Open Source Tool', goal: '$25K', raised: '$18.2K', backers: 156, daysLeft: 5 },
            ].map((project, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <h4 className="text-white font-semibold mb-3">{project.name}</h4>
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Raised</span>
                    <span className="text-orange-400 font-semibold">{project.raised} / {project.goal}</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${(parseFloat(project.raised.replace(/[^0-9.]/g, '')) / parseFloat(project.goal.replace(/[^0-9.]/g, ''))) * 100}%` }}></div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{project.backers} backers</span>
                    <span>{project.daysLeft} days left</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <input type="number" placeholder="Amount" className="flex-1 p-2 bg-slate-800 rounded-lg text-white outline-none text-sm" />
                  <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">Contribute</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Create campaigns, contribute funds, track milestones, and release funds based on project progress.</p>
        </div>
      </div>
    ),
    'reputation-system': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Reputation System Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Reputation</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg text-center">
                  <p className="text-gray-400 text-sm mb-1">Reputation Score</p>
                  <p className="text-4xl font-bold text-orange-400 mb-2">8.5</p>
                  <div className="flex items-center justify-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < 4 ? 'text-yellow-400' : 'text-gray-600'}>⭐</span>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Verified Identity</span>
                    <span className="text-green-400">✓</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Total Reviews</span>
                    <span className="text-white">42</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Trust Level</span>
                    <span className="text-blue-400 font-semibold">High</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Recent Reviews</h4>
              <div className="space-y-2">
                {[
                  { user: '0x1234...5678', rating: 5, comment: 'Great service!', time: '2d ago' },
                  { user: '0x2345...6789', rating: 4, comment: 'Very reliable', time: '5d ago' },
                ].map((review, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{review.user}</span>
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, j) => (
                          <span key={j} className={j < review.rating ? 'text-yellow-400' : 'text-gray-600'}>⭐</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-300 text-xs mb-1">{review.comment}</p>
                    <p className="text-gray-500 text-xs">{review.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Build reputation scores, verify identities, leave reviews, and establish trust on-chain.</p>
        </div>
      </div>
    ),
    'payment-gateway': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Payment Gateway Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Create Invoice</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Amount</p>
                  <input type="number" placeholder="0.0" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Currency</p>
                  <select className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none">
                    <option>ETH</option>
                    <option>USDC</option>
                    <option>USDT</option>
                  </select>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Description</p>
                  <textarea placeholder="Invoice description" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none resize-none" rows={3}></textarea>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Create Invoice</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Recent Payments</h4>
              <div className="space-y-2">
                {[
                  { id: '#INV-001', amount: '2.5 ETH', status: 'Paid', date: '2h ago' },
                  { id: '#INV-002', amount: '1,250 USDC', status: 'Pending', date: '5h ago' },
                ].map((payment, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{payment.id}</span>
                      <span className={cn('text-xs px-2 py-1 rounded', payment.status === 'Paid' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400')}>
                        {payment.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">{payment.amount}</span>
                      <span className="text-gray-500">{payment.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Create invoices, accept crypto payments, manage subscriptions, and track payment history.</p>
        </div>
      </div>
    ),
    'savings-vault': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Savings Vault Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Savings</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg text-center">
                  <p className="text-gray-400 text-sm mb-1">Total Saved</p>
                  <p className="text-3xl font-bold text-white mb-2">12.5 ETH</p>
                  <p className="text-green-400 text-sm">+8.5% APY</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Earned Interest</span>
                    <span className="text-green-400 font-semibold">1.06 ETH</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Monthly Goal</span>
                    <span className="text-white">2.0 ETH / 2.5 ETH</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <input type="number" placeholder="Amount" className="flex-1 p-2 bg-slate-800 rounded-lg text-white outline-none text-sm" />
                  <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">Deposit</button>
                </div>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Savings Plans</h4>
              <div className="space-y-2">
                {[
                  { name: 'Flexible', apy: '5.2%', minDeposit: '0.1 ETH' },
                  { name: 'Fixed 3M', apy: '8.5%', minDeposit: '1.0 ETH' },
                  { name: 'Fixed 6M', apy: '12.0%', minDeposit: '2.0 ETH' },
                ].map((plan, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{plan.name}</span>
                      <span className="text-green-400 text-xs">{plan.apy} APY</span>
                    </div>
                    <p className="text-gray-400 text-xs">Min: {plan.minDeposit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Deposit savings, earn interest, set savings goals, and optimize yields automatically.</p>
        </div>
      </div>
    ),
    'prediction-market': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Prediction Market Demo</h3>
          <div className="space-y-4">
            {[
              { question: 'Will ETH reach $5,000 by end of 2024?', yesOdds: '65%', yesBets: '12.5 ETH', noOdds: '35%', noBets: '6.8 ETH', endsIn: '45 days' },
              { question: 'Will Bitcoin halving cause price surge?', yesOdds: '72%', yesBets: '25.3 ETH', noOdds: '28%', noBets: '9.2 ETH', endsIn: '12 days' },
            ].map((market, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <h4 className="text-white font-semibold mb-3">{market.question}</h4>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <p className="text-gray-400 text-xs mb-1">Yes</p>
                    <p className="text-green-400 font-bold text-xl mb-1">{market.yesOdds}</p>
                    <p className="text-gray-400 text-xs">{market.yesBets} bet</p>
                    <button className="w-full mt-2 px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 font-semibold rounded-lg border border-green-500/30 transition-colors text-sm">Bet Yes</button>
                  </div>
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <p className="text-gray-400 text-xs mb-1">No</p>
                    <p className="text-red-400 font-bold text-xl mb-1">{market.noOdds}</p>
                    <p className="text-gray-400 text-xs">{market.noBets} bet</p>
                    <button className="w-full mt-2 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded-lg border border-red-500/30 transition-colors text-sm">Bet No</button>
                  </div>
                </div>
                <p className="text-gray-400 text-xs text-center">Ends in {market.endsIn}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Create prediction markets, place bets, track odds, and settle outcomes based on real-world events.</p>
        </div>
      </div>
    ),
    'supply-chain': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Supply Chain Tracker Demo</h3>
          <div className="space-y-4">
            {[
              { id: 'PROD-001', name: 'Organic Coffee Beans', location: 'Colombia → USA', status: 'In Transit', steps: 3, total: 5 },
              { id: 'PROD-002', name: 'Electronics Component', location: 'China → Germany', status: 'Delivered', steps: 5, total: 5 },
            ].map((product, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-white font-semibold">{product.name}</h4>
                    <p className="text-gray-400 text-xs">ID: {product.id}</p>
                  </div>
                  <span className={cn('px-3 py-1 text-xs rounded-full border', product.status === 'Delivered' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30')}>
                    {product.status}
                  </span>
                </div>
                <div className="space-y-2 mb-3">
                  <p className="text-gray-400 text-xs">{product.location}</p>
                  <div className="flex items-center gap-2">
                    {[...Array(product.total)].map((_, j) => (
                      <div key={j} className={cn('flex-1 h-2 rounded-full', j < product.steps ? 'bg-green-500' : 'bg-slate-700')}></div>
                    ))}
                  </div>
                  <p className="text-gray-400 text-xs">Step {product.steps} of {product.total}</p>
                </div>
                <button className="w-full px-3 py-2 bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 font-semibold rounded-lg border border-orange-500/30 transition-colors text-sm">View Details</button>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Track products through supply chains, verify authenticity, and record each step on-chain.</p>
        </div>
      </div>
    ),
    'certification-system': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Certification System Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Issue Certificate</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Recipient Address</p>
                  <input type="text" placeholder="0x..." className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Certificate Type</p>
                  <select className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm">
                    <option>Education</option>
                    <option>Professional</option>
                    <option>Skill Verification</option>
                  </select>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Description</p>
                  <textarea placeholder="Certificate details" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none resize-none" rows={3}></textarea>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Issue Certificate</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Certificates</h4>
              <div className="space-y-2">
                {[
                  { id: 'CERT-001', type: 'Education', issuer: 'University', date: '2024-01-15', verified: true },
                  { id: 'CERT-002', type: 'Professional', issuer: 'Company XYZ', date: '2024-02-20', verified: true },
                ].map((cert, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{cert.type}</span>
                      <span className="text-green-400 text-xs">✓ Verified</span>
                    </div>
                    <p className="text-gray-400 text-xs mb-1">Issued by: {cert.issuer}</p>
                    <p className="text-gray-500 text-xs">ID: {cert.id} • {cert.date}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Issue certificates, verify credentials, and store proof of achievements on-chain.</p>
        </div>
      </div>
    ),
    'notary-service': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Digital Notary Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Timestamp Document</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Document Hash</p>
                  <input type="text" placeholder="0x..." className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm font-mono" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Description</p>
                  <textarea placeholder="Document description" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none resize-none" rows={3}></textarea>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <p className="text-gray-400 text-xs mb-1">Fee</p>
                  <p className="text-white font-semibold">0.001 ETH</p>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Timestamp</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Timestamped Documents</h4>
              <div className="space-y-2">
                {[
                  { hash: '0x1234...5678', date: '2024-01-15 10:30', verified: true },
                  { hash: '0x2345...6789', date: '2024-02-20 14:45', verified: true },
                ].map((doc, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <p className="text-white font-mono text-xs mb-1">{doc.hash}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-gray-400 text-xs">{doc.date}</p>
                      <span className="text-green-400 text-xs">✓ Verified</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Timestamp documents, verify authenticity, and create immutable proof of existence on-chain.</p>
        </div>
      </div>
    ),
    'oracle-dashboard': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Oracle Dashboard Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Price Feeds</h4>
              <div className="space-y-2">
                {[
                  { pair: 'ETH/USD', price: '$3,245.50', change: '+2.5%', lastUpdate: '2s ago' },
                  { pair: 'BTC/USD', price: '$42,180.00', change: '+1.8%', lastUpdate: '3s ago' },
                ].map((feed, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold">{feed.pair}</span>
                      <span className="text-green-400 text-sm">{feed.change}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white font-bold text-lg">{feed.price}</span>
                      <span className="text-gray-400 text-xs">{feed.lastUpdate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Oracle Nodes</h4>
              <div className="space-y-2">
                {[
                  { name: 'Oracle Node #1', status: 'Active', uptime: '99.8%', requests: '1.2M' },
                  { name: 'Oracle Node #2', status: 'Active', uptime: '99.5%', requests: '980K' },
                ].map((node, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{node.name}</span>
                      <span className="text-green-400 text-xs">✓ {node.status}</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      Uptime: {node.uptime} • Requests: {node.requests}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Monitor oracle data feeds, track node performance, and manage off-chain data sources.</p>
        </div>
      </div>
    ),
    'options-trading': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Options Trading Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Create Option</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Asset</p>
                  <select className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm">
                    <option>ETH</option>
                    <option>BTC</option>
                  </select>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Type</p>
                  <div className="flex gap-2">
                    <button className="flex-1 px-3 py-2 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg text-sm">Call</button>
                    <button className="flex-1 px-3 py-2 bg-slate-800 text-gray-400 border border-slate-700 rounded-lg text-sm">Put</button>
                  </div>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Strike Price</p>
                  <input type="number" placeholder="0.0" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Premium</p>
                  <p className="text-white font-semibold">0.05 ETH</p>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Buy Option</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Options</h4>
              <div className="space-y-2">
                {[
                  { type: 'Call', asset: 'ETH', strike: '$3,500', expiry: '7 days', value: '0.12 ETH' },
                  { type: 'Put', asset: 'BTC', strike: '$40,000', expiry: '14 days', value: '0.08 ETH' },
                ].map((option, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{option.type} {option.asset}</span>
                      <span className="text-orange-400 text-xs">{option.value}</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      Strike: {option.strike} • Expires: {option.expiry}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Trade options, manage positions, track expiry dates, and exercise options.</p>
        </div>
      </div>
    ),
    'derivatives-market': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Derivatives Market Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Open Position</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Instrument</p>
                  <select className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm">
                    <option>ETH Perpetual</option>
                    <option>BTC Futures</option>
                  </select>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Position Size</p>
                  <input type="number" placeholder="0.0" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Leverage</p>
                  <select className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm">
                    <option>2x</option>
                    <option>5x</option>
                    <option>10x</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg text-sm">Long</button>
                  <button className="flex-1 px-3 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-sm">Short</button>
                </div>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Active Positions</h4>
              <div className="space-y-2">
                {[
                  { instrument: 'ETH Perpetual', side: 'Long', size: '2.5 ETH', leverage: '5x', pnl: '+$125.50' },
                  { instrument: 'BTC Futures', side: 'Short', size: '0.5 BTC', leverage: '3x', pnl: '-$45.20' },
                ].map((position, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{position.instrument}</span>
                      <span className={cn('text-xs', position.pnl.startsWith('+') ? 'text-green-400' : 'text-red-400')}>
                        {position.pnl}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {position.side} {position.size} @ {position.leverage}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Trade derivatives, manage leveraged positions, track P&L, and liquidate positions.</p>
        </div>
      </div>
    ),
    'insurance-protocol': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Insurance Protocol Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Purchase Coverage</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Coverage Type</p>
                  <select className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm">
                    <option>Smart Contract Risk</option>
                    <option>Exchange Hack</option>
                    <option>Stablecoin Depeg</option>
                  </select>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Coverage Amount</p>
                  <input type="number" placeholder="0.0" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Premium (Monthly)</p>
                  <p className="text-white font-semibold">0.05 ETH</p>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Purchase</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Policies</h4>
              <div className="space-y-2">
                {[
                  { type: 'Smart Contract Risk', amount: '10 ETH', premium: '0.05 ETH/month', status: 'Active' },
                  { type: 'Exchange Hack', amount: '5 ETH', premium: '0.03 ETH/month', status: 'Active' },
                ].map((policy, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{policy.type}</span>
                      <span className="text-green-400 text-xs">✓ {policy.status}</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      Coverage: {policy.amount} • Premium: {policy.premium}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Purchase insurance coverage, manage policies, file claims, and receive payouts.</p>
        </div>
      </div>
    ),
    'airdrop-tool': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Airdrop Tool Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Create Airdrop</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Token Address</p>
                  <input type="text" placeholder="0x..." className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm font-mono" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Total Amount</p>
                  <input type="number" placeholder="0.0" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Recipients</p>
                  <textarea placeholder="One address per line" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none resize-none" rows={4}></textarea>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Create Airdrop</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Airdrop History</h4>
              <div className="space-y-2">
                {[
                  { id: 'AIR-001', token: 'TOKEN', amount: '10,000', recipients: 250, status: 'Completed' },
                  { id: 'AIR-002', token: 'COIN', amount: '5,000', recipients: 100, status: 'Pending' },
                ].map((airdrop, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{airdrop.id}</span>
                      <span className={cn('text-xs px-2 py-1 rounded', airdrop.status === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400')}>
                        {airdrop.status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {airdrop.amount} {airdrop.token} to {airdrop.recipients} recipients
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Create airdrops, distribute tokens to multiple addresses, and track distribution status.</p>
        </div>
      </div>
    ),
    'whitelist-manager': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Whitelist Manager Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Add to Whitelist</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Address</p>
                  <input type="text" placeholder="0x..." className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm font-mono" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Allocation</p>
                  <input type="number" placeholder="0.0" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none" />
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Add</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Whitelist Status</h4>
              <div className="space-y-2">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-gray-400 text-sm">Total Addresses</span>
                    <span className="text-white font-semibold">1,234</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">Total Allocation</span>
                    <span className="text-white font-semibold">50,000 tokens</span>
                  </div>
                </div>
                {[
                  { address: '0x1234...5678', allocation: '500 tokens', verified: true },
                  { address: '0x2345...6789', allocation: '1,000 tokens', verified: true },
                ].map((entry, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-mono text-xs">{entry.address}</span>
                      <span className="text-green-400 text-xs">✓</span>
                    </div>
                    <p className="text-gray-400 text-xs">Allocation: {entry.allocation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Manage whitelists, verify addresses, set allocations, and control access to token sales.</p>
        </div>
      </div>
    ),
    'nft-rental': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">NFT Rental Marketplace Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
              { name: 'NFT #1234', price: '0.05 ETH/day', duration: '7 days', available: true },
              { name: 'NFT #5678', price: '0.12 ETH/day', duration: '30 days', available: true },
            ].map((nft, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <div className="w-full h-32 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-lg mb-3 flex items-center justify-center">
                  <span className="text-3xl">🖼️</span>
                </div>
                <h4 className="text-white font-semibold mb-1 text-sm">{nft.name}</h4>
                <div className="space-y-1 mb-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Price</span>
                    <span className="text-white font-semibold">{nft.price}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Duration</span>
                    <span className="text-gray-300">{nft.duration}</span>
                  </div>
                </div>
                <button className={cn('w-full px-3 py-2 font-semibold rounded-lg transition-colors text-sm', nft.available ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-slate-700 text-gray-400')}>
                  {nft.available ? 'Rent Now' : 'Unavailable'}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Rent NFTs, set rental terms, manage leases, and earn from NFT rentals.</p>
        </div>
      </div>
    ),
    'fractional-nft': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Fractional NFT Platform Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <div className="w-full h-48 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-lg mb-3 flex items-center justify-center">
                <span className="text-4xl">🖼️</span>
              </div>
              <h4 className="text-white font-semibold mb-3">Rare Artwork #001</h4>
              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Total Shares</span>
                  <span className="text-white font-semibold">1,000</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Price per Share</span>
                  <span className="text-white font-semibold">0.1 ETH</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Your Shares</span>
                  <span className="text-orange-400 font-semibold">25</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
                <p className="text-gray-400 text-xs">750 shares sold</p>
              </div>
              <div className="flex gap-2">
                <input type="number" placeholder="Shares" className="flex-1 p-2 bg-slate-800 rounded-lg text-white outline-none text-sm" />
                <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">Buy</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Your Fractional NFTs</h4>
              <div className="space-y-2">
                {[
                  { name: 'Artwork #001', shares: 25, value: '2.5 ETH' },
                  { name: 'Collectible #002', shares: 10, value: '1.0 ETH' },
                ].map((fraction, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{fraction.name}</span>
                      <span className="text-orange-400 text-xs">{fraction.value}</span>
                    </div>
                    <p className="text-gray-400 text-xs">{fraction.shares} shares owned</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Fractionalize NFTs, buy/sell shares, manage ownership, and trade fractional ownership.</p>
        </div>
      </div>
    ),
    'real-estate-tokenization': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Real Estate Tokenization Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              { name: 'Commercial Building', location: 'NYC', value: '$2.5M', tokens: '2,500,000', price: '$1.00', yield: '8.5%' },
              { name: 'Residential Complex', location: 'LA', value: '$1.8M', tokens: '1,800,000', price: '$1.00', yield: '6.2%' },
            ].map((property, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                <h4 className="text-white font-semibold mb-2">{property.name}</h4>
                <p className="text-gray-400 text-xs mb-3">{property.location}</p>
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Total Value</span>
                    <span className="text-white font-semibold">{property.value}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Tokens</span>
                    <span className="text-white">{property.tokens}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Price per Token</span>
                    <span className="text-white font-semibold">{property.price}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Annual Yield</span>
                    <span className="text-green-400 font-semibold">{property.yield}</span>
                  </div>
                </div>
                <button className="w-full px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors text-sm">Invest</button>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Tokenize real estate, fractionalize ownership, distribute rental income, and trade property tokens.</p>
        </div>
      </div>
    ),
    'royalty-tracking': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Royalty Tracking Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Earned Royalties</h4>
              <div className="space-y-3">
                <div className="p-3 bg-slate-800 rounded-lg text-center">
                  <p className="text-gray-400 text-sm mb-1">Total Earned</p>
                  <p className="text-3xl font-bold text-white mb-2">12.5 ETH</p>
                  <p className="text-green-400 text-sm">+2.3 ETH this month</p>
                </div>
                <div className="space-y-2">
                  {[
                    { collection: 'Collection Alpha', sales: 45, royalties: '3.2 ETH' },
                    { collection: 'Collection Beta', sales: 23, royalties: '1.8 ETH' },
                  ].map((royalty, i) => (
                    <div key={i} className="p-2 bg-slate-800 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-white text-sm">{royalty.collection}</span>
                        <span className="text-orange-400 font-semibold text-sm">{royalty.royalties}</span>
                      </div>
                      <p className="text-gray-400 text-xs">{royalty.sales} sales</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Recent Royalty Payments</h4>
              <div className="space-y-2">
                {[
                  { nft: 'NFT #1234', amount: '0.05 ETH', date: '2h ago' },
                  { nft: 'NFT #5678', amount: '0.12 ETH', date: '5h ago' },
                ].map((payment, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{payment.nft}</span>
                      <span className="text-green-400 text-xs">{payment.amount}</span>
                    </div>
                    <p className="text-gray-400 text-xs">{payment.date}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Track NFT royalties, receive automatic payments, view earnings history, and manage royalty settings.</p>
        </div>
      </div>
    ),
    'recurring-payments': (
      <div className="space-y-4">
        <div className="bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Recurring Payments Demo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Create Subscription</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Recipient</p>
                  <input type="text" placeholder="0x..." className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm font-mono" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Amount</p>
                  <input type="number" placeholder="0.0" className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Frequency</p>
                  <select className="w-full p-2 bg-slate-800 rounded-lg text-white outline-none text-sm">
                    <option>Daily</option>
                    <option>Weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
                <button className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Create</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <h4 className="text-white font-semibold mb-3">Active Subscriptions</h4>
              <div className="space-y-2">
                {[
                  { recipient: '0x1234...5678', amount: '0.1 ETH', frequency: 'Monthly', next: '7 days' },
                  { recipient: '0x2345...6789', amount: '0.05 ETH', frequency: 'Weekly', next: '2 days' },
                ].map((sub, i) => (
                  <div key={i} className="p-3 bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-mono text-xs">{sub.recipient}</span>
                      <span className="text-green-400 text-xs">✓ Active</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {sub.amount} {sub.frequency} • Next: {sub.next}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-400 text-sm">💡 <strong>Live Demo:</strong> Set up recurring payments, manage subscriptions, track payment history, and cancel subscriptions.</p>
        </div>
      </div>
    ),
  }

  const features: Record<string, string[]> = {
    'nft-marketplace': [
      'NFT minting interface',
      'Marketplace browsing and search',
      'Buy/sell functionality',
      'Collection management',
      'Royalty system integration',
      'Lava RPC for fast queries',
    ],
    'token-dashboard': [
      'Multi-chain portfolio tracking',
      'Real-time token prices',
      'Transaction history',
      'Price charts and analytics',
      'Token balance aggregation',
      'Lava Network integration',
    ],
    'defi-dashboard': [
      'Token swapping interface',
      'Staking functionality',
      'Liquidity pool management',
      'Yield farming tools',
      'DeFi protocol integrations',
      'Multi-chain support',
    ],
    'dao-governance': [
      'Proposal creation',
      'Voting interface',
      'Vote delegation',
      'Proposal tracking',
      'Governance token integration',
      'On-chain voting',
    ],
    'wallet-connector': [
      'Multi-wallet support',
      '40+ chain compatibility',
      'Network switching',
      'Account management',
      'Balance display',
      'Transaction signing',
    ],
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-lg border border-slate-700 w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">{template.name}</h2>
            <p className="text-gray-400">{template.description}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg text-gray-400 hover:text-white transition-colors rounded-lg"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          <button
            onClick={() => setActiveTab('demo')}
            className={cn(
              'px-6 py-3 font-medium transition-colors',
              activeTab === 'demo'
                ? 'text-orange-400 border-b-2 border-orange-400'
                : 'text-gray-400 hover:text-white'
            )}
          >
            🎮 Interactive Demo
          </button>
          <button
            onClick={() => setActiveTab('features')}
            className={cn(
              'px-6 py-3 font-medium transition-colors',
              activeTab === 'features'
                ? 'text-orange-400 border-b-2 border-orange-400'
                : 'text-gray-400 hover:text-white'
            )}
          >
            ✨ Features
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'demo' ? (
            demos[template.id] || (
              <div className="text-center py-12">
                <p className="text-gray-400">Demo coming soon...</p>
              </div>
            )
          ) : (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white mb-4">Template Features</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(features[template.id] || []).map((feature, index) => (
                  <div
                    key={index}
                    className="p-4 bg-slate-800 rounded-lg border border-slate-700 flex items-center gap-3"
                  >
                    <span className="text-green-400 text-xl">✓</span>
                    <span className="text-white">{feature}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                <p className="text-orange-400 text-sm">
                  💡 <strong>Note:</strong> All templates are pre-configured with Lava Network RPC endpoints and support 
                  the chains listed above. Customize the template after generation to add your own features!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


