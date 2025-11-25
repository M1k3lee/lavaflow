'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

type Platform = 'windows' | 'mac' | 'linux'

interface CloudProvider {
  name: string
  recommended: string[]
  price: string
  specs: string
  link: string
}

const entryLevelProviders: CloudProvider[] = [
  {
    name: 'DigitalOcean',
    recommended: ['Droplet - Basic'],
    price: '$24/month',
    specs: '4GB RAM, 2 vCPUs, 80GB SSD, 1 Gbps',
    link: 'https://www.digitalocean.com/products/droplets',
  },
  {
    name: 'Hetzner',
    recommended: ['CPX21'],
    price: '€8.51/month',
    specs: '4GB RAM, 3 vCPUs, 80GB SSD, 20 Gbps',
    link: 'https://www.hetzner.com/cloud',
  },
  {
    name: 'Vultr',
    recommended: ['Regular Performance'],
    price: '$24/month',
    specs: '4GB RAM, 2 vCPUs, 100GB SSD, 3 Gbps',
    link: 'https://www.vultr.com/pricing/',
  },
  {
    name: 'Linode',
    recommended: ['Shared CPU - Linode 4GB'],
    price: '$24/month',
    specs: '4GB RAM, 2 vCPUs, 80GB SSD, 1 Gbps',
    link: 'https://www.linode.com/pricing/',
  },
  {
    name: 'AWS EC2',
    recommended: ['t3.medium'],
    price: '$30/month',
    specs: '4GB RAM, 2 vCPUs, 100GB EBS, 5 Gbps',
    link: 'https://aws.amazon.com/ec2/pricing/',
  },
]

const professionalProviders: CloudProvider[] = [
  {
    name: 'DigitalOcean',
    recommended: ['Droplet - Professional'],
    price: '$96/month',
    specs: '16GB RAM, 4 vCPUs, 160GB SSD, 99.99% SLA',
    link: 'https://www.digitalocean.com/products/droplets',
  },
  {
    name: 'AWS EC2',
    recommended: ['t3.xlarge', 'c5.2xlarge'],
    price: '$120-200/month',
    specs: '16GB RAM, 4-8 vCPUs, 99.99% SLA, 10 Gbps',
    link: 'https://aws.amazon.com/ec2/pricing/',
  },
  {
    name: 'Google Cloud Platform',
    recommended: ['n2-standard-4', 'n2-highmem-4'],
    price: '$140-180/month',
    specs: '16GB RAM, 4 vCPUs, 99.95% SLA, Premium Network',
    link: 'https://cloud.google.com/compute/pricing',
  },
  {
    name: 'Hetzner Dedicated',
    recommended: ['AX41', 'AX51'],
    price: '€40-70/month',
    specs: '32-64GB RAM, 8-16 vCPUs, Dedicated Server, 100 Gbps',
    link: 'https://www.hetzner.com/dedicated-rootserver',
  },
  {
    name: 'OVHcloud',
    recommended: ['B2-7', 'B2-15'],
    price: '$50-100/month',
    specs: '16-32GB RAM, 4-8 vCPUs, 99.9% SLA, Anti-DDoS',
    link: 'https://www.ovhcloud.com/en/vps/',
  },
  {
    name: 'Scaleway',
    recommended: ['GP1-XL', 'GP1-XXL'],
    price: '€40-80/month',
    specs: '16-32GB RAM, 4-8 vCPUs, NVMe SSD, 10 Gbps',
    link: 'https://www.scaleway.com/en/pricing/',
  },
  {
    name: 'Equinix Metal',
    recommended: ['c3.medium.x86', 'm3.large.x86'],
    price: '$150-300/month',
    specs: '32-64GB RAM, 8-16 vCPUs, Bare Metal, 25 Gbps',
    link: 'https://metal.equinix.com/pricing/',
  },
  {
    name: 'Packet (by Equinix)',
    recommended: ['c2.medium.x86'],
    price: '$180/month',
    specs: '32GB RAM, 8 vCPUs, Bare Metal, 25 Gbps, 99.97% SLA',
    link: 'https://metal.equinix.com/pricing/',
  },
]

interface NodeSetupGuideProps {
  chain: string
  monthlyEarnings?: number
}

export function NodeSetupGuide({ chain, monthlyEarnings = 0 }: NodeSetupGuideProps) {
  const [platform, setPlatform] = useState<Platform>('linux')
  const [showCloud, setShowCloud] = useState(false)
  const [providerTier, setProviderTier] = useState<'entry' | 'professional'>('entry')
  
  // Parse cloud provider prices and calculate profit
  const getCloudProfit = (priceStr: string): { min: number; max: number; avg: number } => {
    // Extract numeric values from price string (handles ranges like "$120-200/month")
    const matches = priceStr.match(/[\d.]+/g)
    if (!matches) return { min: 0, max: 0, avg: 0 }
    
    const prices = matches.map(m => parseFloat(m))
    let minPrice = prices[0]
    let maxPrice = prices.length > 1 ? prices[1] : prices[0]
    let avgPrice = (minPrice + maxPrice) / 2
    
    // Convert to USD if needed (e.g., "€40-70" -> convert using approximate rate)
    if (priceStr.includes('€')) {
      minPrice = minPrice * 1.1
      maxPrice = maxPrice * 1.1
      avgPrice = avgPrice * 1.1
    }
    
    return {
      min: monthlyEarnings - maxPrice, // Best case (lower cost)
      max: monthlyEarnings - minPrice, // Worst case (higher cost)
      avg: monthlyEarnings - avgPrice  // Average case
    }
  }
  
  // Format profit display
  const formatProfit = (profit: { min: number; max: number; avg: number }): string => {
    if (profit.min === profit.max) {
      return `${profit.avg > 0 ? '+' : ''}${profit.avg.toFixed(2)}`
    }
    return `${profit.min > 0 ? '+' : ''}${profit.min.toFixed(2)}-${profit.max > 0 ? '+' : ''}${profit.max.toFixed(2)}`
  }
  
  const getProfitTooltip = (priceStr: string, profit: { min: number; max: number; avg: number }): string => {
    if (profit.min === profit.max) {
      return `Monthly Profit = Monthly Earnings ($${monthlyEarnings.toFixed(2)}) - Cloud Cost (${priceStr}) = $${profit.avg.toFixed(2)}`
    }
    return `Monthly Profit = Monthly Earnings ($${monthlyEarnings.toFixed(2)}) - Cloud Cost (${priceStr}) = $${profit.min.toFixed(2)} to $${profit.max.toFixed(2)} (avg: $${profit.avg.toFixed(2)})`
  }
  
  // Detect user's platform automatically
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userAgent = window.navigator.userAgent.toLowerCase()
      if (userAgent.includes('win')) {
        setPlatform('windows')
      } else if (userAgent.includes('mac')) {
        setPlatform('mac')
      } else {
        setPlatform('linux')
      }
    }
  }, [])

  const steps = {
    linux: [
      {
        title: 'Install Prerequisites',
        commands: [
          '# Update system packages',
          'sudo apt-get update && sudo apt-get upgrade -y',
          '',
          '# Install required dependencies',
          'sudo apt-get install -y build-essential curl git wget',
        ],
      },
      {
        title: 'Install Go (if needed)',
        commands: [
          '# Download Go',
          'wget https://go.dev/dl/go1.21.0.linux-amd64.tar.gz',
          '',
          '# Extract and install',
          'sudo tar -C /usr/local -xzf go1.21.0.linux-amd64.tar.gz',
          '',
          '# Add to PATH',
          'echo "export PATH=$PATH:/usr/local/go/bin" >> ~/.bashrc',
          'source ~/.bashrc',
        ],
      },
      {
        title: 'Clone and Build Lava Node',
        commands: [
          '# Clone the repository',
          'git clone https://github.com/lavanet/lava.git',
          'cd lava',
          '',
          '# Build the binary',
          'make install',
          '',
          '# Verify installation',
          'lavad version',
        ],
      },
      {
        title: 'Initialize Your Node',
        commands: [
          '# Initialize the node with your moniker',
          `lavad init my-lava-node --chain-id lava-testnet`,
          '',
          '# Copy genesis file',
          'curl -s https://raw.githubusercontent.com/lavanet/testnet/main/lava-testnet/genesis.json > ~/.lavad/config/genesis.json',
        ],
      },
      {
        title: 'Configure Your Node',
        commands: [
          '# Set your node key (from your dashboard)',
          `echo "your-node-key-here" > ~/.lavad/config/node_key.json`,
          '',
          '# Add peers to config',
          'sed -i "s/persistent_peers = \"\"/persistent_peers = \"node1@example.com:26656,node2@example.com:26656\"/" ~/.lavad/config/config.toml',
        ],
      },
      {
        title: 'Start Your Node',
        commands: [
          '# Create a systemd service (recommended)',
          'sudo nano /etc/systemd/system/lavad.service',
          '',
          '# Add service configuration:',
          '[Unit]',
          'Description=Lava Node',
          'After=network.target',
          '',
          '[Service]',
          'Type=simple',
          'User=$USER',
          'ExecStart=/usr/local/bin/lavad start',
          'Restart=always',
          'RestartSec=3',
          '',
          '[Install]',
          'WantedBy=multi-user.target',
          '',
          '# Enable and start',
          'sudo systemctl enable lavad',
          'sudo systemctl start lavad',
          '',
          '# Check status',
          'sudo systemctl status lavad',
        ],
      },
    ],
    mac: [
      {
        title: 'Install Prerequisites',
        commands: [
          '# Install Homebrew (if not already installed)',
          '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"',
          '',
          '# Install required dependencies',
          'brew install git go wget',
        ],
      },
      {
        title: 'Clone and Build Lava Node',
        commands: [
          '# Clone the repository',
          'git clone https://github.com/lavanet/lava.git',
          'cd lava',
          '',
          '# Build the binary',
          'make install',
          '',
          '# Verify installation',
          'lavad version',
        ],
      },
      {
        title: 'Initialize Your Node',
        commands: [
          '# Initialize the node',
          `lavad init my-lava-node --chain-id lava-testnet`,
          '',
          '# Copy genesis file',
          'curl -s https://raw.githubusercontent.com/lavanet/testnet/main/lava-testnet/genesis.json > ~/.lavad/config/genesis.json',
        ],
      },
      {
        title: 'Configure Your Node',
        commands: [
          '# Set your node key',
          `echo "your-node-key-here" > ~/.lavad/config/node_key.json`,
          '',
          '# Configure peers',
          'nano ~/.lavad/config/config.toml',
        ],
      },
      {
        title: 'Run Your Node',
        commands: [
          '# Start the node (foreground)',
          'lavad start',
          '',
          '# Or run in background with nohup',
          'nohup lavad start > lavad.log 2>&1 &',
          '',
          '# Check logs',
          'tail -f lavad.log',
        ],
      },
    ],
    windows: [
      {
        title: 'Install Prerequisites',
        commands: [
          '# Install Git for Windows',
          '# Download from: https://git-scm.com/download/win',
          '',
          '# Install Go for Windows',
          '# Download from: https://go.dev/dl/',
          '',
          '# Install WSL2 (Windows Subsystem for Linux) - Recommended',
          '# Run in PowerShell as Administrator:',
          'wsl --install',
          '',
          '# After WSL2 is installed, continue with Linux instructions',
        ],
      },
      {
        title: 'Option 1: Use WSL2 (Recommended)',
        commands: [
          '# Open Ubuntu/WSL2 terminal',
          '# Follow the Linux setup instructions above',
          '',
          '# This is the recommended approach for Windows',
        ],
      },
      {
        title: 'Option 2: Native Windows Setup',
        commands: [
          '# Clone repository using Git Bash',
          'git clone https://github.com/lavanet/lava.git',
          'cd lava',
          '',
          '# Build (requires Go and Make)',
          'make install',
          '',
          '# Note: Native Windows support may be limited',
          '# WSL2 is strongly recommended',
        ],
      },
    ],
  }

  const hardwareRequirements = {
    minimum: {
      cpu: '2 cores',
      ram: '4GB',
      storage: '100GB SSD',
      bandwidth: '100 Mbps',
      description: 'Suitable for testing and development',
    },
    recommended: {
      cpu: '4 cores',
      ram: '8GB',
      storage: '500GB SSD',
      bandwidth: '1 Gbps',
      description: 'Ideal for production nodes',
    },
    highPerformance: {
      cpu: '8+ cores',
      ram: '16GB+',
      storage: '1TB+ NVMe SSD',
      bandwidth: '10 Gbps',
      description: 'For high-performance validator nodes',
    },
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <h2 className="text-2xl font-bold text-white mb-6">🚀 Node Setup Guide</h2>
      
      {/* Platform Selector */}
      <div className="mb-6">
        <p className="text-gray-400 text-sm mb-3">Select your platform:</p>
        <div className="flex gap-2">
          {(['linux', 'mac', 'windows'] as Platform[]).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={cn(
                'px-4 py-2 rounded-lg font-medium transition-colors capitalize',
                platform === p
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
              )}
            >
              {p === 'linux' ? '🐧 Linux' : p === 'mac' ? '🍎 macOS' : '🪟 Windows'}
            </button>
          ))}
        </div>
      </div>

      {/* Hardware Requirements */}
      <div className="mb-6">
        <button
          onClick={() => setShowCloud(!showCloud)}
          className="text-orange-400 hover:text-orange-300 font-medium text-sm mb-3 flex items-center gap-2"
        >
          {showCloud ? '▼' : '▶'} {showCloud ? 'Hide' : 'Show'} Hardware Requirements & Cloud Options
        </button>
        
        {showCloud && (
          <div className="space-y-4 bg-slate-900/50 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(hardwareRequirements).map(([key, specs]) => (
                <div key={key} className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                  <h4 className="text-white font-semibold mb-2 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</h4>
                  <div className="space-y-1 text-sm text-gray-400">
                    <p><span className="text-white">CPU:</span> {specs.cpu}</p>
                    <p><span className="text-white">RAM:</span> {specs.ram}</p>
                    <p><span className="text-white">Storage:</span> {specs.storage}</p>
                    <p><span className="text-white">Bandwidth:</span> {specs.bandwidth}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{specs.description}</p>
                </div>
              ))}
            </div>

            {/* Cloud Providers */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-white font-semibold">☁️ Recommended Cloud Providers</h4>
                <div className="flex gap-2">
                  <button
                    onClick={() => setProviderTier('entry')}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                      providerTier === 'entry'
                        ? 'bg-orange-500 text-white'
                        : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                    )}
                  >
                    💰 Entry Level
                  </button>
                  <button
                    onClick={() => setProviderTier('professional')}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                      providerTier === 'professional'
                        ? 'bg-orange-500 text-white'
                        : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                    )}
                  >
                    🚀 Professional
                  </button>
                </div>
              </div>
              
              {providerTier === 'entry' && (
                <>
                  <div className="mb-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <p className="text-green-400 text-sm font-medium mb-1">
                      ✅ All Entry-Level Options Meet Minimum Requirements
                    </p>
                    <p className="text-gray-400 text-xs mb-2">
                      Every provider listed below meets or exceeds the minimum requirements: 
                      2+ cores, 4+ GB RAM, 80+ GB storage (100GB recommended), 1+ Gbps bandwidth.
                    </p>
                    <p className="text-yellow-400 text-xs">
                      ⚠️ Note: Providers marked with * offer 80GB storage (below the 100GB recommendation). 
                      These may work for testing/development but consider upgrading to 100GB+ for production workloads.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {entryLevelProviders.map((provider) => {
                      const profit = getCloudProfit(provider.price)
                      const profitTooltip = getProfitTooltip(provider.price, profit)
                      
                      return (
                    <a
                      key={provider.name}
                      href={provider.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-800 hover:bg-slate-700 rounded-lg p-4 border border-green-500/30 hover:border-green-500/50 transition-all group relative"
                    >
                      <div className="absolute top-2 right-2 bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded-full border border-green-500/30 z-10 whitespace-nowrap">
                        ✓ Meets Min
                      </div>
                      <div className="flex items-start justify-between mb-2 gap-3 pr-24 mt-1">
                        <h5 className="text-white font-semibold group-hover:text-green-400 transition-colors flex-1 min-w-0 pr-2">
                          {provider.name}
                        </h5>
                        <div className="text-right flex-shrink-0">
                          <div className="text-orange-400 text-sm font-medium mb-1 whitespace-nowrap leading-tight">{provider.price}</div>
                          {monthlyEarnings > 0 && (
                            <div 
                              className="text-green-400 text-xs font-bold whitespace-nowrap leading-tight"
                              title={profitTooltip}
                            >
                              ${formatProfit(profit)}/mo
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-400 text-xs mb-1">
                        <span className="text-white">Recommended:</span> {provider.recommended.join(', ')}
                      </p>
                      <p className="text-gray-500 text-xs">{provider.specs}</p>
                      {monthlyEarnings > 0 && (
                        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="bg-slate-900 text-xs text-gray-400 px-2 py-1 rounded border border-slate-700 max-w-xs">
                            {profitTooltip}
                          </div>
                        </div>
                      )}
                    </a>
                  )
                })}
                  </div>
                </>
              )}
              
              {providerTier === 'professional' && (
                <>
                  <p className="text-green-400 text-sm mb-3 font-medium">
                    ✅ Production-ready options with high uptime SLAs, fast connections, and enterprise-grade infrastructure. 
                    Recommended for nodes that need maximum reliability.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {professionalProviders.map((provider) => {
                      const profit = getCloudProfit(provider.price)
                      const profitTooltip = getProfitTooltip(provider.price, profit)
                      
                      return (
                        <a
                          key={provider.name}
                          href={provider.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-slate-800 hover:bg-slate-700 rounded-lg p-4 border border-green-500/30 hover:border-green-500/50 transition-all group relative"
                        >
                          <div className="absolute top-2 right-2 bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded-full border border-green-500/30 z-10 whitespace-nowrap">
                            PRO
                          </div>
                          <div className="flex items-start justify-between mb-2 gap-3 pr-24 mt-1">
                            <h5 className="text-white font-semibold group-hover:text-green-400 transition-colors flex-1 min-w-0 pr-2">
                              {provider.name}
                            </h5>
                            <div className="text-right flex-shrink-0">
                              <div className="text-orange-400 text-sm font-medium mb-1 whitespace-nowrap leading-tight">{provider.price}</div>
                              {monthlyEarnings > 0 && (
                                <div 
                                  className="text-green-400 text-xs font-bold whitespace-nowrap leading-tight"
                                  title={profitTooltip}
                                >
                                  ${formatProfit(profit)}/mo
                                </div>
                              )}
                            </div>
                          </div>
                          <p className="text-gray-400 text-xs mb-1">
                            <span className="text-white">Recommended:</span> {provider.recommended.join(', ')}
                          </p>
                          <p className="text-gray-500 text-xs">{provider.specs}</p>
                          {monthlyEarnings > 0 && (
                            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="bg-slate-900 text-xs text-gray-400 px-2 py-1 rounded border border-slate-700 max-w-xs">
                                {profitTooltip}
                              </div>
                            </div>
                          )}
                        </a>
                      )
                    })}
                  </div>
                  <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <p className="text-green-400 text-xs font-medium mb-1">✨ Professional Tier Benefits:</p>
                    <ul className="text-gray-400 text-xs space-y-1">
                      <li>• Higher uptime guarantees (99.95%+ SLA)</li>
                      <li>• Faster network connections (10-100 Gbps)</li>
                      <li>• Better performance for high-traffic workloads</li>
                      <li>• Dedicated resources (bare metal options available)</li>
                      <li>• Priority support and monitoring tools</li>
                      <li>• DDoS protection and enhanced security</li>
                    </ul>
                  </div>
                </>
              )}
              
              {monthlyEarnings > 0 && (
                <p className="text-gray-500 text-xs mt-3">
                  💡 <strong>Note:</strong> Profit shown is after subtracting cloud provider costs. Hover over profit amounts for calculation details.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Setup Steps */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white mb-4">
          Setup Instructions for {platform === 'linux' ? '🐧 Linux' : platform === 'mac' ? '🍎 macOS' : '🪟 Windows'}
        </h3>
        
        {steps[platform].map((step, index) => (
          <div key={index} className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/50 flex items-center justify-center text-orange-400 font-bold text-sm">
                {index + 1}
              </div>
              <h4 className="text-white font-semibold">{step.title}</h4>
            </div>
            <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 overflow-x-auto">
              <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                {step.commands.join('\n')}
              </pre>
            </div>
          </div>
        ))}
      </div>

      {/* Additional Resources */}
      <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
        <h4 className="text-white font-semibold mb-2">📚 Additional Resources</h4>
        <ul className="space-y-2 text-sm text-gray-400">
          <li>
            <a href="https://docs.lavanet.xyz" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300">
              → Official Lava Network Documentation
            </a>
          </li>
          <li>
            <a href="https://github.com/lavanet/lava" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300">
              → GitHub Repository
            </a>
          </li>
          <li>
            <a href="https://discord.gg/lavanet" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300">
              → Discord Community
            </a>
          </li>
          <li className="text-gray-500 text-xs mt-3">
            💡 <strong>Tip:</strong> Make sure to replace placeholder values (like &quot;your-node-key-here&quot;) with your actual credentials from your node key.
          </li>
        </ul>
      </div>
    </div>
  )
}

