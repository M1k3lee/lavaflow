import { NextResponse } from 'next/server'

const LAVA_REST_API = process.env.NEXT_PUBLIC_LAVA_REST_API || 'https://rest.lavenderfive.com:443/lava'

export async function GET() {
  try {
    // Fetch latest block to check if it has transactions
    const res = await fetch(`${LAVA_REST_API}/cosmos/base/tendermint/v1beta1/blocks/latest`, {
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store',
    })

    if (!res.ok) {
      return NextResponse.json(
        { error: `Failed to fetch: ${res.status} ${res.statusText}`, hasTransactions: false },
        { status: 500 }
      )
    }

    const data = await res.json()
    const txs = data.block?.txs || []
    const blockHeight = data.block?.height || data.block?.header?.height || '0'
    
    // Check last 5 blocks for transactions
    const blockHeights = []
    const currentHeight = parseInt(blockHeight)
    
    for (let i = 0; i < 5 && currentHeight - i > 0; i++) {
      blockHeights.push(currentHeight - i)
    }

    const blockChecks = await Promise.all(
      blockHeights.map(async (height) => {
        try {
          const blockRes = await fetch(`${LAVA_REST_API}/cosmos/base/tendermint/v1beta1/blocks/${height}`, {
            headers: { 'Accept': 'application/json' },
            cache: 'no-store',
          })
          
          if (blockRes.ok) {
            const blockData = await blockRes.json()
            return {
              height,
              txCount: blockData.block?.txs?.length || 0,
              hasTxs: (blockData.block?.txs?.length || 0) > 0,
            }
          }
          return { height, txCount: 0, hasTxs: false }
        } catch (err) {
          return { height, txCount: 0, hasTxs: false, error: true }
        }
      })
    )

    const totalTxs = blockChecks.reduce((sum, b) => sum + b.txCount, 0)
    const blocksWithTxs = blockChecks.filter(b => b.hasTxs).length

    return NextResponse.json({
      latestBlock: {
        height: blockHeight,
        txCount: txs.length,
        hasTransactions: txs.length > 0,
      },
      recentBlocks: blockChecks,
      summary: {
        totalTransactionsInLast5Blocks: totalTxs,
        blocksWithTransactions: blocksWithTxs,
        blocksChecked: blockHeights.length,
      },
      message: totalTxs > 0 
        ? `Found ${totalTxs} transactions across ${blocksWithTxs} blocks`
        : `No transactions found in the last ${blockHeights.length} blocks`,
    })
  } catch (error: any) {
    return NextResponse.json(
      { 
        error: error.message || 'Failed to check transactions',
        hasTransactions: false,
        message: 'Unable to check blockchain for transactions'
      },
      { status: 500 }
    )
  }
}



