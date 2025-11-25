'use client'

import { useEffect, useState, useRef } from 'react'
import { lavaAPI, Block } from '@/lib/lava-api'
import { TransactionCard } from './TransactionCard'
import { useSharedLatestBlock } from '@/hooks/useSharedData'

interface Transaction {
  hash: string
  height: string
  time: string
  messages?: any[]
  fee?: {
    amount?: Array<{ denom: string; amount: string }>
  }
  gasUsed?: string
  gasWanted?: string
  code?: number
  tx?: {
    body?: {
      messages?: any[]
    }
  }
}

export function LiveTransactionFeed() {
  const { block: latestBlock } = useSharedLatestBlock()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [networkStatus, setNetworkStatus] = useState<{
    checked: boolean
    totalTxs: number
    blocksWithTxs: number
    message: string
  } | null>(null)
  const processedBlocks = useRef<Set<string>>(new Set())
  const transactionsLengthRef = useRef<number>(0)

  // Check network transaction status
  useEffect(() => {
    async function checkNetworkStatus() {
      try {
        const res = await fetch('/api/blocks/check-txs')
        const data = await res.json()
        
        if (data.summary) {
          setNetworkStatus({
            checked: true,
            totalTxs: data.summary.totalTransactionsInLast5Blocks,
            blocksWithTxs: data.summary.blocksWithTransactions,
            message: data.message || 'Checking network...',
          })
        }
      } catch (err) {
        console.error('Failed to check network status:', err)
      }
    }

    checkNetworkStatus()
    const statusInterval = setInterval(checkNetworkStatus, 30000) // Check every 30 seconds
    return () => clearInterval(statusInterval)
  }, [])

  useEffect(() => {
    let isMounted = true
    let fetchAttempts = 0
    const maxAttempts = 20 // Check up to 20 blocks before giving up

    async function fetchTransactions() {
      if (!latestBlock || !isMounted) return

      try {
        const currentHeight = latestBlock.height || latestBlock.header?.height || '0'
        const blockHeight = parseInt(currentHeight)
        if (isNaN(blockHeight) || blockHeight <= 0) return

        // Fetch transactions from more blocks to find transactions
        const blockPromises: Promise<any>[] = []
        const blocksToCheck = 20 // Check more blocks
        
        for (let i = 0; i < blocksToCheck && blockHeight - i > 0; i++) {
          const checkHeight = blockHeight - i
          const heightKey = String(checkHeight)
          
          // Skip if we've already processed this block
          if (processedBlocks.current.has(heightKey)) continue
          
          blockPromises.push(
            lavaAPI.getBlock(checkHeight)
              .then((blockData) => ({ blockData, height: checkHeight }))
              .catch(() => null)
          )
        }

        const blockResults = await Promise.all(blockPromises)
        const validBlocks = blockResults.filter((result): result is { blockData: any; height: number } => result !== null)

        let allTxs: Transaction[] = []
        let blocksChecked = 0
        let blocksWithTxs = 0

        // Process each block
        for (const { blockData, height } of validBlocks) {
          blocksChecked++
          
          // Check for transactions - they might be in different formats
          const blockTxs = blockData?.block?.txs || []
          const hasTxs = Array.isArray(blockTxs) && blockTxs.length > 0
          
          // Also check if txs is a string (base64 encoded) or other format
          const txData = blockData?.block?.data?.txs || blockTxs
          const hasTxData = Array.isArray(txData) && txData.length > 0
          
          if (!hasTxs && !hasTxData) {
            processedBlocks.current.add(String(height))
            continue
          }
          
          // Use whichever format has transactions
          const transactionsToProcess = hasTxs ? blockTxs : (hasTxData ? txData : [])

          blocksWithTxs++
          // Mark as processed
          processedBlocks.current.add(String(height))

          // Fetch transaction details for each tx hash (limit to 10 per block to avoid too many API calls)
          const txHashes = transactionsToProcess.slice(0, 10)
          
          for (const txHash of txHashes) {
            try {
              // Try to fetch full transaction details
              const txData = await lavaAPI.getTransaction(txHash).catch(() => null)
              
              if (txData?.tx_response) {
                allTxs.push({
                  hash: (txData.tx_response as any).txhash || txHash,
                  height: txData.tx_response.height || String(height),
                  time: blockData.block.header?.time || blockData.block.time || new Date().toISOString(),
                  messages: txData.tx_response.tx?.body?.messages || [],
                  fee: txData.tx_response.tx?.auth_info?.fee,
                  gasUsed: (txData.tx_response as any).gas_used,
                  gasWanted: (txData.tx_response as any).gas_wanted,
                  code: (txData.tx_response as any).code,
                  tx: txData.tx_response.tx,
                } as Transaction)
              } else {
                // Fallback: create basic transaction info from hash
                const txHashStr = typeof txHash === 'string' ? txHash : `block-${height}-tx-${allTxs.length}`
                allTxs.push({
                  hash: txHashStr,
                  height: String(height),
                  time: blockData.block.header?.time || blockData.block.time || new Date().toISOString(),
                  messages: [],
                  code: undefined,
                } as Transaction)
              }
            } catch (err) {
              // Skip failed transaction fetches but still create basic transaction
              const txHashStr = typeof txHash === 'string' ? txHash : `block-${height}-tx-${allTxs.length}`
              allTxs.push({
                hash: txHashStr,
                height: String(height),
                time: blockData.block.header?.time || blockData.block.time || new Date().toISOString(),
                messages: [],
                code: undefined,
              } as Transaction)
            }
          }
        }

        // Update network status based on what we found
        if (blocksChecked > 0) {
          setNetworkStatus({
            checked: true,
            totalTxs: allTxs.length,
            blocksWithTxs,
            message: blocksWithTxs > 0 
              ? `Found ${allTxs.length} transactions across ${blocksWithTxs} blocks`
              : `Checked ${blocksChecked} blocks, no transactions found`,
          })
        }

        if (allTxs.length > 0 && isMounted) {
          setTransactions((prev) => {
            // Add new transactions to the front, remove duplicates, keep last 30
            const existingHashes = new Set(prev.map((t) => t.hash))
            const newTxs = allTxs.filter((t) => !existingHashes.has(t.hash))
            const updated = [...newTxs, ...prev].slice(0, 30)
            transactionsLengthRef.current = updated.length
            return updated
          })
        } else {
          setTransactions((prev) => {
            transactionsLengthRef.current = prev.length
            return prev
          })
        }

        setLoading(false)
        fetchAttempts++
        
        // Reset processed blocks if we've checked many and still no transactions
        if (fetchAttempts > 5 && transactionsLengthRef.current === 0) {
          processedBlocks.current.clear()
          fetchAttempts = 0
        }
      } catch (error) {
        console.error('Failed to fetch transactions:', error)
        setLoading(false)
      }
    }

    // Fetch immediately
    fetchTransactions()

    // Poll periodically
    const interval = setInterval(fetchTransactions, 15000) // Every 15 seconds

    return () => {
      isMounted = false
      clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latestBlock])

  if (loading && transactions.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 max-h-[800px] overflow-y-auto">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
        <p className="text-gray-400 text-center mt-4">Loading transactions...</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white">🔥 Live Transaction Feed</h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-gray-400 text-sm">Live</span>
        </div>
      </div>

      {/* Network Status */}
      {networkStatus && (
        <div className={`mb-4 p-3 rounded-lg border text-xs ${
          networkStatus.totalTxs > 0 
            ? 'bg-green-500/10 border-green-500/30 text-green-400'
            : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
        }`}>
          <div className="flex items-center justify-between">
            <span className="font-medium">Network Status:</span>
            <span>{networkStatus.message}</span>
          </div>
          {networkStatus.totalTxs > 0 ? (
            <div className="mt-2 text-xs">
              <span className="text-gray-400">Transactions found: </span>
              <span className="font-bold text-white">{networkStatus.totalTxs}</span>
              <span className="text-gray-400"> across </span>
              <span className="font-bold text-white">{networkStatus.blocksWithTxs}</span>
              <span className="text-gray-400"> block{networkStatus.blocksWithTxs !== 1 ? 's' : ''}</span>
            </div>
          ) : (
            <div className="mt-2 text-xs space-y-1">
              <p className="text-blue-300">
                ℹ️ This is normal for Lava Network. As an RPC infrastructure network, transaction volume may be lower than consumer-facing chains.
              </p>
              <p className="text-gray-400">
                The network is actively processing blocks and maintaining consensus. Transactions will appear here when they occur.
              </p>
            </div>
          )}
        </div>
      )}

      <div className="max-h-[600px] overflow-y-auto space-y-2 pr-2">
        {loading && transactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-400 mb-2">Loading transactions...</p>
            <p className="text-gray-500 text-sm">Checking blocks for transactions</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⚡</div>
            <p className="text-gray-400 text-lg mb-2">No transactions found</p>
            {networkStatus && networkStatus.checked && networkStatus.totalTxs === 0 ? (
              <>
                <p className="text-yellow-400 text-sm mb-2">
                  ✅ Confirmed: No transactions in recent blocks
                </p>
                <p className="text-gray-500 text-xs">
                  The network appears to be quiet right now. This is normal for newer or less active networks.
                </p>
                <div className="mt-4 p-3 bg-slate-900/50 rounded-lg border border-slate-700 text-left">
                  <p className="text-gray-400 text-xs mb-2">💡 What this means:</p>
                  <ul className="text-gray-500 text-xs space-y-1 list-disc list-inside">
                    <li>Blocks are being produced but may contain no transactions</li>
                    <li>This is common for testnets or networks with low activity</li>
                    <li>Transactions will appear here once they occur on the network</li>
                  </ul>
                </div>
              </>
            ) : (
              <p className="text-gray-500 text-sm">Waiting for new blocks with transactions...</p>
            )}
          </div>
        ) : (
          transactions.map((tx, index) => (
            <TransactionCard key={tx.hash || `tx-${index}`} transaction={tx} index={index} />
          ))
        )}
      </div>

      {transactions.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-700 text-center">
          <p className="text-gray-400 text-xs">
            Showing {transactions.length} recent transaction{transactions.length !== 1 ? 's' : ''} • 
            Auto-updates every ~15 seconds
          </p>
        </div>
      )}
    </div>
  )
}

