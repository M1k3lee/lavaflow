'use client'

import { useEffect, useState, useRef } from 'react'
import { lavaAPI, Block } from '@/lib/lava-api'

export interface TransactionFlow {
  from: string
  to: string
  amount: number
  hash: string
  timestamp: number
  blockHeight: string
  messages?: any[]
}

export interface BlockActivity {
  height: string
  timestamp: number
  transactionCount: number
  proposer: string
  value: number
}

interface VisualizationData {
  transactionFlows: TransactionFlow[]
  blockActivities: BlockActivity[]
  addressClusters: Map<string, number>
}

export function useVisualizationData(blocks: Block[]) {
  const [data, setData] = useState<VisualizationData>({
    transactionFlows: [],
    blockActivities: [],
    addressClusters: new Map(),
  })
  const [loading, setLoading] = useState(true)
  const processedBlocks = useRef<Set<string>>(new Set())

  useEffect(() => {
    async function fetchVisualizationData() {
      if (!blocks || blocks.length === 0) {
        setLoading(false)
        // Provide empty data structure
        setData({
          transactionFlows: [],
          blockActivities: [],
          addressClusters: new Map(),
        })
        return
      }

      setLoading(true)
      const transactionFlows: TransactionFlow[] = []
      const blockActivities: BlockActivity[] = []
      const addressClusters = new Map<string, number>()

      // Process blocks to get real data - limit to avoid too many API calls
      const blocksToProcess = blocks.slice(0, Math.min(10, blocks.length))
      
      for (const block of blocksToProcess) {
        const blockHeight = block.height || block.header?.height || '0'
        if (!blockHeight || blockHeight === '0' || processedBlocks.current.has(blockHeight)) continue
        
        processedBlocks.current.add(blockHeight)

        try {
          const heightNum = parseInt(blockHeight)
          if (isNaN(heightNum) || heightNum <= 0) continue

          // Get block data - use existing block data if available to avoid extra API calls
          let blockData: any = null
          const txs = block.txs || []
          
          // Only fetch full block data if we have transactions to process
          if (txs.length > 0) {
            blockData = await lavaAPI.getBlock(heightNum).catch(() => null)
            if (!blockData?.block) {
              // Use existing block data if fetch fails
              blockData = { block }
            }
          } else {
            // Use existing block data
            blockData = { block }
          }

          if (!blockData?.block) continue

          const blockTxs = blockData.block.txs || txs
          const blockTime = new Date(blockData.block.header?.time || blockData.block.time || Date.now()).getTime()

          // Extract transaction flows from messages - limit to avoid too many API calls
          const txsToProcess = blockTxs.slice(0, 5) // Process max 5 transactions per block
          
          for (const txHash of txsToProcess) {
            try {
              // Only fetch transaction if we don't have it already
              let txData: any = null
              if (typeof txHash === 'string' && txHash.length > 20) {
                txData = await lavaAPI.getTransaction(txHash).catch(() => null)
              }

              if (txData?.tx_response) {
                const messages = txData.tx_response.tx?.body?.messages || []
                const feeAmount = txData.tx_response.tx?.auth_info?.fee?.amount?.[0]?.amount || '0'

                // Extract from/to from messages
                messages.forEach((msg: any) => {
                  const from = msg.from_address || msg.from || msg.sender || blockData.block.proposer || 'unknown'
                  const to = msg.to_address || msg.to || msg.delegator_address || msg.validator_address || 'network'
                  const amount = parseFloat(msg.amount?.[0]?.amount || feeAmount || '1')

                  if (from !== 'unknown' && to !== 'unknown') {
                    transactionFlows.push({
                      from,
                      to,
                      amount: isNaN(amount) ? 1 : amount,
                      hash: (txData.tx_response as any).txhash || txHash,
                      timestamp: blockTime,
                      blockHeight,
                      messages: [msg],
                    })

                    // Track address activity
                    addressClusters.set(from, (addressClusters.get(from) || 0) + 1)
                    addressClusters.set(to, (addressClusters.get(to) || 0) + 1)
                  }
                })

                // If no messages with addresses, create flow from proposer
                if (messages.length === 0 && blockData.block.proposer) {
                  transactionFlows.push({
                    from: blockData.block.proposer,
                    to: 'network',
                    amount: parseFloat(feeAmount) || 1,
                    hash: txData.tx_response.txhash || txHash,
                    timestamp: blockTime,
                    blockHeight,
                  })
                  addressClusters.set(blockData.block.proposer, (addressClusters.get(blockData.block.proposer) || 0) + 1)
                }
              } else {
                // Create basic flow from proposer if we can't fetch full transaction
                if (blockData.block.proposer) {
                  transactionFlows.push({
                    from: blockData.block.proposer,
                    to: 'network',
                    amount: 1,
                    hash: typeof txHash === 'string' ? txHash : `block-${blockHeight}-tx`,
                    timestamp: blockTime,
                    blockHeight,
                  })
                  addressClusters.set(blockData.block.proposer, (addressClusters.get(blockData.block.proposer) || 0) + 1)
                }
              }
            } catch (err) {
              // Skip failed transactions silently
            }
          }

          // Add block activity even if no transactions
          blockActivities.push({
            height: blockHeight,
            timestamp: blockTime,
            transactionCount: blockTxs.length,
            proposer: blockData.block.proposer || '',
            value: Math.max(1, blockTxs.length), // Minimum value of 1 for visualization
          })
        } catch (err) {
          // Skip failed blocks - but still add basic activity info
          if (block.height || block.header?.height) {
            blockActivities.push({
              height: block.height || block.header?.height || '0',
              timestamp: new Date(block.time || block.header?.time || Date.now()).getTime(),
              transactionCount: block.txs?.length || 0,
              proposer: block.proposer || '',
              value: Math.max(1, block.txs?.length || 0),
            })
          }
        }
      }

      // Always provide data, even if empty
      setData({
        transactionFlows: transactionFlows.slice(0, 100), // Limit to 100 flows
        blockActivities: blockActivities.length > 0 
          ? blockActivities.slice(0, 50) 
          : blocks.slice(0, 20).map((block) => ({
              height: block.height || block.header?.height || '0',
              timestamp: new Date(block.time || block.header?.time || Date.now()).getTime(),
              transactionCount: block.txs?.length || 0,
              proposer: block.proposer || '',
              value: Math.max(1, block.txs?.length || 0),
            })), // Use block data directly if no processed activities
        addressClusters,
      })
      setLoading(false)
    }

    // Always try to fetch if we have blocks
    if (blocks && blocks.length > 0) {
      fetchVisualizationData()
    } else {
      // Still provide empty data structure
      setData({
        transactionFlows: [],
        blockActivities: [],
        addressClusters: new Map(),
      })
      setLoading(false)
    }
  }, [blocks])

  return { data, loading }
}

