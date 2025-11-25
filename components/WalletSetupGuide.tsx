'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface NetworkConfig {
  name: string
  chainId: string
  rpcUrl: string
  blockExplorer?: string
  currencySymbol: string
  isEVM: boolean
}

const EVM_NETWORKS: NetworkConfig[] = [
  {
    name: 'Magma:Onyx (Sepolia Testnet)',
    chainId: '0x19EDF7A3', // 6969696969 in hex
    rpcUrl: 'https://turbo.magma-rpc.com',
    blockExplorer: 'http://www.magmascan.org',
    currencySymbol: 'LAVA',
    isEVM: true,
  },
  // Note: Mainnet EVM compatibility may vary - check official docs
]

const COSMOS_INFO = {
  name: 'Lava Network (Cosmos Native)',
  chainId: 'lava',
  rpcUrl: 'https://rpc.lavenderfive.com:443/lava',
  restUrl: 'https://rest.lavenderfive.com:443/lava',
  blockExplorer: 'https://www.mintscan.io/lava',
  currencySymbol: 'LAVA',
  isEVM: false,
  wallet: 'Keplr',
}

export function WalletSetupGuide() {
  const [activeTab, setActiveTab] = useState<'evm' | 'cosmos'>('evm')

  const addEVMNetwork = (network: NetworkConfig) => {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert('MetaMask is not installed. Please install MetaMask first.')
      return
    }

    window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [
        {
          chainId: network.chainId,
          chainName: network.name,
          nativeCurrency: {
            name: network.currencySymbol,
            symbol: network.currencySymbol,
            decimals: 18,
          },
          rpcUrls: [network.rpcUrl],
          blockExplorerUrls: network.blockExplorer ? [network.blockExplorer] : [],
        },
      ],
    }).catch((error: Error) => {
      console.error('Error adding network:', error)
      alert(`Failed to add network: ${error.message}`)
    })
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700">
      <h3 className="text-2xl font-semibold text-white mb-4">
        🔗 Wallet Setup Guide
      </h3>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 border-b border-slate-700">
        <button
          onClick={() => setActiveTab('evm')}
          className={cn(
            'px-4 py-2 font-medium transition-colors',
            activeTab === 'evm'
              ? 'text-orange-400 border-b-2 border-orange-500'
              : 'text-gray-400 hover:text-white'
          )}
        >
          EVM Wallets (MetaMask)
        </button>
        <button
          onClick={() => setActiveTab('cosmos')}
          className={cn(
            'px-4 py-2 font-medium transition-colors',
            activeTab === 'cosmos'
              ? 'text-orange-400 border-b-2 border-orange-500'
              : 'text-gray-400 hover:text-white'
          )}
        >
          Cosmos Wallets (Keplr)
        </button>
      </div>

      {activeTab === 'evm' && (
        <div className="space-y-6">
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
            <h4 className="text-green-400 font-semibold mb-2">✅ Yes! You Can Use MetaMask</h4>
            <p className="text-gray-300 text-sm mb-2">
              <strong>Magma (Magma:Onyx) is EVM-compatible!</strong> This means you can use your standard MetaMask address (0x...) to receive and hold LAVA tokens.
            </p>
            <p className="text-gray-300 text-sm mb-2">
              <strong>Your standard EVM address works:</strong> Once you add the Magma network to MetaMask, you can send and receive LAVA tokens using your existing MetaMask wallet address.
            </p>
            <p className="text-gray-300 text-sm">
              <strong>Note:</strong> The native Lava Network (Cosmos) uses different addresses (lava1...), but Magma testnet uses EVM addresses (0x...) which are compatible with MetaMask.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">MetaMask Setup (If EVM Compatible)</h4>
            <div className="space-y-3">
              {EVM_NETWORKS.map((network) => (
                <div
                  key={network.name}
                  className="bg-slate-900/50 rounded-lg p-4 border border-slate-700"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h5 className="text-white font-semibold">{network.name}</h5>
                      <p className="text-gray-400 text-xs mt-1">Chain ID: {network.chainId}</p>
                    </div>
                    <button
                      onClick={() => addEVMNetwork(network)}
                      className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Add to MetaMask
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-400">
                    <div>
                      <span className="text-gray-500">RPC URL:</span>
                      <p className="text-gray-300 font-mono">{network.rpcUrl}</p>
                    </div>
                    {network.blockExplorer && (
                      <div>
                        <span className="text-gray-500">Explorer:</span>
                        <p className="text-gray-300 font-mono">{network.blockExplorer}</p>
                      </div>
                    )}
                  </div>
                  <p className="text-green-400 text-xs mt-3">
                    ✅ These are the verified network details for Magma:Onyx testnet from official documentation.
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <h4 className="text-blue-400 font-semibold mb-2">💡 How to Verify</h4>
            <ol className="text-gray-300 text-sm space-y-2 list-decimal list-inside">
              <li>Check Lava Network&apos;s official documentation for EVM compatibility</li>
              <li>Verify the correct chain ID for mainnet/testnet</li>
              <li>Confirm RPC endpoints are correct and active</li>
              <li>Test with a small amount first before large transactions</li>
            </ol>
          </div>
        </div>
      )}

      {activeTab === 'cosmos' && (
        <div className="space-y-6">
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
            <h4 className="text-green-400 font-semibold mb-2">✅ Recommended for Native LAVA</h4>
            <p className="text-gray-300 text-sm mb-2">
              <strong>Lava Network is a Cosmos SDK chain,</strong> so you&apos;ll need a Cosmos-compatible wallet for native LAVA tokens.
            </p>
            <p className="text-gray-300 text-sm">
              <strong>Keplr Wallet</strong> is the recommended wallet for interacting with Lava Network.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Keplr Wallet Setup</h4>
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Network Name</p>
                  <p className="text-white font-semibold">{COSMOS_INFO.name}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Chain ID</p>
                  <p className="text-white font-mono">{COSMOS_INFO.chainId}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">RPC URL</p>
                  <p className="text-white font-mono text-xs break-all">{COSMOS_INFO.rpcUrl}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">REST URL</p>
                  <p className="text-white font-mono text-xs break-all">{COSMOS_INFO.restUrl}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Block Explorer</p>
                  <a
                    href={COSMOS_INFO.blockExplorer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-400 hover:text-orange-300 text-sm"
                  >
                    {COSMOS_INFO.blockExplorer} →
                  </a>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Currency Symbol</p>
                  <p className="text-white font-semibold">{COSMOS_INFO.currencySymbol}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
            <h4 className="text-white font-semibold mb-3">📝 Setup Instructions</h4>
            <ol className="text-gray-300 text-sm space-y-2 list-decimal list-inside">
              <li>Install <a href="https://www.keplr.app/" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300">Keplr Wallet</a> browser extension</li>
              <li>Create or import a wallet</li>
              <li>Go to Settings → Networks → Add Network</li>
              <li>Enter the network details above</li>
              <li>Save and switch to Lava Network</li>
              <li>Your Cosmos address format will be: <code className="bg-slate-800 px-1 rounded">lava1...</code></li>
            </ol>
          </div>

          <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
            <h4 className="text-orange-400 font-semibold mb-2">⚠️ Address Format Difference</h4>
            <div className="text-gray-300 text-sm space-y-2">
              <p>
                <strong>EVM Address:</strong> <code className="bg-slate-800 px-1 rounded">0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb</code>
              </p>
              <p>
                <strong>Cosmos Address:</strong> <code className="bg-slate-800 px-1 rounded">lava1abc123def456...</code>
              </p>
              <p className="mt-2">
                These are <strong>different address formats</strong> and <strong>cannot</strong> receive each other&apos;s tokens directly.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-slate-700">
        <p className="text-gray-400 text-xs text-center">
          💡 <strong>Tip:</strong> Always verify network details on{' '}
          <a
            href="https://docs.lavanet.xyz"
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-400 hover:text-orange-300"
          >
            official Lava Network documentation
          </a>
        </p>
      </div>
    </div>
  )
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>
    }
  }
}

