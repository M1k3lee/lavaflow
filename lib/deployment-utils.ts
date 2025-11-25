/**
 * Deployment Utilities
 * Handles blockchain deployment with platform fee collection
 */

import { ethers } from 'ethers'

export interface ChainConfig {
  chainId: number
  name: string
  rpcUrl: string
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
}

// Map Lava chain IDs to actual chain configurations
export const CHAIN_CONFIGS: Record<string, ChainConfig> = {
  ETH1: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/ETH1/rpc',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  BASE1: {
    chainId: 8453,
    name: 'Base',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/BASE1/rpc',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  ARBITRUM1: {
    chainId: 42161,
    name: 'Arbitrum One',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/ARBITRUM1/rpc',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  OPTM: {
    chainId: 10,
    name: 'Optimism',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/OPTM/rpc',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  POLYGON1: {
    chainId: 137,
    name: 'Polygon',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/POLYGON1/rpc',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  },
  BSC1: {
    chainId: 56,
    name: 'BNB Smart Chain',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/BSC1/rpc',
    nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
  },
  AVAX: {
    chainId: 43114,
    name: 'Avalanche',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/AVAX/rpc',
    nativeCurrency: { name: 'AVAX', symbol: 'AVAX', decimals: 18 },
  },
  FANTOM: {
    chainId: 250,
    name: 'Fantom',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/FANTOM/rpc',
    nativeCurrency: { name: 'FTM', symbol: 'FTM', decimals: 18 },
  },
  // Testnets
  SEPOLIA: {
    chainId: 11155111,
    name: 'Sepolia',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/SEPOLIA/rpc',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  MUMBAI: {
    chainId: 80001,
    name: 'Polygon Mumbai',
    rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/MUMBAI/rpc',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  },
}

/**
 * Get chain configuration for a given chain ID
 */
export function getChainConfig(chainId: string): ChainConfig | null {
  return CHAIN_CONFIGS[chainId.toUpperCase()] || null
}

/**
 * Get provider for a chain using Lava RPC
 */
export function getProvider(chainId: string): ethers.JsonRpcProvider | null {
  const config = getChainConfig(chainId)
  if (!config) return null

  try {
    return new ethers.JsonRpcProvider(config.rpcUrl)
  } catch (error) {
    console.error('Error creating provider:', error)
    return null
  }
}

/**
 * Get signer from wallet
 */
export async function getSigner(provider?: ethers.JsonRpcProvider): Promise<ethers.JsonRpcSigner | null> {
  if (typeof window === 'undefined' || !window.ethereum) return null

  try {
    const browserProvider = new ethers.BrowserProvider(window.ethereum)
    return await browserProvider.getSigner()
  } catch (error) {
    console.error('Error getting signer:', error)
    return null
  }
}

/**
 * Calculate platform fee (2% of estimated gas cost)
 */
export function calculatePlatformFee(estimatedGasCost: bigint, feePercent: number = 2): bigint {
  return (estimatedGasCost * BigInt(Math.floor(feePercent * 100))) / BigInt(10000)
}

/**
 * Format gas cost for display
 */
export function formatGasCost(gasCost: bigint, nativeSymbol: string = 'ETH'): string {
  const costInEth = ethers.formatEther(gasCost)
  return `${parseFloat(costInEth).toFixed(6)} ${nativeSymbol}`
}

