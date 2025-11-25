'use client'

import { useState } from 'react'
import { Template } from '@/lib/template-generator'
import { motion } from 'framer-motion'
import { TemplateDemo } from './TemplateDemo'

interface TemplateCardProps {
  template: Template
  selected: boolean
  onSelect: () => void
}

export function TemplateCard({ template, selected, onSelect }: TemplateCardProps) {
  const [showDemo, setShowDemo] = useState(false)

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-gradient-to-br from-purple-600/20 to-blue-600/20 border rounded-lg p-6 backdrop-blur-sm transition-all h-full flex flex-col ${
          selected
            ? 'border-purple-400/60 shadow-lg shadow-purple-500/20'
            : 'border-white/10 hover:border-white/30'
        }`}
      >
        <div onClick={onSelect} className="cursor-pointer flex-1">
          <div className="text-4xl mb-4">🚀</div>
          <h3 className="text-xl font-bold text-white mb-2">{template.name}</h3>
          <p className="text-gray-300 text-sm mb-4">{template.description}</p>
          <div className="flex flex-wrap gap-2">
            {template.chains.slice(0, 3).map((chain) => (
              <span
                key={chain}
                className="px-2 py-1 bg-slate-700/50 rounded text-xs text-gray-300"
              >
                {chain}
              </span>
            ))}
            {template.chains.length > 3 && (
              <span className="px-2 py-1 bg-slate-700/50 rounded text-xs text-gray-300">
                +{template.chains.length - 3}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowDemo(true)
            }}
            className="flex-1 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 font-medium rounded-lg border border-blue-500/30 transition-colors text-sm"
          >
            🎮 View Demo
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onSelect()
            }}
            className={`flex-1 px-4 py-2 font-medium rounded-lg transition-colors text-sm ${
              selected
                ? 'bg-purple-500 text-white'
                : 'bg-slate-700/50 hover:bg-slate-600/50 text-white'
            }`}
          >
            {selected ? '✓ Selected' : 'Select'}
          </button>
        </div>
      </motion.div>
      {showDemo && <TemplateDemo template={template} onClose={() => setShowDemo(false)} />}
    </>
  )
}

