'use client'

import { WalletSetupGuide } from '@/components/WalletSetupGuide'

export default function WalletPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">
            🔗 Wallet Setup Guide
          </h1>
          <p className="text-gray-400 text-lg">
            Connect your wallet to Lava Network and Magma testnet
          </p>
        </div>
        <WalletSetupGuide />
      </div>
    </div>
  )
}



