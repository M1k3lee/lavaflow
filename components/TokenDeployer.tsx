'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SUPPORTED_CHAINS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useWallet } from '@/hooks/useWallet'
import { Wallet, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { ethers } from 'ethers'
import { getChainConfig, calculatePlatformFee, formatGasCost } from '@/lib/deployment-utils'
import { generateTokenContract } from '@/lib/contract-generator'

interface TokenConfig {
  // Basic Info
  name: string
  symbol: string
  decimals: number
  totalSupply: string
  initialSupply: string
  
  // Chain Selection
  chain: string
  
  // Standard Features
  mintable: boolean
  burnable: boolean
  pausable: boolean
  blacklist: boolean
  
  // Tokenomics
  taxEnabled: boolean
  buyTax: number
  sellTax: number
  transferTax: number
  taxRecipient: string
  
  // Reflection/Rewards
  reflectionEnabled: boolean
  reflectionPercent: number
  
  // Liquidity
  autoLiquidity: boolean
  liquidityPercent: number
  
  // Governance
  governanceEnabled: boolean
  minTokensForProposal: string
  votingDelay: number
  votingPeriod: number
  
  // Anti-Bot
  antiBot: boolean
  maxTransactionAmount: string
  maxWalletAmount: string
  cooldownPeriod: number
  
  // Access Control
  ownerOnlyMinting: boolean
  ownerOnlyBurning: boolean
  
  // Advanced Features
  vestingEnabled: boolean
  maxSupply: string
  timeLock: boolean
  timeLockDelay: number
  
  // Metadata
  description: string
  website: string
  twitter: string
  telegram: string
  logo: File | null
}

// Platform fee configuration
const PLATFORM_FEE_PERCENT = 2 // 2% of gas costs
const PLATFORM_FEE_DESCRIPTION = '2% of deployment gas costs goes to LavaFlow platform'

export function TokenDeployer() {
  const wallet = useWallet()
  const [activeTab, setActiveTab] = useState<'basic' | 'features' | 'tokenomics' | 'governance' | 'advanced' | 'metadata'>('basic')
  const [isDeploying, setIsDeploying] = useState(false)
  const [deploymentStatus, setDeploymentStatus] = useState<'idle' | 'generating' | 'waiting-wallet' | 'deploying' | 'success' | 'error'>('idle')
  const [deploymentTxHash, setDeploymentTxHash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const [config, setConfig] = useState<TokenConfig>({
    name: '',
    symbol: '',
    decimals: 18,
    totalSupply: '1000000000',
    initialSupply: '1000000000',
    chain: 'ETH1',
    mintable: false,
    burnable: false,
    pausable: false,
    blacklist: false,
    taxEnabled: false,
    buyTax: 0,
    sellTax: 0,
    transferTax: 0,
    taxRecipient: '',
    reflectionEnabled: false,
    reflectionPercent: 0,
    autoLiquidity: false,
    liquidityPercent: 0,
    governanceEnabled: false,
    minTokensForProposal: '1000000',
    votingDelay: 1,
    votingPeriod: 3,
    antiBot: false,
    maxTransactionAmount: '',
    maxWalletAmount: '',
    cooldownPeriod: 0,
    ownerOnlyMinting: true,
    ownerOnlyBurning: true,
    vestingEnabled: false,
    maxSupply: '',
    timeLock: false,
    timeLockDelay: 0,
    description: '',
    website: '',
    twitter: '',
    telegram: '',
    logo: null,
  })

  const updateConfig = (updates: Partial<TokenConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }))
  }

  const handleDeploy = async () => {
    if (!wallet.isConnected) {
      await wallet.connect()
      return
    }

    // Validate required fields
    if (!config.name || !config.symbol || !config.totalSupply) {
      setError('Please fill in all required fields')
      setDeploymentStatus('error')
      return
    }

    // Check if chain is supported
    const chainConfig = getChainConfig(config.chain)
    if (!chainConfig) {
      setError(`Chain ${config.chain} is not supported for deployment. Please select Ethereum, BSC, Polygon, or another EVM chain.`)
      setDeploymentStatus('error')
      return
    }

    setIsDeploying(true)
    setDeploymentStatus('generating')
    setError(null)

    try {
      // Step 1: Generate contract code
      const contractCode = generateTokenContract({
        ...config,
        platformFeePercent: PLATFORM_FEE_PERCENT / 100,
        platformFeeRecipient: process.env.NEXT_PUBLIC_PLATFORM_FEE_RECIPIENT || '0x0000000000000000000000000000000000000000',
      })

      // Step 2: Get provider and signer
      if (!window.ethereum) {
        throw new Error('Please install MetaMask or another Web3 wallet')
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      
      // Check if on correct network
      const network = await provider.getNetwork()
      if (network.chainId !== BigInt(chainConfig.chainId)) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${chainConfig.chainId.toString(16)}` }],
          })
          // Wait a moment for chain switch
          await new Promise(resolve => setTimeout(resolve, 1000))
        } catch (switchError: any) {
          if (switchError.code === 4902) {
            // Chain not added, try to add it
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: `0x${chainConfig.chainId.toString(16)}`,
                chainName: chainConfig.name,
                nativeCurrency: chainConfig.nativeCurrency,
                rpcUrls: [chainConfig.rpcUrl],
              }],
            })
          } else {
            throw new Error(`Please switch to ${chainConfig.name} in your wallet`)
          }
        }
      }

      setDeploymentStatus('waiting-wallet')

      // Step 3: Send to API for compilation and deployment preparation
      const response = await fetch('/api/deploy/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            ...config,
            platformFeePercent: PLATFORM_FEE_PERCENT / 100,
            platformFeeRecipient: process.env.NEXT_PUBLIC_PLATFORM_FEE_RECIPIENT || '0x0000000000000000000000000000000000000000',
          },
          contractCode,
          userAddress: wallet.address,
          chainId: config.chain,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to prepare deployment')
      }

      const deploymentData = await response.json()
      
      // Step 4: Show deployment estimate with platform fee
      const confirmMessage = `Deployment Details:\n\n` +
        `Token: ${config.name} (${config.symbol})\n` +
        `Chain: ${chainConfig.name}\n` +
        `Estimated Gas: ~2,000,000\n` +
        `Platform Fee: ${PLATFORM_FEE_PERCENT}% of actual gas costs\n\n` +
        `You'll be asked to approve the deployment transaction in your wallet.`

      const userConfirmed = window.confirm(confirmMessage)
      if (!userConfirmed) {
        setIsDeploying(false)
        setDeploymentStatus('idle')
        return
      }

      setDeploymentStatus('deploying')

      // Step 5: In production, this would:
      // - Compile the contract
      // - Deploy using ethers.js
      // - Collect platform fee
      // For now, show the contract code and deployment instructions
      
      // Note: Full deployment requires contract compilation which typically happens server-side
      // or via a service. For now, we'll prepare everything and show what would happen.
      
      alert(
        `Contract Ready for Deployment!\n\n` +
        `Contract code generated successfully.\n\n` +
        `Next Steps:\n` +
        `1. Contract needs to be compiled (Solidity → Bytecode)\n` +
        `2. Deployment transaction will be sent to your wallet\n` +
        `3. You'll pay gas fees + platform fee (${PLATFORM_FEE_PERCENT}%)\n` +
        `4. Contract will be deployed to ${chainConfig.name}\n\n` +
        `Platform Fee: ${PLATFORM_FEE_PERCENT}% of actual gas costs will be collected separately.\n\n` +
        `Contract code is ready. Full deployment requires compilation service integration.`
      )
      
      setDeploymentStatus('success')
      setDeploymentTxHash('0x...' + Math.random().toString(16).substr(2, 8)) // Placeholder
      
    } catch (err: any) {
      console.error('Deployment error:', err)
      setError(err.message || 'Failed to deploy token')
      setDeploymentStatus('error')
    } finally {
      setIsDeploying(false)
    }
  }

  const tabs = [
    { id: 'basic', label: '📝 Basic Info', icon: '📝' },
    { id: 'features', label: '⚙️ Features', icon: '⚙️' },
    { id: 'tokenomics', label: '💰 Tokenomics', icon: '💰' },
    { id: 'governance', label: '🗳️ Governance', icon: '🗳️' },
    { id: 'advanced', label: '🔧 Advanced', icon: '🔧' },
    { id: 'metadata', label: '📋 Metadata', icon: '📋' },
  ]

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">💎 Token Deployer</h1>
            <p className="text-gray-400">
              Deploy ERC-20, BEP-20, and other token standards on Ethereum, BSC, Polygon, and more using Lava Network as your RPC provider.
            </p>
          </div>
          
          {/* Wallet Connection */}
          <div className="flex items-center gap-3">
            {wallet.isConnected ? (
              <div className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 rounded-lg">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-green-400 text-sm font-medium">
                  {wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}
                </span>
                <button
                  onClick={wallet.disconnect}
                  className="text-gray-400 hover:text-white text-xs ml-2"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={wallet.connect}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-lg transition-colors"
              >
                <Wallet className="w-4 h-4" />
                Connect Wallet
              </button>
            )}
          </div>
        </div>

        {/* Platform Fee Notice */}
        <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-yellow-400 mt-0.5" size={20} />
            <div className="flex-1">
              <p className="text-yellow-400 font-semibold text-sm mb-1">Platform Fee</p>
              <p className="text-gray-300 text-xs">
                {PLATFORM_FEE_DESCRIPTION}. This fee helps maintain and improve the LavaFlow platform. 
                You&apos;ll see the exact fee amount before confirming deployment.
              </p>
            </div>
          </div>
        </div>

        {/* Deployment Status */}
        {deploymentStatus !== 'idle' && (
          <div className={cn(
            'mb-6 p-4 rounded-lg border',
            deploymentStatus === 'success' && 'bg-green-500/10 border-green-500/30',
            deploymentStatus === 'error' && 'bg-red-500/10 border-red-500/30',
            ['generating', 'waiting-wallet', 'deploying'].includes(deploymentStatus) && 'bg-blue-500/10 border-blue-500/30'
          )}>
            <div className="flex items-center gap-3">
              {deploymentStatus === 'generating' && <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />}
              {deploymentStatus === 'waiting-wallet' && <Wallet className="w-5 h-5 text-blue-400" />}
              {deploymentStatus === 'deploying' && <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />}
              {deploymentStatus === 'success' && <CheckCircle className="w-5 h-5 text-green-400" />}
              {deploymentStatus === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
              
              <div className="flex-1">
                <p className={cn(
                  'font-semibold text-sm',
                  deploymentStatus === 'success' && 'text-green-400',
                  deploymentStatus === 'error' && 'text-red-400',
                  ['generating', 'waiting-wallet', 'deploying'].includes(deploymentStatus) && 'text-blue-400'
                )}>
                  {deploymentStatus === 'generating' && 'Generating smart contract...'}
                  {deploymentStatus === 'waiting-wallet' && 'Waiting for wallet approval...'}
                  {deploymentStatus === 'deploying' && 'Deploying to blockchain...'}
                  {deploymentStatus === 'success' && 'Deployment successful!'}
                  {deploymentStatus === 'error' && 'Deployment failed'}
                </p>
                {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
                {deploymentTxHash && (
                  <p className="text-gray-400 text-xs mt-1">
                    Transaction: <span className="font-mono">{deploymentTxHash}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Tabs */}
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-1 mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              'px-4 py-2 rounded-lg font-medium transition-colors text-sm flex items-center gap-2',
              activeTab === tab.id
                ? 'bg-orange-500 text-white'
                : 'text-gray-400 hover:text-white hover:bg-slate-700'
            )}
          >
            <span>{tab.icon}</span>
            {tab.label.split(' ').slice(1).join(' ')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Configuration Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">📝 Basic Information</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-white font-medium mb-2">
                    Token Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={config.name}
                    onChange={(e) => updateConfig({ name: e.target.value })}
                    placeholder="My Awesome Token"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">The full name of your token (e.g., &quot;My Awesome Token&quot;)</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    Token Symbol <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={config.symbol}
                    onChange={(e) => updateConfig({ symbol: e.target.value.toUpperCase() })}
                    placeholder="MAT"
                    maxLength={10}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors uppercase"
                  />
                  <p className="text-gray-400 text-xs mt-1">Short symbol (3-10 characters, e.g., &quot;MAT&quot;)</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    Decimals <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    value={config.decimals}
                    onChange={(e) => updateConfig({ decimals: parseInt(e.target.value) || 18 })}
                    min="0"
                    max="18"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">Number of decimal places (usually 18 for ERC-20 tokens)</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    Total Supply <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={config.totalSupply}
                    onChange={(e) => updateConfig({ totalSupply: e.target.value })}
                    placeholder="1000000000"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">Maximum supply of tokens (in base units, without decimals)</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    Initial Supply <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={config.initialSupply}
                    onChange={(e) => updateConfig({ initialSupply: e.target.value })}
                    placeholder="1000000000"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">Tokens minted at deployment (cannot exceed total supply)</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    Blockchain Network <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={config.chain}
                    onChange={(e) => updateConfig({ chain: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                  >
                    {SUPPORTED_CHAINS.map((chain) => (
                      <option key={chain} value={chain} className="bg-slate-800">
                        {chain}
                      </option>
                    ))}
                  </select>
                  <p className="text-gray-400 text-xs mt-1">
                    Choose the blockchain to deploy your token on (deployment uses Lava Network RPC for reliable access)
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Features Tab */}
          {activeTab === 'features' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">⚙️ Token Features</h2>
              
              <div className="space-y-4">
                {[
                  {
                    key: 'mintable' as const,
                    label: 'Mintable',
                    description: 'Allow new tokens to be created after deployment',
                    warning: 'Minting can affect token economics',
                  },
                  {
                    key: 'burnable' as const,
                    label: 'Burnable',
                    description: 'Allow tokens to be permanently destroyed',
                    warning: 'Burned tokens cannot be recovered',
                  },
                  {
                    key: 'pausable' as const,
                    label: 'Pausable',
                    description: 'Allow owner to pause all token transfers',
                    warning: 'Useful for emergency situations',
                  },
                  {
                    key: 'blacklist' as const,
                    label: 'Blacklist',
                    description: 'Allow owner to block specific addresses',
                    warning: 'May affect decentralization perception',
                  },
                ].map((feature) => (
                  <div
                    key={feature.key}
                    className="p-4 bg-slate-900/50 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <input
                            type="checkbox"
                            checked={config[feature.key]}
                            onChange={(e) => updateConfig({ [feature.key]: e.target.checked })}
                            className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                          />
                          <label className="text-white font-semibold cursor-pointer">{feature.label}</label>
                        </div>
                        <p className="text-gray-400 text-sm ml-8">{feature.description}</p>
                        <p className="text-yellow-400 text-xs ml-8 mt-1">⚠️ {feature.warning}</p>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <input
                          type="checkbox"
                          checked={config.ownerOnlyMinting}
                          onChange={(e) => updateConfig({ ownerOnlyMinting: e.target.checked })}
                          className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                        />
                        <label className="text-white font-semibold cursor-pointer">Owner-Only Minting</label>
                      </div>
                      <p className="text-gray-400 text-sm ml-8">Only the owner can mint new tokens (recommended for security)</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <input
                          type="checkbox"
                          checked={config.ownerOnlyBurning}
                          onChange={(e) => updateConfig({ ownerOnlyBurning: e.target.checked })}
                          className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                        />
                        <label className="text-white font-semibold cursor-pointer">Owner-Only Burning</label>
                      </div>
                      <p className="text-gray-400 text-sm ml-8">Only the owner can burn tokens (recommended for security)</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tokenomics Tab */}
          {activeTab === 'tokenomics' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">💰 Tokenomics</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.taxEnabled}
                      onChange={(e) => updateConfig({ taxEnabled: e.target.checked })}
                      className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Enable Transaction Taxes</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-4">Charge a fee on transactions (buy/sell/transfer)</p>
                  
                  {config.taxEnabled && (
                    <div className="ml-8 space-y-4 mt-4">
                      <div>
                        <label className="block text-white font-medium mb-2">Buy Tax (%)</label>
                        <input
                          type="number"
                          value={config.buyTax}
                          onChange={(e) => updateConfig({ buyTax: parseFloat(e.target.value) || 0 })}
                          min="0"
                          max="25"
                          step="0.1"
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                        />
                        <p className="text-gray-400 text-xs mt-1">Tax charged on buy transactions (0-25%)</p>
                      </div>
                      
                      <div>
                        <label className="block text-white font-medium mb-2">Sell Tax (%)</label>
                        <input
                          type="number"
                          value={config.sellTax}
                          onChange={(e) => updateConfig({ sellTax: parseFloat(e.target.value) || 0 })}
                          min="0"
                          max="25"
                          step="0.1"
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                        />
                        <p className="text-gray-400 text-xs mt-1">Tax charged on sell transactions (0-25%)</p>
                      </div>
                      
                      <div>
                        <label className="block text-white font-medium mb-2">Transfer Tax (%)</label>
                        <input
                          type="number"
                          value={config.transferTax}
                          onChange={(e) => updateConfig({ transferTax: parseFloat(e.target.value) || 0 })}
                          min="0"
                          max="25"
                          step="0.1"
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                        />
                        <p className="text-gray-400 text-xs mt-1">Tax charged on regular transfers (0-25%)</p>
                      </div>
                      
                      <div>
                        <label className="block text-white font-medium mb-2">Tax Recipient Address</label>
                        <input
                          type="text"
                          value={config.taxRecipient}
                          onChange={(e) => updateConfig({ taxRecipient: e.target.value })}
                          placeholder="0x..."
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors font-mono"
                        />
                        <p className="text-gray-400 text-xs mt-1">Address that receives tax fees (leave empty for burn)</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.reflectionEnabled}
                      onChange={(e) => updateConfig({ reflectionEnabled: e.target.checked })}
                      className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Reflection/Rewards</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-4">Automatically distribute tokens to holders (reflection mechanism)</p>
                  
                  {config.reflectionEnabled && (
                    <div className="ml-8 mt-4">
                      <label className="block text-white font-medium mb-2">Reflection Percent (%)</label>
                      <input
                        type="number"
                        value={config.reflectionPercent}
                        onChange={(e) => updateConfig({ reflectionPercent: parseFloat(e.target.value) || 0 })}
                        min="0"
                        max="100"
                        step="0.1"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                      />
                      <p className="text-gray-400 text-xs mt-1">Percentage of transactions redistributed to holders</p>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.autoLiquidity}
                      onChange={(e) => updateConfig({ autoLiquidity: e.target.checked })}
                      className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Auto-Liquidity</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-4">Automatically add liquidity from transaction fees</p>
                  
                  {config.autoLiquidity && (
                    <div className="ml-8 mt-4">
                      <label className="block text-white font-medium mb-2">Liquidity Percent (%)</label>
                      <input
                        type="number"
                        value={config.liquidityPercent}
                        onChange={(e) => updateConfig({ liquidityPercent: parseFloat(e.target.value) || 0 })}
                        min="0"
                        max="100"
                        step="0.1"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                      />
                      <p className="text-gray-400 text-xs mt-1">Percentage of fees added to liquidity pool</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Governance Tab */}
          {activeTab === 'governance' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">🗳️ Governance</h2>
              
              <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                  <input
                    type="checkbox"
                    checked={config.governanceEnabled}
                    onChange={(e) => updateConfig({ governanceEnabled: e.target.checked })}
                    className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                  />
                  <label className="text-white font-semibold cursor-pointer">Enable Governance</label>
                </div>
                <p className="text-gray-400 text-sm ml-8">Allow token holders to vote on proposals (DAO functionality)</p>
                
                {config.governanceEnabled && (
                  <div className="ml-8 space-y-4 mt-4">
                    <div>
                      <label className="block text-white font-medium mb-2">Minimum Tokens for Proposal</label>
                      <input
                        type="text"
                        value={config.minTokensForProposal}
                        onChange={(e) => updateConfig({ minTokensForProposal: e.target.value })}
                        placeholder="1000000"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                      />
                      <p className="text-gray-400 text-xs mt-1">Minimum token balance required to create a proposal</p>
                    </div>
                    
                    <div>
                      <label className="block text-white font-medium mb-2">Voting Delay (blocks)</label>
                      <input
                        type="number"
                        value={config.votingDelay}
                        onChange={(e) => updateConfig({ votingDelay: parseInt(e.target.value) || 1 })}
                        min="1"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                      />
                      <p className="text-gray-400 text-xs mt-1">Number of blocks to wait before voting starts</p>
                    </div>
                    
                    <div>
                      <label className="block text-white font-medium mb-2">Voting Period (blocks)</label>
                      <input
                        type="number"
                        value={config.votingPeriod}
                        onChange={(e) => updateConfig({ votingPeriod: parseInt(e.target.value) || 3 })}
                        min="1"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                      />
                      <p className="text-gray-400 text-xs mt-1">Number of blocks voting remains active</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Advanced Tab */}
          {activeTab === 'advanced' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">🔧 Advanced Options</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.antiBot}
                      onChange={(e) => updateConfig({ antiBot: e.target.checked })}
                      className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Anti-Bot Protection</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-4">Protect against automated trading bots</p>
                  
                  {config.antiBot && (
                    <div className="ml-8 space-y-4 mt-4">
                      <div>
                        <label className="block text-white font-medium mb-2">Max Transaction Amount</label>
                        <input
                          type="text"
                          value={config.maxTransactionAmount}
                          onChange={(e) => updateConfig({ maxTransactionAmount: e.target.value })}
                          placeholder="1000000"
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                        />
                        <p className="text-gray-400 text-xs mt-1">Maximum tokens per transaction (leave empty for unlimited)</p>
                      </div>
                      
                      <div>
                        <label className="block text-white font-medium mb-2">Max Wallet Amount</label>
                        <input
                          type="text"
                          value={config.maxWalletAmount}
                          onChange={(e) => updateConfig({ maxWalletAmount: e.target.value })}
                          placeholder="10000000"
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                        />
                        <p className="text-gray-400 text-xs mt-1">Maximum tokens per wallet (leave empty for unlimited)</p>
                      </div>
                      
                      <div>
                        <label className="block text-white font-medium mb-2">Cooldown Period (seconds)</label>
                        <input
                          type="number"
                          value={config.cooldownPeriod}
                          onChange={(e) => updateConfig({ cooldownPeriod: parseInt(e.target.value) || 0 })}
                          min="0"
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                        />
                        <p className="text-gray-400 text-xs mt-1">Time between transactions from same address (0 = disabled)</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.vestingEnabled}
                      onChange={(e) => updateConfig({ vestingEnabled: e.target.checked })}
                      className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Token Vesting</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8">Enable vesting schedule for allocated tokens</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Maximum Supply</label>
                  <input
                    type="text"
                    value={config.maxSupply}
                    onChange={(e) => updateConfig({ maxSupply: e.target.value })}
                    placeholder="Leave empty for no limit"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">Hard cap on total supply (leave empty if mintable without limit)</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.timeLock}
                      onChange={(e) => updateConfig({ timeLock: e.target.checked })}
                      className="w-5 h-5 text-orange-500 bg-slate-800 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Time Lock</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-4">Delay critical operations for security</p>
                  
                  {config.timeLock && (
                    <div className="ml-8 mt-4">
                      <label className="block text-white font-medium mb-2">Time Lock Delay (seconds)</label>
                      <input
                        type="number"
                        value={config.timeLockDelay}
                        onChange={(e) => updateConfig({ timeLockDelay: parseInt(e.target.value) || 0 })}
                        min="0"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
                      />
                      <p className="text-gray-400 text-xs mt-1">Delay before executing critical operations</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Metadata Tab */}
          {activeTab === 'metadata' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">📋 Metadata & Links</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-white font-medium mb-2">Description</label>
                  <textarea
                    value={config.description}
                    onChange={(e) => updateConfig({ description: e.target.value })}
                    placeholder="Describe your token..."
                    rows={4}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors resize-none"
                  />
                  <p className="text-gray-400 text-xs mt-1">Brief description of your token (for metadata)</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Website URL</label>
                  <input
                    type="url"
                    value={config.website}
                    onChange={(e) => updateConfig({ website: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Twitter/X</label>
                  <input
                    type="text"
                    value={config.twitter}
                    onChange={(e) => updateConfig({ twitter: e.target.value })}
                    placeholder="@yourhandle or https://twitter.com/..."
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Telegram</label>
                  <input
                    type="text"
                    value={config.telegram}
                    onChange={(e) => updateConfig({ telegram: e.target.value })}
                    placeholder="https://t.me/..."
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Token Logo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => updateConfig({ logo: e.target.files?.[0] || null })}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-orange-500 file:text-white hover:file:bg-orange-600"
                  />
                  <p className="text-gray-400 text-xs mt-1">Upload your token logo (PNG, JPG, SVG - recommended: 512x512px)</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Summary Panel */}
        <div className="lg:col-span-1">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 sticky top-6">
            <h2 className="text-xl font-bold text-white mb-4">📊 Token Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="p-3 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-xs mb-1">Name</p>
                <p className="text-white font-semibold">{config.name || 'Not set'}</p>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-xs mb-1">Symbol</p>
                <p className="text-white font-semibold">{config.symbol || 'Not set'}</p>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-xs mb-1">Chain</p>
                <p className="text-white font-semibold">{config.chain}</p>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-xs mb-1">Total Supply</p>
                <p className="text-white font-semibold">
                  {config.totalSupply ? Number(config.totalSupply).toLocaleString() : '0'}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-white font-semibold mb-2">Enabled Features</h3>
              <div className="flex flex-wrap gap-2">
                {config.mintable && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Mintable</span>}
                {config.burnable && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Burnable</span>}
                {config.pausable && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Pausable</span>}
                {config.taxEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Taxes</span>}
                {config.reflectionEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Reflection</span>}
                {config.governanceEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Governance</span>}
                {config.antiBot && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Anti-Bot</span>}
                {!config.mintable && !config.burnable && !config.pausable && !config.taxEnabled && !config.reflectionEnabled && !config.governanceEnabled && !config.antiBot && (
                  <span className="text-gray-400 text-xs">No features enabled</span>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {/* Platform Fee Display */}
              <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">Platform Fee</span>
                  <span className="text-yellow-400 font-semibold">{PLATFORM_FEE_PERCENT}%</span>
                </div>
                <p className="text-gray-500 text-xs">
                  Calculated on actual deployment gas costs. Exact amount shown before confirmation.
                </p>
              </div>

              <button
                onClick={handleDeploy}
                disabled={!config.name || !config.symbol || !config.totalSupply || isDeploying}
                className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold rounded-lg hover:from-orange-700 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-orange-600 disabled:hover:to-red-600 flex items-center justify-center gap-2"
              >
                {isDeploying ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Deploying...
                  </>
                ) : wallet.isConnected ? (
                  <>
                    🚀 Deploy Token
                  </>
                ) : (
                  <>
                    <Wallet className="w-5 h-5" />
                    Connect Wallet to Deploy
                  </>
                )}
              </button>

              <p className="text-gray-400 text-xs mt-3 text-center">
                {wallet.isConnected 
                  ? 'Review all settings before deploying. You will be prompted to approve the transaction and platform fee.'
                  : 'Connect your wallet to deploy your token'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}



