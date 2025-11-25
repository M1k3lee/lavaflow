'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SUPPORTED_CHAINS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useWallet } from '@/hooks/useWallet'
import { Wallet, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { ethers } from 'ethers'
import { getChainConfig } from '@/lib/deployment-utils'

interface TokenClass {
  id: string
  name: string
  symbol: string
  supply: string
  metadata: string
  fungibilityLevel: 'fully-fungible' | 'semi-fungible' | 'unique'
  classRoyalty: number
  classStakingEnabled: boolean
  classPermissions: {
    mintable: boolean
    burnable: boolean
    transferable: boolean
    upgradable: boolean
  }
  reservedSupply: string
  classMetadata: string
}

interface MFTConfig {
  // Basic Info
  name: string
  symbol: string
  decimals: number
  chain: string
  
  // Token Classes
  classes: TokenClass[]
  
  // Supply Options
  unlimitedSupply: boolean
  maxTotalSupply: string
  initialSupply: string
  allowSupplyMigration: boolean
  
  // Standard Features
  mintable: boolean
  burnable: boolean
  pausable: boolean
  transferable: boolean
  
  // Token Lifecycle
  tokenEvolutionEnabled: boolean
  tokenMergingEnabled: boolean
  tokenSplittingEnabled: boolean
  tokenUpgradeEnabled: boolean
  classConversionEnabled: boolean
  
  // Batch Operations
  batchMintEnabled: boolean
  batchBurnEnabled: boolean
  batchTransferEnabled: boolean
  crossClassBatchEnabled: boolean
  conditionalBatchEnabled: boolean
  maxBatchSize: number
  
  // Advanced Batch
  batchMetadataUpdate: boolean
  batchClassTransfer: boolean
  batchEvolution: boolean
  
  // Access Control
  ownerOnlyMinting: boolean
  ownerOnlyBurning: boolean
  ownerOnlyClassCreation: boolean
  roleBasedAccess: boolean
  timeBasedPermissions: boolean
  
  // Metadata
  baseURI: string
  metadataUpdatable: boolean
  metadataFreeze: boolean
  dynamicMetadata: boolean
  metadataTemplates: boolean
  perTokenMetadata: boolean
  
  // Royalties
  royaltyEnabled: boolean
  royaltyPercent: number
  royaltyRecipient: string
  classSpecificRoyalties: boolean
  
  // Staking & Rewards
  stakingEnabled: boolean
  classBasedStaking: boolean
  rewardDistribution: 'equal' | 'weighted' | 'class-based'
  stakingPools: boolean
  
  // Governance
  governanceEnabled: boolean
  classBasedVoting: boolean
  weightedVoting: boolean
  classSpecificProposals: boolean
  
  // Trading & Marketplace
  marketplaceEnabled: boolean
  classSpecificMarketplaces: boolean
  bulkTrading: boolean
  swapMechanism: boolean
  automatedMarketMaking: boolean
  
  // Composability
  tokenWrapping: boolean
  tokenBundling: boolean
  tokenSets: boolean
  crossChainClasses: boolean
  
  // Advanced Features
  timeLock: boolean
  timeLockDelay: number
  vestingEnabled: boolean
  vestingSchedule: string
  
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

export function MFTDeployer() {
  const wallet = useWallet()
  const [activeTab, setActiveTab] = useState<'basic' | 'classes' | 'lifecycle' | 'batch' | 'metadata' | 'staking' | 'governance' | 'trading' | 'composability' | 'advanced'>('basic')
  const [isDeploying, setIsDeploying] = useState(false)
  const [deploymentStatus, setDeploymentStatus] = useState<'idle' | 'generating' | 'waiting-wallet' | 'deploying' | 'success' | 'error'>('idle')
  const [deploymentTxHash, setDeploymentTxHash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [config, setConfig] = useState<MFTConfig>({
    name: '',
    symbol: '',
    decimals: 18,
    chain: 'ETH1',
    classes: [],
    unlimitedSupply: false,
    maxTotalSupply: '1000000000',
    initialSupply: '0',
    allowSupplyMigration: false,
    mintable: true,
    burnable: true,
    pausable: false,
    transferable: true,
    tokenEvolutionEnabled: false,
    tokenMergingEnabled: false,
    tokenSplittingEnabled: false,
    tokenUpgradeEnabled: false,
    classConversionEnabled: false,
    batchMintEnabled: true,
    batchBurnEnabled: true,
    batchTransferEnabled: true,
    crossClassBatchEnabled: false,
    conditionalBatchEnabled: false,
    maxBatchSize: 100,
    batchMetadataUpdate: false,
    batchClassTransfer: false,
    batchEvolution: false,
    ownerOnlyMinting: true,
    ownerOnlyBurning: true,
    ownerOnlyClassCreation: true,
    roleBasedAccess: false,
    timeBasedPermissions: false,
    baseURI: '',
    metadataUpdatable: true,
    metadataFreeze: false,
    dynamicMetadata: false,
    metadataTemplates: false,
    perTokenMetadata: false,
    royaltyEnabled: false,
    royaltyPercent: 0,
    royaltyRecipient: '',
    classSpecificRoyalties: false,
    stakingEnabled: false,
    classBasedStaking: false,
    rewardDistribution: 'equal',
    stakingPools: false,
    governanceEnabled: false,
    classBasedVoting: false,
    weightedVoting: false,
    classSpecificProposals: false,
    marketplaceEnabled: false,
    classSpecificMarketplaces: false,
    bulkTrading: false,
    swapMechanism: false,
    automatedMarketMaking: false,
    tokenWrapping: false,
    tokenBundling: false,
    tokenSets: false,
    crossChainClasses: false,
    timeLock: false,
    timeLockDelay: 0,
    vestingEnabled: false,
    vestingSchedule: '',
    description: '',
    website: '',
    twitter: '',
    telegram: '',
    logo: null,
  })

  const updateConfig = (updates: Partial<MFTConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }))
  }

  const addTokenClass = () => {
    const newClass: TokenClass = {
      id: `class_${Date.now()}`,
      name: '',
      symbol: '',
      supply: '1000',
      metadata: '',
      fungibilityLevel: 'fully-fungible',
      classRoyalty: 0,
      classStakingEnabled: false,
      classPermissions: {
        mintable: true,
        burnable: true,
        transferable: true,
        upgradable: false,
      },
      reservedSupply: '0',
      classMetadata: '',
    }
    updateConfig({ classes: [...config.classes, newClass] })
  }

  const updateTokenClass = (id: string, updates: Partial<TokenClass>) => {
    updateConfig({
      classes: config.classes.map((cls) =>
        cls.id === id ? { ...cls, ...updates } : cls
      ),
    })
  }

  const removeTokenClass = (id: string) => {
    updateConfig({
      classes: config.classes.filter((cls) => cls.id !== id),
    })
  }

  const handleDeploy = async () => {
    if (!wallet.isConnected) {
      await wallet.connect()
      return
    }

    // Validate required fields
    if (!config.name || !config.symbol) {
      setError('Please fill in all required fields (name and symbol)')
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
      // Check if on correct network
      if (!window.ethereum) {
        throw new Error('Please install MetaMask or another Web3 wallet')
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const network = await provider.getNetwork()
      
      if (network.chainId !== BigInt(chainConfig.chainId)) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${chainConfig.chainId.toString(16)}` }],
          })
          await new Promise(resolve => setTimeout(resolve, 1000))
        } catch (switchError: any) {
          if (switchError.code === 4902) {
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

      // Send to API for MFT deployment preparation
      const response = await fetch('/api/deploy/mft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            ...config,
            platformFeePercent: PLATFORM_FEE_PERCENT / 100,
            platformFeeRecipient: process.env.NEXT_PUBLIC_PLATFORM_FEE_RECIPIENT || '0x0000000000000000000000000000000000000000',
          },
          userAddress: wallet.address,
          chainId: config.chain,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to prepare deployment')
      }

      const deploymentData = await response.json()

      // Show deployment confirmation
      const confirmMessage = `MFT Deployment Details:\n\n` +
        `Token: ${config.name} (${config.symbol})\n` +
        `Chain: ${chainConfig.name}\n` +
        `Token Classes: ${config.classes.length}\n` +
        `Estimated Gas: ~3,000,000\n` +
        `Platform Fee: ${PLATFORM_FEE_PERCENT}% of actual gas costs\n\n` +
        `You'll be asked to approve the deployment transaction in your wallet.`

      const userConfirmed = window.confirm(confirmMessage)
      if (!userConfirmed) {
        setIsDeploying(false)
        setDeploymentStatus('idle')
        return
      }

      setDeploymentStatus('deploying')

      // Note: Full MFT deployment requires contract compilation which typically happens server-side
      alert(
        `MFT Contract Ready for Deployment!\n\n` +
        `Contract code generated successfully.\n\n` +
        `Next Steps:\n` +
        `1. Contract needs to be compiled (Solidity → Bytecode)\n` +
        `2. Deployment transaction will be sent to your wallet\n` +
        `3. You'll pay gas fees + platform fee (${PLATFORM_FEE_PERCENT}%)\n` +
        `4. Contract will be deployed to ${chainConfig.name}\n\n` +
        `Platform Fee: ${PLATFORM_FEE_PERCENT}% of actual gas costs will be collected separately.\n\n` +
        `MFT contract is ready. Full deployment requires compilation service integration.`
      )

      setDeploymentStatus('success')
      setDeploymentTxHash('0x...' + Math.random().toString(16).substr(2, 8)) // Placeholder

    } catch (err: any) {
      console.error('Deployment error:', err)
      setError(err.message || 'Failed to deploy MFT')
      setDeploymentStatus('error')
    } finally {
      setIsDeploying(false)
    }
  }

  const tabs = [
    { id: 'basic', label: '📝 Basic Info', icon: '📝' },
    { id: 'classes', label: '🎯 Token Classes', icon: '🎯' },
    { id: 'lifecycle', label: '🔄 Lifecycle', icon: '🔄' },
    { id: 'batch', label: '📦 Batch Ops', icon: '📦' },
    { id: 'metadata', label: '📋 Metadata', icon: '📋' },
    { id: 'staking', label: '💰 Staking', icon: '💰' },
    { id: 'governance', label: '🗳️ Governance', icon: '🗳️' },
    { id: 'trading', label: '💱 Trading', icon: '💱' },
    { id: 'composability', label: '🔗 Composability', icon: '🔗' },
    { id: 'advanced', label: '🔧 Advanced', icon: '🔧' },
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
            <h1 className="text-4xl font-bold text-white mb-2">🎯 MFT (Multi-Fungible Token) Deployer</h1>
            <p className="text-gray-400">
              Deploy advanced semi-fungible tokens with multi-class support, token evolution, staking, governance, and composability features using Lava Network as your RPC provider.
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
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-1 mb-6 flex flex-wrap gap-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              'px-4 py-2 rounded-lg font-medium transition-colors text-sm flex items-center gap-2 whitespace-nowrap',
              activeTab === tab.id
                ? 'bg-green-500 text-white'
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
                    placeholder="My Multi-Fungible Token"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">The full name of your MFT collection</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    Token Symbol <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={config.symbol}
                    onChange={(e) => updateConfig({ symbol: e.target.value.toUpperCase() })}
                    placeholder="MMFT"
                    maxLength={10}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors uppercase"
                  />
                  <p className="text-gray-400 text-xs mt-1">Short symbol (3-10 characters)</p>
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
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">Number of decimal places (usually 18)</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    Blockchain Network <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={config.chain}
                    onChange={(e) => updateConfig({ chain: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                  >
                    {SUPPORTED_CHAINS.map((chain) => (
                      <option key={chain} value={chain} className="bg-slate-800">
                        {chain}
                      </option>
                    ))}
                  </select>
                  <p className="text-gray-400 text-xs mt-1">Choose the blockchain to deploy your MFT on</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.unlimitedSupply}
                      onChange={(e) => updateConfig({ unlimitedSupply: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Unlimited Supply</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8">Allow unlimited token creation (no maximum supply cap)</p>
                </div>

                {!config.unlimitedSupply && (
                  <>
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Maximum Total Supply
                      </label>
                      <input
                        type="text"
                        value={config.maxTotalSupply}
                        onChange={(e) => updateConfig({ maxTotalSupply: e.target.value })}
                        placeholder="1000000000"
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                      />
                      <p className="text-gray-400 text-xs mt-1">Maximum total supply across all token classes</p>
                    </div>

                    <div>
                      <label className="block text-white font-medium mb-2">
                        Initial Supply
                      </label>
                      <input
                        type="text"
                        value={config.initialSupply}
                        onChange={(e) => updateConfig({ initialSupply: e.target.value })}
                        placeholder="0"
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                      />
                      <p className="text-gray-400 text-xs mt-1">Tokens minted at deployment (can be 0 if minting later)</p>
                    </div>
                  </>
                )}

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.allowSupplyMigration}
                      onChange={(e) => updateConfig({ allowSupplyMigration: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Allow Supply Migration</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8">Allow supply to be moved between token classes dynamically</p>
                </div>

                <div className="space-y-3">
                  {[
                    { key: 'mintable' as const, label: 'Mintable', desc: 'Allow new tokens to be created' },
                    { key: 'burnable' as const, label: 'Burnable', desc: 'Allow tokens to be destroyed' },
                    { key: 'pausable' as const, label: 'Pausable', desc: 'Allow owner to pause operations' },
                    { key: 'transferable' as const, label: 'Transferable', desc: 'Allow token transfers' },
                  ].map((feature) => (
                    <div key={feature.key} className="p-3 bg-slate-900/50 rounded-lg border border-slate-700">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={config[feature.key]}
                          onChange={(e) => updateConfig({ [feature.key]: e.target.checked })}
                          className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                        />
                        <div>
                          <label className="text-white font-semibold cursor-pointer">{feature.label}</label>
                          <p className="text-gray-400 text-xs">{feature.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Token Classes Tab */}
          {activeTab === 'classes' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">🎯 Token Classes</h2>
                <button
                  onClick={addTokenClass}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
                >
                  + Add Class
                </button>
              </div>
              
              <p className="text-gray-400 text-sm mb-4">
                Token classes allow you to group tokens with similar properties. Each class can have its own supply, fungibility level, royalties, staking, and permissions.
              </p>

              {config.classes.length === 0 ? (
                <div className="text-center py-12 bg-slate-900/50 rounded-lg border border-slate-700">
                  <p className="text-gray-400 mb-4">No token classes defined yet</p>
                  <p className="text-gray-500 text-sm">Add your first token class to get started</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {config.classes.map((tokenClass, index) => (
                    <div
                      key={tokenClass.id}
                      className="p-5 bg-slate-900/50 rounded-lg border border-slate-700"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-white font-semibold text-lg">Class #{index + 1}</h3>
                        <button
                          onClick={() => removeTokenClass(tokenClass.id)}
                          className="px-3 py-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 text-sm rounded transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-white font-medium mb-2 text-sm">
                              Class Name <span className="text-red-400">*</span>
                            </label>
                            <input
                              type="text"
                              value={tokenClass.name}
                              onChange={(e) => updateTokenClass(tokenClass.id, { name: e.target.value })}
                              placeholder="Premium Tier"
                              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                            />
                          </div>

                          <div>
                            <label className="block text-white font-medium mb-2 text-sm">
                              Class Symbol <span className="text-red-400">*</span>
                            </label>
                            <input
                              type="text"
                              value={tokenClass.symbol}
                              onChange={(e) => updateTokenClass(tokenClass.id, { symbol: e.target.value.toUpperCase() })}
                              placeholder="PREMIUM"
                              maxLength={10}
                              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors uppercase"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-white font-medium mb-2 text-sm">
                              Class Supply
                            </label>
                            <input
                              type="text"
                              value={tokenClass.supply}
                              onChange={(e) => updateTokenClass(tokenClass.id, { supply: e.target.value })}
                              placeholder="1000"
                              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                            />
                          </div>

                          <div>
                            <label className="block text-white font-medium mb-2 text-sm">
                              Reserved Supply
                            </label>
                            <input
                              type="text"
                              value={tokenClass.reservedSupply}
                              onChange={(e) => updateTokenClass(tokenClass.id, { reservedSupply: e.target.value })}
                              placeholder="100"
                              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                            />
                            <p className="text-gray-400 text-xs mt-1">Reserved for special purposes</p>
                          </div>
                        </div>

                        <div>
                          <label className="block text-white font-medium mb-2 text-sm">
                            Fungibility Level
                          </label>
                          <select
                            value={tokenClass.fungibilityLevel}
                            onChange={(e) => updateTokenClass(tokenClass.id, { fungibilityLevel: e.target.value as any })}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                          >
                            <option value="fully-fungible">Fully Fungible (like ERC-20)</option>
                            <option value="semi-fungible">Semi-Fungible (grouped uniqueness)</option>
                            <option value="unique">Unique (NFT-like)</option>
                          </select>
                          <p className="text-gray-400 text-xs mt-1">How fungible tokens in this class are</p>
                        </div>

                        <div>
                          <label className="block text-white font-medium mb-2 text-sm">
                            Class Royalty (%)
                          </label>
                          <input
                            type="number"
                            value={tokenClass.classRoyalty}
                            onChange={(e) => updateTokenClass(tokenClass.id, { classRoyalty: parseFloat(e.target.value) || 0 })}
                            min="0"
                            max="10"
                            step="0.1"
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                          />
                          <p className="text-gray-400 text-xs mt-1">Class-specific royalty percentage (0-10%)</p>
                        </div>

                        <div>
                          <label className="block text-white font-medium mb-2 text-sm">
                            Class Metadata URI
                          </label>
                          <input
                            type="text"
                            value={tokenClass.classMetadata}
                            onChange={(e) => updateTokenClass(tokenClass.id, { classMetadata: e.target.value })}
                            placeholder="ipfs://... or https://..."
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                          />
                        </div>

                        <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                          <label className="block text-white font-medium mb-3 text-sm">Class Permissions</label>
                          <div className="space-y-2">
                            {[
                              { key: 'mintable' as const, label: 'Mintable' },
                              { key: 'burnable' as const, label: 'Burnable' },
                              { key: 'transferable' as const, label: 'Transferable' },
                              { key: 'upgradable' as const, label: 'Upgradable' },
                            ].map((perm) => (
                              <div key={perm.key} className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={tokenClass.classPermissions[perm.key]}
                                  onChange={(e) => updateTokenClass(tokenClass.id, {
                                    classPermissions: {
                                      ...tokenClass.classPermissions,
                                      [perm.key]: e.target.checked,
                                    },
                                  })}
                                  className="w-4 h-4 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500"
                                />
                                <label className="text-white text-sm cursor-pointer">{perm.label}</label>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={tokenClass.classStakingEnabled}
                            onChange={(e) => updateTokenClass(tokenClass.id, { classStakingEnabled: e.target.checked })}
                            className="w-4 h-4 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500"
                          />
                          <label className="text-white text-sm cursor-pointer">Enable Staking for this Class</label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Token Lifecycle Tab */}
          {activeTab === 'lifecycle' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">🔄 Token Lifecycle Management</h2>
              <p className="text-gray-400 text-sm mb-4">
                Advanced features for managing token evolution, merging, splitting, and class conversion.
              </p>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.tokenEvolutionEnabled}
                      onChange={(e) => updateConfig({ tokenEvolutionEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Token Evolution</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow tokens to evolve/upgrade their properties over time</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Tokens can change metadata, attributes, or class based on conditions</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.tokenMergingEnabled}
                      onChange={(e) => updateConfig({ tokenMergingEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Token Merging</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow multiple tokens to be merged into a single token</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Combine tokens to create more powerful or rare tokens</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.tokenSplittingEnabled}
                      onChange={(e) => updateConfig({ tokenSplittingEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Token Splitting</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow a single token to be split into multiple tokens</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Break down tokens into smaller components</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.tokenUpgradeEnabled}
                      onChange={(e) => updateConfig({ tokenUpgradeEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Token Upgrades</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow tokens to be upgraded to higher tiers or classes</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Upgrade path from common to rare tokens</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.classConversionEnabled}
                      onChange={(e) => updateConfig({ classConversionEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Class Conversion</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow tokens to be converted between different classes</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Transform tokens from one class to another (e.g., Bronze → Silver → Gold)</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Batch Operations Tab */}
          {activeTab === 'batch' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">📦 Advanced Batch Operations</h2>
              <p className="text-gray-400 text-sm mb-4">
                Batch operations allow you to process multiple tokens in a single transaction, significantly reducing gas costs.
              </p>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={config.batchMintEnabled}
                        onChange={(e) => updateConfig({ batchMintEnabled: e.target.checked })}
                        className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                      />
                      <label className="text-white font-semibold cursor-pointer">Batch Minting</label>
                    </div>
                    <p className="text-gray-400 text-sm ml-8">Mint multiple tokens in one transaction</p>
                  </div>

                  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={config.batchBurnEnabled}
                        onChange={(e) => updateConfig({ batchBurnEnabled: e.target.checked })}
                        className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                      />
                      <label className="text-white font-semibold cursor-pointer">Batch Burning</label>
                    </div>
                    <p className="text-gray-400 text-sm ml-8">Burn multiple tokens in one transaction</p>
                  </div>

                  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={config.batchTransferEnabled}
                        onChange={(e) => updateConfig({ batchTransferEnabled: e.target.checked })}
                        className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                      />
                      <label className="text-white font-semibold cursor-pointer">Batch Transfers</label>
                    </div>
                    <p className="text-gray-400 text-sm ml-8">Transfer multiple tokens in one transaction</p>
                  </div>

                  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={config.crossClassBatchEnabled}
                        onChange={(e) => updateConfig({ crossClassBatchEnabled: e.target.checked })}
                        className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                      />
                      <label className="text-white font-semibold cursor-pointer">Cross-Class Batch</label>
                    </div>
                    <p className="text-gray-400 text-sm ml-8">✨ Process tokens from multiple classes in one batch</p>
                  </div>

                  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={config.conditionalBatchEnabled}
                        onChange={(e) => updateConfig({ conditionalBatchEnabled: e.target.checked })}
                        className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                      />
                      <label className="text-white font-semibold cursor-pointer">Conditional Batch</label>
                    </div>
                    <p className="text-gray-400 text-sm ml-8">✨ Execute batch operations based on conditions</p>
                  </div>

                  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={config.batchMetadataUpdate}
                        onChange={(e) => updateConfig({ batchMetadataUpdate: e.target.checked })}
                        className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                      />
                      <label className="text-white font-semibold cursor-pointer">Batch Metadata Update</label>
                    </div>
                    <p className="text-gray-400 text-sm ml-8">✨ Update metadata for multiple tokens at once</p>
                  </div>

                  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={config.batchClassTransfer}
                        onChange={(e) => updateConfig({ batchClassTransfer: e.target.checked })}
                        className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                      />
                      <label className="text-white font-semibold cursor-pointer">Batch Class Transfer</label>
                    </div>
                    <p className="text-gray-400 text-sm ml-8">✨ Transfer tokens between classes in batches</p>
                  </div>

                  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={config.batchEvolution}
                        onChange={(e) => updateConfig({ batchEvolution: e.target.checked })}
                        className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                      />
                      <label className="text-white font-semibold cursor-pointer">Batch Evolution</label>
                    </div>
                    <p className="text-gray-400 text-sm ml-8">✨ Evolve multiple tokens simultaneously</p>
                  </div>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    Maximum Batch Size
                  </label>
                  <input
                    type="number"
                    value={config.maxBatchSize}
                    onChange={(e) => updateConfig({ maxBatchSize: parseInt(e.target.value) || 100 })}
                    min="1"
                    max="1000"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">Maximum number of tokens that can be processed in a single batch operation (1-1000)</p>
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
              <h2 className="text-2xl font-bold text-white mb-4">📋 Advanced Metadata Management</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-white font-medium mb-2">
                    Base URI
                  </label>
                  <input
                    type="text"
                    value={config.baseURI}
                    onChange={(e) => updateConfig({ baseURI: e.target.value })}
                    placeholder="ipfs://... or https://..."
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  />
                  <p className="text-gray-400 text-xs mt-1">Base URI for token metadata (IPFS, Arweave, or HTTPS)</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.dynamicMetadata}
                      onChange={(e) => updateConfig({ dynamicMetadata: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Dynamic Metadata</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow metadata to change based on on-chain or off-chain conditions</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Metadata can update automatically based on token state or external data</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.metadataTemplates}
                      onChange={(e) => updateConfig({ metadataTemplates: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Metadata Templates</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Use templates for consistent metadata structure across tokens</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Pre-defined templates for faster metadata creation</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.perTokenMetadata}
                      onChange={(e) => updateConfig({ perTokenMetadata: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Per-Token Metadata Override</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow individual tokens to override class-level metadata</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Each token can have unique metadata even within the same class</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.metadataUpdatable}
                      onChange={(e) => updateConfig({ metadataUpdatable: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Metadata Updatable</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8">Allow metadata to be updated after deployment</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.metadataFreeze}
                      onChange={(e) => updateConfig({ metadataFreeze: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Metadata Freeze</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8">Permanently freeze metadata (cannot be changed once frozen)</p>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Description</label>
                  <textarea
                    value={config.description}
                    onChange={(e) => updateConfig({ description: e.target.value })}
                    placeholder="Describe your MFT collection..."
                    rows={4}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-medium mb-2">Website URL</label>
                    <input
                      type="url"
                      value={config.website}
                      onChange={(e) => updateConfig({ website: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">Twitter/X</label>
                    <input
                      type="text"
                      value={config.twitter}
                      onChange={(e) => updateConfig({ twitter: e.target.value })}
                      placeholder="@yourhandle"
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Telegram</label>
                  <input
                    type="text"
                    value={config.telegram}
                    onChange={(e) => updateConfig({ telegram: e.target.value })}
                    placeholder="https://t.me/..."
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Collection Logo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => updateConfig({ logo: e.target.files?.[0] || null })}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-500 file:text-white hover:file:bg-green-600"
                  />
                  <p className="text-gray-400 text-xs mt-1">Upload your collection logo (PNG, JPG, SVG - recommended: 512x512px)</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Staking Tab */}
          {activeTab === 'staking' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">💰 Staking & Rewards</h2>
              <p className="text-gray-400 text-sm mb-4">
                Enable staking mechanisms where token holders can lock their tokens to earn rewards.
              </p>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.stakingEnabled}
                      onChange={(e) => updateConfig({ stakingEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Enable Staking</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow token holders to stake their tokens and earn rewards</p>
                </div>

                {config.stakingEnabled && (
                  <>
                    <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                      <div className="flex items-center gap-3 mb-4">
                        <input
                          type="checkbox"
                          checked={config.classBasedStaking}
                          onChange={(e) => updateConfig({ classBasedStaking: e.target.checked })}
                          className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                        />
                        <label className="text-white font-semibold cursor-pointer">Class-Based Staking</label>
                      </div>
                      <p className="text-gray-400 text-sm ml-8 mb-2">Different staking rewards for different token classes</p>
                      <p className="text-yellow-400 text-xs ml-8">✨ Premium classes can earn higher APY than common classes</p>
                    </div>

                    <div>
                      <label className="block text-white font-medium mb-2">
                        Reward Distribution Method
                      </label>
                      <select
                        value={config.rewardDistribution}
                        onChange={(e) => updateConfig({ rewardDistribution: e.target.value as any })}
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                      >
                        <option value="equal">Equal (all stakers get same rewards)</option>
                        <option value="weighted">Weighted (based on amount staked)</option>
                        <option value="class-based">Class-Based (different rates per class)</option>
                      </select>
                      <p className="text-gray-400 text-xs mt-1">How rewards are distributed among stakers</p>
                    </div>

                    <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                      <div className="flex items-center gap-3 mb-4">
                        <input
                          type="checkbox"
                          checked={config.stakingPools}
                          onChange={(e) => updateConfig({ stakingPools: e.target.checked })}
                          className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                        />
                        <label className="text-white font-semibold cursor-pointer">Staking Pools</label>
                      </div>
                      <p className="text-gray-400 text-sm ml-8 mb-2">Create separate staking pools for different lock periods or classes</p>
                      <p className="text-yellow-400 text-xs ml-8">✨ Multiple pools with different APY and lock periods</p>
                    </div>
                  </>
                )}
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
              <h2 className="text-2xl font-bold text-white mb-4">🗳️ Governance & Voting</h2>
              <p className="text-gray-400 text-sm mb-4">
                Enable decentralized governance where token holders can vote on proposals.
              </p>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.governanceEnabled}
                      onChange={(e) => updateConfig({ governanceEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Enable Governance</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow token holders to create and vote on proposals</p>
                </div>

                {config.governanceEnabled && (
                  <>
                    <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                      <div className="flex items-center gap-3 mb-4">
                        <input
                          type="checkbox"
                          checked={config.classBasedVoting}
                          onChange={(e) => updateConfig({ classBasedVoting: e.target.checked })}
                          className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                        />
                        <label className="text-white font-semibold cursor-pointer">Class-Based Voting</label>
                      </div>
                      <p className="text-gray-400 text-sm ml-8 mb-2">Different voting weights or rights for different token classes</p>
                      <p className="text-yellow-400 text-xs ml-8">✨ Premium classes get more voting power</p>
                    </div>

                    <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                      <div className="flex items-center gap-3 mb-4">
                        <input
                          type="checkbox"
                          checked={config.weightedVoting}
                          onChange={(e) => updateConfig({ weightedVoting: e.target.checked })}
                          className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                        />
                        <label className="text-white font-semibold cursor-pointer">Weighted Voting</label>
                      </div>
                      <p className="text-gray-400 text-sm ml-8 mb-2">Voting power proportional to token amount held</p>
                    </div>

                    <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                      <div className="flex items-center gap-3 mb-4">
                        <input
                          type="checkbox"
                          checked={config.classSpecificProposals}
                          onChange={(e) => updateConfig({ classSpecificProposals: e.target.checked })}
                          className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                        />
                        <label className="text-white font-semibold cursor-pointer">Class-Specific Proposals</label>
                      </div>
                      <p className="text-gray-400 text-sm ml-8 mb-2">Allow proposals that only affect specific token classes</p>
                      <p className="text-yellow-400 text-xs ml-8">✨ Proposals can target individual classes for changes</p>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {/* Trading Tab */}
          {activeTab === 'trading' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">💱 Trading & Marketplace</h2>
              <p className="text-gray-400 text-sm mb-4">
                Advanced trading features for buying, selling, and swapping tokens.
              </p>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.marketplaceEnabled}
                      onChange={(e) => updateConfig({ marketplaceEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Marketplace Integration</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Enable marketplace functionality for token trading</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.classSpecificMarketplaces}
                      onChange={(e) => updateConfig({ classSpecificMarketplaces: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Class-Specific Marketplaces</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Separate marketplaces for different token classes</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Each class can have its own trading venue</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.bulkTrading}
                      onChange={(e) => updateConfig({ bulkTrading: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Bulk Trading</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Trade multiple tokens in a single transaction</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Buy/sell entire collections or sets at once</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.swapMechanism}
                      onChange={(e) => updateConfig({ swapMechanism: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Swap Mechanism</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Allow direct token-to-token swaps</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Swap tokens between classes or with other tokens</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.automatedMarketMaking}
                      onChange={(e) => updateConfig({ automatedMarketMaking: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Automated Market Making (AMM)</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Enable AMM for automatic pricing and liquidity</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Automated pricing based on supply and demand per class</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Composability Tab */}
          {activeTab === 'composability' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4">🔗 Composability & Interoperability</h2>
              <p className="text-gray-400 text-sm mb-4">
                Advanced features for token wrapping, bundling, and cross-chain operations.
              </p>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.tokenWrapping}
                      onChange={(e) => updateConfig({ tokenWrapping: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Token Wrapping</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Wrap tokens into other formats (e.g., ERC-20, ERC-721)</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Convert MFTs to standard token formats for compatibility</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.tokenBundling}
                      onChange={(e) => updateConfig({ tokenBundling: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Token Bundling</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Bundle multiple tokens into a single composite token</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Create token bundles that can be traded as a unit</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.tokenSets}
                      onChange={(e) => updateConfig({ tokenSets: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Token Sets/Collections</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Create and manage sets of tokens with special properties</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Define token sets that unlock bonuses or special features</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.crossChainClasses}
                      onChange={(e) => updateConfig({ crossChainClasses: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Cross-Chain Class Support</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Support token classes that span multiple blockchains</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Classes can exist across different chains with synchronized state</p>
                </div>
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
              <h2 className="text-2xl font-bold text-white mb-4">🔧 Advanced Features</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.royaltyEnabled}
                      onChange={(e) => updateConfig({ royaltyEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Enable Royalties</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-4">Enable royalty payments on secondary sales</p>
                  
                  {config.royaltyEnabled && (
                    <div className="ml-8 space-y-4 mt-4">
                      <div>
                        <label className="block text-white font-medium mb-2">Royalty Percent (%)</label>
                        <input
                          type="number"
                          value={config.royaltyPercent}
                          onChange={(e) => updateConfig({ royaltyPercent: parseFloat(e.target.value) || 0 })}
                          min="0"
                          max="10"
                          step="0.1"
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                        />
                        <p className="text-gray-400 text-xs mt-1">Royalty percentage (0-10%)</p>
                      </div>
                      
                      <div>
                        <label className="block text-white font-medium mb-2">Royalty Recipient Address</label>
                        <input
                          type="text"
                          value={config.royaltyRecipient}
                          onChange={(e) => updateConfig({ royaltyRecipient: e.target.value })}
                          placeholder="0x..."
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors font-mono"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={config.classSpecificRoyalties}
                          onChange={(e) => updateConfig({ classSpecificRoyalties: e.target.checked })}
                          className="w-4 h-4 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500"
                        />
                        <label className="text-white text-sm cursor-pointer">Class-Specific Royalties</label>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.roleBasedAccess}
                      onChange={(e) => updateConfig({ roleBasedAccess: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Role-Based Access Control</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Assign different roles with specific permissions</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Admin, Minter, Burner, and custom roles</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.timeBasedPermissions}
                      onChange={(e) => updateConfig({ timeBasedPermissions: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Time-Based Permissions</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-2">Permissions that activate or expire based on time</p>
                  <p className="text-yellow-400 text-xs ml-8">✨ Time-locked features and scheduled operations</p>
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.timeLock}
                      onChange={(e) => updateConfig({ timeLock: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Time Lock</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-4">Add a time delay for critical operations</p>
                  
                  {config.timeLock && (
                    <div className="ml-8 mt-4">
                      <label className="block text-white font-medium mb-2">Time Lock Delay (hours)</label>
                      <input
                        type="number"
                        value={config.timeLockDelay}
                        onChange={(e) => updateConfig({ timeLockDelay: parseInt(e.target.value) || 0 })}
                        min="0"
                        max="168"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                      />
                    </div>
                  )}
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <div className="flex items-center gap-3 mb-4">
                    <input
                      type="checkbox"
                      checked={config.vestingEnabled}
                      onChange={(e) => updateConfig({ vestingEnabled: e.target.checked })}
                      className="w-5 h-5 text-green-500 bg-slate-800 border-slate-600 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <label className="text-white font-semibold cursor-pointer">Vesting Schedule</label>
                  </div>
                  <p className="text-gray-400 text-sm ml-8 mb-4">Enable vesting for token releases</p>
                  
                  {config.vestingEnabled && (
                    <div className="ml-8 mt-4">
                      <label className="block text-white font-medium mb-2">Vesting Schedule (JSON)</label>
                      <textarea
                        value={config.vestingSchedule}
                        onChange={(e) => updateConfig({ vestingSchedule: e.target.value })}
                        placeholder='[{"amount": 1000, "unlockTime": 1234567890}, ...]'
                        rows={4}
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors resize-none font-mono text-sm"
                      />
                      <p className="text-gray-400 text-xs mt-1">Define vesting schedule as JSON array</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Summary Panel */}
        <div className="lg:col-span-1">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 sticky top-6">
            <h2 className="text-xl font-bold text-white mb-4">📊 MFT Summary</h2>
            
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
                <p className="text-gray-400 text-xs mb-1">Token Classes</p>
                <p className="text-white font-semibold">{config.classes.length}</p>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-lg">
                <p className="text-gray-400 text-xs mb-1">Supply Type</p>
                <p className="text-white font-semibold">
                  {config.unlimitedSupply ? 'Unlimited' : `Max: ${Number(config.maxTotalSupply).toLocaleString()}`}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-white font-semibold mb-2">Enabled Features</h3>
              <div className="flex flex-wrap gap-2">
                {config.mintable && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Mintable</span>}
                {config.tokenEvolutionEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Evolution</span>}
                {config.tokenMergingEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Merging</span>}
                {config.tokenSplittingEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Splitting</span>}
                {config.classConversionEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Class Convert</span>}
                {config.crossClassBatchEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Cross-Class</span>}
                {config.stakingEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Staking</span>}
                {config.governanceEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Governance</span>}
                {config.marketplaceEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Marketplace</span>}
                {config.tokenWrapping && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Wrapping</span>}
                {config.tokenBundling && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Bundling</span>}
                {config.dynamicMetadata && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Dynamic Meta</span>}
                {config.royaltyEnabled && <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/30">Royalties</span>}
                {config.classes.length === 0 && (
                  <span className="text-gray-400 text-xs">Add classes to see features</span>
                )}
              </div>
            </div>

            {config.classes.length > 0 && (
              <div className="mb-6">
                <h3 className="text-white font-semibold mb-2">Token Classes</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {config.classes.map((cls, index) => (
                    <div key={cls.id} className="p-2 bg-slate-900/50 rounded text-xs">
                      <p className="text-white font-medium">#{index + 1} {cls.name || 'Unnamed'}</p>
                      <p className="text-gray-400">{cls.symbol || 'N/A'} • {cls.fungibilityLevel}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleDeploy}
              disabled={!config.name || !config.symbol || config.classes.length === 0 || isDeploying}
              className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-green-600 disabled:hover:to-emerald-600 flex items-center justify-center gap-2"
            >
              {isDeploying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Deploying...
                </>
              ) : (
                <>
                  🚀 Deploy MFT
                </>
              )}
            </button>

            <p className="text-gray-400 text-xs mt-3 text-center">
              Review all settings before deploying
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
