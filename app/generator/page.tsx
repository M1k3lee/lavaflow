'use client'

import { useState } from 'react'
import { TokenDeployer } from '@/components/TokenDeployer'
import { NFTDeployer } from '@/components/NFTDeployer'
import { MFTDeployer } from '@/components/MFTDeployer'
import { DAppDeployer } from '@/components/DAppDeployer'
import { motion } from 'framer-motion'

type DeployerType = 'token' | 'nft' | 'mft' | 'dapp' | null

export default function GeneratorPage() {
  const [deployerType, setDeployerType] = useState<DeployerType>(null)

  const deployerOptions = [
    {
      type: 'token' as DeployerType,
      title: '💎 Token',
      description: 'Deploy ERC-20, BEP-20, and other token standards on Ethereum, BSC, and more',
      features: ['Mintable/Burnable', 'Taxes & Fees', 'Governance', 'Anti-Bot Protection'],
      gradient: 'from-blue-600/20 to-cyan-600/20',
      borderColor: 'border-blue-500/30',
      hoverBorder: 'hover:border-blue-500/60',
    },
    {
      type: 'nft' as DeployerType,
      title: '🖼️ NFT Collection',
      description: 'Create NFT collections on supported chains with royalties and staking',
      features: ['Royalties', 'Reveal Mechanism', 'Staking', 'Metadata Management'],
      gradient: 'from-purple-600/20 to-pink-600/20',
      borderColor: 'border-purple-500/30',
      hoverBorder: 'hover:border-purple-500/60',
    },
    {
      type: 'mft' as DeployerType,
      title: '🎯 MFT (Multi-Fungible Token)',
      description: 'Deploy semi-fungible tokens with batch operations on compatible chains',
      features: ['Batch Operations', 'Semi-Fungible', 'Advanced Metadata', 'Flexible Supply'],
      gradient: 'from-green-600/20 to-emerald-600/20',
      borderColor: 'border-green-500/30',
      hoverBorder: 'hover:border-green-500/60',
    },
    {
      type: 'dapp' as DeployerType,
      title: '🚀 dApp Template',
      description: 'Generate dApp templates with Lava RPC pre-configured for 40+ chains',
      features: ['Marketplace', 'Dashboard', 'DeFi', 'Governance', 'Wallet Connector'],
      gradient: 'from-orange-600/20 to-red-600/20',
      borderColor: 'border-orange-500/30',
      hoverBorder: 'hover:border-orange-500/60',
    },
  ]

  if (deployerType === 'token') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="container mx-auto px-4 py-8">
          <button
            onClick={() => setDeployerType(null)}
            className="mb-6 text-orange-400 hover:text-orange-300 transition-colors font-medium flex items-center gap-2"
          >
            ← Back to Deployer Options
          </button>
          <TokenDeployer />
        </div>
      </div>
    )
  }

  if (deployerType === 'nft') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="container mx-auto px-4 py-8">
          <button
            onClick={() => setDeployerType(null)}
            className="mb-6 text-orange-400 hover:text-orange-300 transition-colors font-medium flex items-center gap-2"
          >
            ← Back to Deployer Options
          </button>
          <NFTDeployer />
        </div>
      </div>
    )
  }

  if (deployerType === 'mft') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="container mx-auto px-4 py-8">
          <button
            onClick={() => setDeployerType(null)}
            className="mb-6 text-orange-400 hover:text-orange-300 transition-colors font-medium flex items-center gap-2"
          >
            ← Back to Deployer Options
          </button>
          <MFTDeployer />
        </div>
      </div>
    )
  }

  if (deployerType === 'dapp') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="container mx-auto px-4 py-8">
          <button
            onClick={() => setDeployerType(null)}
            className="mb-6 text-orange-400 hover:text-orange-300 transition-colors font-medium flex items-center gap-2"
          >
            ← Back to Deployer Options
          </button>
          <DAppDeployer />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-4">
            🚀 Token and dApp Deployer
          </h1>
          <p className="text-xl text-gray-400 mb-2 max-w-3xl mx-auto">
            Deploy tokens, NFTs, MFTs, or dApps on 40+ blockchains with reliable, decentralized RPC infrastructure
          </p>
          <p className="text-gray-500 text-sm">
            Unlike traditional deployment sites that rely on a single RPC endpoint, Lava Network ensures your deployment succeeds with redundant, distributed providers
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-7xl mx-auto">
          {deployerOptions.map((option, index) => (
            <motion.button
              key={option.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setDeployerType(option.type)}
              className={`bg-gradient-to-br ${option.gradient} border-2 ${option.borderColor} ${option.hoverBorder} rounded-xl p-6 backdrop-blur-sm transition-all cursor-pointer text-left hover:scale-105 hover:shadow-xl group h-full flex flex-col`}
            >
              <div className="text-4xl mb-3">{option.title.split(' ')[0]}</div>
              <h2 className="text-xl font-bold text-white mb-2">{option.title.split(' ').slice(1).join(' ')}</h2>
              <p className="text-gray-300 text-xs mb-4 flex-grow">{option.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {option.features.slice(0, 3).map((feature) => (
                  <span
                    key={feature}
                    className="px-2 py-0.5 bg-black/20 text-gray-300 text-xs rounded-full border border-white/10"
                  >
                    {feature}
                  </span>
                ))}
                {option.features.length > 3 && (
                  <span className="px-2 py-0.5 bg-black/20 text-gray-300 text-xs rounded-full border border-white/10">
                    +{option.features.length - 3}
                  </span>
                )}
              </div>
              <div className="flex items-center text-white font-medium text-sm group-hover:translate-x-2 transition-transform mt-auto">
                Get Started
                <span className="ml-2">→</span>
              </div>
            </motion.button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 max-w-3xl mx-auto">
            <h3 className="text-xl font-bold text-white mb-3">✨ Why Use LavaFlow Instead of Direct Deployment Sites?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-300">
              <div>
                <div className="text-2xl mb-2">🛡️</div>
                <p className="font-semibold text-white mb-1">No Single Point of Failure</p>
                <p className="text-gray-400">If one RPC provider goes down, Lava automatically routes to others. Traditional sites fail when their RPC is down.</p>
              </div>
              <div>
                <div className="text-2xl mb-2">🌐</div>
                <p className="font-semibold text-white mb-1">Unified Multi-Chain Interface</p>
                <p className="text-gray-400">Deploy to 40+ chains from one place. No need to learn different tools for each blockchain.</p>
              </div>
              <div>
                <div className="text-2xl mb-2">⚡</div>
                <p className="font-semibold text-white mb-1">Better Performance & Uptime</p>
                <p className="text-gray-400">Distributed RPC network with geographic redundancy means lower latency and 99.9%+ uptime.</p>
              </div>
              <div>
                <div className="text-2xl mb-2">🔧</div>
                <p className="font-semibold text-white mb-1">Pre-Configured Infrastructure</p>
                <p className="text-gray-400">Templates come with Lava RPC already set up. Save hours of configuration time.</p>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-700">
              <p className="text-gray-400 text-sm text-center max-w-2xl mx-auto">
                <span className="text-orange-400 font-semibold">The Key Difference:</span> Traditional deployment sites rely on a single RPC endpoint that can fail. 
                Lava Network uses a decentralized network of RPC providers, so your deployment succeeds even if individual providers have issues.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
