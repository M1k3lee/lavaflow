import { NextResponse } from 'next/server'

const LAVA_REST_API = process.env.NEXT_PUBLIC_LAVA_REST_API || 'https://rest.lavenderfive.com:443/lava'

export async function GET(
  request: Request,
  { params }: { params: { hash: string } }
) {
  try {
    const hash = params.hash

    if (!hash) {
      return NextResponse.json(
        { error: 'Transaction hash is required' },
        { status: 400 }
      )
    }

    // Fetch transaction from Lava Network
    const res = await fetch(`${LAVA_REST_API}/cosmos/tx/v1beta1/txs/${hash}`, {
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store',
    })

    if (!res.ok) {
      if (res.status === 404) {
        return NextResponse.json(
          { error: 'Transaction not found' },
          { status: 404 }
        )
      }
      throw new Error(`Failed to fetch transaction: ${res.status}`)
    }

    const data = await res.json()

    // Simplify the response
    const txResponse = data.tx_response
    if (!txResponse) {
      return NextResponse.json(
        { error: 'Invalid transaction data' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      hash: txResponse.txhash,
      height: txResponse.height,
      time: txResponse.timestamp || new Date().toISOString(),
      code: txResponse.code,
      gasUsed: txResponse.gas_used,
      gasWanted: txResponse.gas_wanted,
      messages: txResponse.tx?.body?.messages || [],
      fee: txResponse.tx?.auth_info?.fee,
      tx: txResponse.tx,
      rawLog: txResponse.raw_log,
      logs: txResponse.logs,
    })
  } catch (error: any) {
    console.error('Error fetching transaction:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch transaction' },
      { status: 500 }
    )
  }
}



