export interface Template {
  id: string
  name: string
  description: string
  chains: string[]
  preview: string
}

export interface TemplateConfig {
  chain: string
  theme: string
  features: string[]
}

export function generateTemplate(template: Template, config: TemplateConfig): Record<string, string> {
  return {
    'package.json': generatePackageJson(config),
    'src/app/page.tsx': generateMainPage(template, config),
    'src/lib/lava-config.ts': generateLavaConfig(config.chain),
    'src/components/WalletConnect.tsx': generateWalletComponent(),
    '.env.example': generateEnvTemplate(config.chain),
    'README.md': generateReadme(template, config),
  }
}

function generatePackageJson(config: TemplateConfig): string {
  return JSON.stringify({
    name: `lava-${config.chain.toLowerCase()}-dapp`,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
    },
    dependencies: {
      next: '14.2.5',
      react: '^18.3.1',
      'react-dom': '^18.3.1',
      '@lavanet/lava-sdk': 'latest',
      'framer-motion': '^11.3.19',
      'lucide-react': '^0.378.0',
      tailwindcss: '^3.4.1',
    },
  }, null, 2)
}

function generateLavaConfig(chain: string): string {
  return `
import { LavaSDK } from '@lavanet/lava-sdk'

export const lavaConfig = {
  chainId: '${chain}',
  rpcUrl: 'https://g.w.lavanet.xyz:443/gateway/${chain}/rpc',
  network: '${chain}'
}

export const sdk = new LavaSDK({
  badge: {
    badgeServerAddress: "https://badges.lavanet.xyz",
    projectId: process.env.NEXT_PUBLIC_LAVA_PROJECT_ID
  },
  chainIds: ['${chain}']
})
  `.trim()
}

function generateMainPage(template: Template, config: TemplateConfig): string {
  return `
'use client'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-white mb-4">
          ${template.name} - ${config.chain}
        </h1>
        <p className="text-gray-400">
          ${template.description}
        </p>
      </div>
    </div>
  )
}
  `.trim()
}

function generateWalletComponent(): string {
  return `
'use client'

export function WalletConnect() {
  return (
    <div className="p-4 bg-slate-800 rounded-lg">
      <button className="px-4 py-2 bg-purple-600 text-white rounded-lg">
        Connect Wallet
      </button>
    </div>
  )
}
  `.trim()
}

function generateEnvTemplate(chain: string): string {
  return `
NEXT_PUBLIC_LAVA_PROJECT_ID=your_project_id
NEXT_PUBLIC_CHAIN_ID=${chain}
LAVA_BADGE_SERVER=https://badges.lavanet.xyz
  `.trim()
}

function generateReadme(template: Template, config: TemplateConfig): string {
  return `
# ${template.name}

${template.description}

## Setup

1. Install dependencies:
\`\`\`
npm install
\`\`\`

2. Configure environment variables:
\`\`\`
cp .env.example .env.local
\`\`\`

3. Run development server:
\`\`\`
npm run dev
\`\`\`

## Chain: ${config.chain}

This template is configured for ${config.chain} using Lava Network RPC.
  `.trim()
}

export const templates: Template[] = [
  // DeFi & Trading
  {
    id: 'nft-marketplace',
    name: 'NFT Marketplace',
    description: 'Complete NFT minting and trading platform',
    chains: ['ETH1', 'POLYGON1', 'BASE1'],
    preview: '/previews/nft-marketplace.png',
  },
  {
    id: 'token-dashboard',
    name: 'Token Dashboard',
    description: 'Portfolio tracker and token analytics',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/token-dashboard.png',
  },
  {
    id: 'defi-dashboard',
    name: 'DeFi Dashboard',
    description: 'Staking, swapping, and DeFi operations',
    chains: ['ETH1', 'NEAR', 'SOLANA'],
    preview: '/previews/defi-dashboard.png',
  },
  {
    id: 'dex-swap',
    name: 'DEX Swap Interface',
    description: 'Decentralized exchange with token swapping and liquidity pools',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'BSC1'],
    preview: '/previews/dex-swap.png',
  },
  {
    id: 'yield-farming',
    name: 'Yield Farming Platform',
    description: 'Liquidity pools, staking rewards, and yield optimization',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'BSC1'],
    preview: '/previews/yield-farming.png',
  },
  {
    id: 'lending-borrowing',
    name: 'Lending & Borrowing',
    description: 'DeFi lending platform with collateral and interest rates',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/lending-borrowing.png',
  },
  {
    id: 'staking-platform',
    name: 'Staking Platform',
    description: 'Token staking with rewards and validator selection',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'COSMOS3', 'COSMOS5'],
    preview: '/previews/staking-platform.png',
  },
  {
    id: 'token-vesting',
    name: 'Token Vesting Dashboard',
    description: 'Manage token vesting schedules and allocations',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/token-vesting.png',
  },
  
  // Governance & DAO
  {
    id: 'dao-governance',
    name: 'DAO Governance',
    description: 'Voting interface for DAO operations',
    chains: ['ETH1', 'POLYGON1'],
    preview: '/previews/dao-governance.png',
  },
  {
    id: 'multi-sig-wallet',
    name: 'Multi-Sig Wallet',
    description: 'Secure multi-signature wallet for teams and DAOs',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'BASE1'],
    preview: '/previews/multi-sig-wallet.png',
  },
  {
    id: 'proposal-system',
    name: 'Proposal System',
    description: 'Create and vote on proposals with delegation',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/proposal-system.png',
  },
  
  // NFT & Gaming
  {
    id: 'nft-staking',
    name: 'NFT Staking Platform',
    description: 'Stake NFTs to earn rewards and utility tokens',
    chains: ['ETH1', 'POLYGON1', 'BASE1'],
    preview: '/previews/nft-staking.png',
  },
  {
    id: 'gaming-rewards',
    name: 'Gaming & Rewards',
    description: 'Play-to-earn game with token rewards and leaderboards',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/gaming-rewards.png',
  },
  {
    id: 'nft-launchpad',
    name: 'NFT Launchpad',
    description: 'Mint and launch NFT collections with whitelist',
    chains: ['ETH1', 'POLYGON1', 'BASE1'],
    preview: '/previews/nft-launchpad.png',
  },
  
  // Cross-Chain & Infrastructure
  {
    id: 'wallet-connector',
    name: 'Wallet Connector',
    description: 'Multi-chain wallet integration template',
    chains: ['ETH1', 'NEAR', 'SOLANA', 'POLYGON1'],
    preview: '/previews/wallet-connector.png',
  },
  {
    id: 'cross-chain-bridge',
    name: 'Cross-Chain Bridge',
    description: 'Bridge assets between multiple blockchains',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'BSC1', 'ARBITRUM1'],
    preview: '/previews/cross-chain-bridge.png',
  },
  {
    id: 'token-launchpad',
    name: 'Token Launchpad',
    description: 'Launch tokens with IDO/ICO functionality and vesting',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'BSC1'],
    preview: '/previews/token-launchpad.png',
  },
  {
    id: 'analytics-dashboard',
    name: 'Blockchain Analytics',
    description: 'Real-time analytics and insights for multiple chains',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'BSC1'],
    preview: '/previews/analytics-dashboard.png',
  },
  
  // Social & Community
  {
    id: 'social-platform',
    name: 'Social Media dApp',
    description: 'Decentralized social platform with token rewards',
    chains: ['ETH1', 'POLYGON1', 'NEAR'],
    preview: '/previews/social-platform.png',
  },
  {
    id: 'crowdfunding',
    name: 'Crowdfunding Platform',
    description: 'Decentralized crowdfunding with milestone-based releases',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/crowdfunding.png',
  },
  {
    id: 'reputation-system',
    name: 'Reputation System',
    description: 'Build reputation scores and verify identities on-chain',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/reputation-system.png',
  },
  
  // Finance & Payments
  {
    id: 'payment-gateway',
    name: 'Payment Gateway',
    description: 'Accept crypto payments with invoicing and subscriptions',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'BSC1'],
    preview: '/previews/payment-gateway.png',
  },
  {
    id: 'savings-vault',
    name: 'Savings Vault',
    description: 'Automated savings with yield optimization',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/savings-vault.png',
  },
  {
    id: 'prediction-market',
    name: 'Prediction Market',
    description: 'Create and trade on prediction markets and futures',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/prediction-market.png',
  },
  
  // Enterprise & Tools
  {
    id: 'supply-chain',
    name: 'Supply Chain Tracker',
    description: 'Track products through blockchain-verified supply chains',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/supply-chain.png',
  },
  {
    id: 'certification-system',
    name: 'Certification System',
    description: 'Issue and verify certificates and credentials on-chain',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/certification-system.png',
  },
  {
    id: 'notary-service',
    name: 'Digital Notary',
    description: 'Timestamp and verify documents on the blockchain',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/notary-service.png',
  },
  {
    id: 'oracle-dashboard',
    name: 'Oracle Dashboard',
    description: 'Monitor and manage oracle data feeds',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/oracle-dashboard.png',
  },
  
  // Advanced DeFi
  {
    id: 'options-trading',
    name: 'Options Trading',
    description: 'Trade crypto options with automated market making',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/options-trading.png',
  },
  {
    id: 'derivatives-market',
    name: 'Derivatives Market',
    description: 'Trade perpetuals, futures, and synthetic assets',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/derivatives-market.png',
  },
  {
    id: 'insurance-protocol',
    name: 'Insurance Protocol',
    description: 'Decentralized insurance with coverage pools',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/insurance-protocol.png',
  },
  
  // Utility & Specialized
  {
    id: 'airdrop-tool',
    name: 'Airdrop Tool',
    description: 'Distribute tokens to wallets based on criteria',
    chains: ['ETH1', 'POLYGON1', 'AVAX', 'BSC1'],
    preview: '/previews/airdrop-tool.png',
  },
  {
    id: 'whitelist-manager',
    name: 'Whitelist Manager',
    description: 'Manage whitelists for token sales and NFT mints',
    chains: ['ETH1', 'POLYGON1', 'BASE1'],
    preview: '/previews/whitelist-manager.png',
  },
  {
    id: 'nft-rental',
    name: 'NFT Rental Marketplace',
    description: 'Rent and lend NFTs with escrow and time-based access',
    chains: ['ETH1', 'POLYGON1', 'BASE1'],
    preview: '/previews/nft-rental.png',
  },
  {
    id: 'fractional-nft',
    name: 'Fractional NFT Platform',
    description: 'Fractionalize high-value NFTs into shares',
    chains: ['ETH1', 'POLYGON1', 'BASE1'],
    preview: '/previews/fractional-nft.png',
  },
  
  // Specialized Financial
  {
    id: 'real-estate-tokenization',
    name: 'Real Estate Tokenization',
    description: 'Tokenize real estate assets with ownership shares',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/real-estate-tokenization.png',
  },
  {
    id: 'royalty-tracking',
    name: 'Royalty Tracking',
    description: 'Track and distribute royalties for creators',
    chains: ['ETH1', 'POLYGON1', 'BASE1'],
    preview: '/previews/royalty-tracking.png',
  },
  {
    id: 'recurring-payments',
    name: 'Recurring Payments',
    description: 'Set up subscriptions and recurring crypto payments',
    chains: ['ETH1', 'POLYGON1', 'AVAX'],
    preview: '/previews/recurring-payments.png',
  },
]

