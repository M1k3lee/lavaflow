'use client'

import { useState } from 'react'
import { TemplateCard } from '@/components/TemplateCard'
import { CodePreview } from '@/components/CodePreview'
import { DownloadButton } from '@/components/DownloadButton'
import { GeneratorConfigPanel } from '@/components/GeneratorConfigPanel'
import { templates, generateTemplate, Template, TemplateConfig } from '@/lib/template-generator'
import { motion } from 'framer-motion'

export function DAppDeployer() {
  const [selected, setSelected] = useState<Template | null>(null)
  const [config, setConfig] = useState<TemplateConfig>({
    chain: 'ETH1',
    theme: 'dark',
    features: ['wallet-connect', 'lava-rpc'],
  })

  const generatedCode = selected
    ? generateTemplate(selected, config)
    : null

  // Group templates by category
  const templateCategories: Array<{ name: string; templates: Template[] }> = [
    {
      name: 'DeFi & Trading',
      templates: templates.filter((t: Template) => 
        ['nft-marketplace', 'token-dashboard', 'defi-dashboard', 'dex-swap', 'yield-farming', 
         'lending-borrowing', 'staking-platform', 'token-vesting'].includes(t.id)
      ),
    },
    {
      name: 'Governance & DAO',
      templates: templates.filter((t: Template) => 
        ['dao-governance', 'multi-sig-wallet', 'proposal-system'].includes(t.id)
      ),
    },
    {
      name: 'NFT & Gaming',
      templates: templates.filter((t: Template) => 
        ['nft-staking', 'gaming-rewards', 'nft-launchpad'].includes(t.id)
      ),
    },
    {
      name: 'Cross-Chain & Infrastructure',
      templates: templates.filter((t: Template) => 
        ['wallet-connector', 'cross-chain-bridge', 'token-launchpad', 'analytics-dashboard'].includes(t.id)
      ),
    },
    {
      name: 'Social & Community',
      templates: templates.filter((t: Template) => 
        ['social-platform', 'crowdfunding', 'reputation-system'].includes(t.id)
      ),
    },
    {
      name: 'Finance & Payments',
      templates: templates.filter((t: Template) => 
        ['payment-gateway', 'savings-vault', 'prediction-market'].includes(t.id)
      ),
    },
    {
      name: 'Enterprise & Tools',
      templates: templates.filter((t: Template) => 
        ['supply-chain', 'certification-system', 'notary-service', 'oracle-dashboard'].includes(t.id)
      ),
    },
    {
      name: 'Advanced DeFi',
      templates: templates.filter((t: Template) => 
        ['options-trading', 'derivatives-market', 'insurance-protocol'].includes(t.id)
      ),
    },
    {
      name: 'Utility & Specialized',
      templates: templates.filter((t: Template) => 
        ['airdrop-tool', 'whitelist-manager', 'nft-rental', 'fractional-nft'].includes(t.id)
      ),
    },
    {
      name: 'Specialized Financial',
      templates: templates.filter((t: Template) => 
        ['real-estate-tokenization', 'royalty-tracking', 'recurring-payments'].includes(t.id)
      ),
    },
  ]

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">🚀 dApp Template Generator</h1>
        <p className="text-gray-400 mb-4">
          Generate dApp templates pre-configured with Lava RPC for 40+ blockchains
        </p>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <span className="text-green-400">✓</span>
            <span>{templates.length} Templates Available</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-blue-400">🌐</span>
            <span>40+ Chains Supported</span>
          </div>
        </div>
      </motion.div>

      {!selected ? (
        <div className="space-y-12">
          {templateCategories.map((category, categoryIndex) => {
            if (category.templates.length === 0) return null
            
            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: categoryIndex * 0.1 }}
              >
                <h2 className="text-2xl font-bold text-white mb-4">{category.name}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {(category.templates as Template[]).map((template: Template) => {
                    const isSelected = selected !== null && (selected as Template).id === template.id
                    return (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        selected={isSelected}
                        onSelect={() => setSelected(template)}
                      />
                    )
                  })}
                </div>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelected(null)}
              className="text-orange-400 hover:text-orange-300 transition-colors font-medium flex items-center gap-2"
            >
              ← Back to Templates
            </button>
            <h2 className="text-2xl font-bold text-white">{selected.name}</h2>
          </div>
          
          <GeneratorConfigPanel config={config} onChange={setConfig} template={selected} />
          
          {generatedCode && (
            <>
              <CodePreview code={generatedCode} />
              <DownloadButton template={selected} code={generatedCode} />
            </>
          )}
        </div>
      )}
    </div>
  )
}



