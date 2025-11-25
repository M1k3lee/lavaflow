'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import { Pool } from '@/lib/profitability'
import { Search, ChevronDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PoolSelectorProps {
  pools: Pool[]
  selectedChainId: string
  onSelect: (chainId: string) => void
  isLoading?: boolean
}

export function PoolSelector({ pools, selectedChainId, onSelect, isLoading = false }: PoolSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selectedPool = pools.find(p => p.chain_id === selectedChainId)

  // Filter pools based on search query
  const filteredPools = useMemo(() => {
    if (!searchQuery.trim()) return pools

    const query = searchQuery.toLowerCase().trim()
    return pools.filter(pool => 
      pool.chain_id.toLowerCase().includes(query) ||
      pool.chain_id.toLowerCase().replace(/[^a-z0-9]/g, '').includes(query.replace(/[^a-z0-9]/g, ''))
    )
  }, [pools, searchQuery])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchQuery('')
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Handle keyboard navigation
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        setSearchQuery('')
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleSelect = (chainId: string) => {
    if (chainId && chainId !== selectedChainId) {
      onSelect(chainId)
      setIsOpen(false)
      setSearchQuery('')
    }
  }

  // Debug logging
  useEffect(() => {
    console.log('PoolSelector state:', { 
      isLoading, 
      poolsLength: pools.length, 
      selectedChainId,
      isOpen 
    })
  }, [isLoading, pools.length, selectedChainId, isOpen])

  return (
    <div className="relative z-50" ref={dropdownRef}>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          console.log('Button clicked!', { isLoading, poolsLength: pools.length, isOpen })
          if (!isLoading) {
            setIsOpen(!isOpen)
          }
        }}
        disabled={isLoading}
        className={cn(
          'flex items-center justify-between gap-3 px-4 py-3',
          'bg-slate-800/50 border border-slate-700 rounded-lg text-white font-medium transition-all',
          'min-w-[280px] max-w-[400px]',
          'pointer-events-auto',
          isLoading 
            ? 'opacity-50 cursor-not-allowed' 
            : 'cursor-pointer hover:bg-slate-800 hover:border-orange-500/50 active:bg-slate-700'
        )}
        style={{ pointerEvents: isLoading ? 'none' : 'auto' }}
      >
        <div className="flex-1 text-left min-w-0">
          {isLoading ? (
            <span className="text-gray-400">Loading pools...</span>
          ) : selectedPool ? (
            <>
              <div className="text-white font-semibold truncate">{selectedPool.chain_id}</div>
              <div className="text-gray-400 text-xs truncate">
                {selectedPool.provider_count} providers • {selectedPool.total_relays.toLocaleString()} relays
              </div>
            </>
          ) : (
            <span className="text-gray-400">Select a pool</span>
          )}
        </div>
        <ChevronDown
          className={cn(
            'w-5 h-5 text-gray-400 transition-transform flex-shrink-0',
            isOpen && 'transform rotate-180'
          )}
        />
      </button>

      {isOpen && !isLoading && (
        <div className="absolute top-full left-0 mt-2 w-full min-w-[400px] max-w-[500px] bg-slate-900 border border-slate-700 rounded-lg shadow-xl z-[100] overflow-hidden">
          {/* Search input */}
          <div className="p-3 border-b border-slate-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by pool name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                autoFocus
              />
            </div>
          </div>

          {/* Pool list */}
          <div className="max-h-[400px] overflow-y-auto">
            {pools.length === 0 ? (
              <div className="p-4 text-center text-gray-400 text-sm">
                {isLoading ? 'Loading pools...' : 'No pools available'}
              </div>
            ) : filteredPools.length === 0 ? (
              <div className="p-4 text-center text-gray-400 text-sm">
                No pools found matching &quot;{searchQuery}&quot;
              </div>
            ) : (
              <div className="py-2">
                {filteredPools.map((pool) => {
                  const isSelected = pool.chain_id === selectedChainId
                  return (
                    <button
                      type="button"
                      key={pool.chain_id}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleSelect(pool.chain_id)
                      }}
                      className={cn(
                        'w-full px-4 py-3 text-left transition-colors',
                        'hover:bg-slate-800/50 active:bg-slate-800',
                        isSelected && 'bg-orange-500/10 hover:bg-orange-500/20',
                        'cursor-pointer'
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className={cn(
                            'font-semibold truncate',
                            isSelected ? 'text-orange-400' : 'text-white'
                          )}>
                            {pool.chain_id}
                          </div>
                          <div className="text-gray-400 text-xs mt-0.5">
                            {pool.provider_count} providers • {pool.total_relays.toLocaleString()} relays
                            {pool.reward_amount > 0 && ` • $${pool.reward_amount.toLocaleString()} rewards`}
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-5 h-5 text-orange-400 flex-shrink-0" />
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer with pool count */}
          <div className="px-4 py-2 bg-slate-800/50 border-t border-slate-700 text-gray-400 text-xs text-center">
            {filteredPools.length} {filteredPools.length === 1 ? 'pool' : 'pools'}
            {searchQuery && ` matching "${searchQuery}"`}
          </div>
        </div>
      )}
    </div>
  )
}

