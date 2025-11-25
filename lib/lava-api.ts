// Lava Network endpoints - mainnet only
const LAVA_REST_API = process.env.NEXT_PUBLIC_LAVA_REST_API || 'https://rest.lavenderfive.com:443/lava'

export interface Block {
  height: string
  time: string
  proposer: string
  txs?: string[]
  header?: {
    height: string
    time: string
  }
}

export interface Transaction {
  hash: string
  height: string
  time: string
  tx: any
}

export interface TransactionResponse {
  txhash: string
  height: string
  timestamp: string
  code?: number
  gas_used?: string
  gas_wanted?: string
  tx?: any
  raw_log?: string
  logs?: any[]
}

export interface Validator {
  operator_address: string
  status: string
  tokens: string
  delegator_shares: string
  description: {
    moniker: string
    website: string
  }
  commission: {
    commission_rates: {
      rate: string
    }
  }
}

export interface Balance {
  denom: string
  amount: string
}

export class LavaAPI {
  private baseUrl: string

  constructor(baseUrl: string = LAVA_REST_API) {
    this.baseUrl = baseUrl
  }

  async getLatestBlock(): Promise<{ block: Block }> {
    // Use Next.js API route to avoid CORS issues
    const res = await fetch('/api/blocks/latest', {
      cache: 'default', // Allow browser caching
    })
    
    const data = await res.json()
    
    // If rate limited but we have cached data, use it
    if (res.status === 429 && data.error) {
      // Still return an error, but components can handle it gracefully
      throw new Error('RATE_LIMITED')
    }
    
    if (!res.ok && res.status !== 200) {
      throw new Error(data.error || `Failed to fetch latest block: ${res.status}`)
    }
    
    // Verify we got real blockchain data
    if (!data.block || (!data.block.height && !data.block.header?.height)) {
      throw new Error('Invalid block data: missing height')
    }
    
    return data
  }

  async getBlock(height: number): Promise<{ block: Block }> {
    // Use Next.js API route to avoid CORS issues
    const res = await fetch(`/api/blocks/${height}`, {
      next: { revalidate: 60 }
    })
    if (!res.ok) {
      const error = await res.json().catch(() => ({}))
      throw new Error(error.error || 'Failed to fetch block')
    }
    return res.json()
  }

  async getTransaction(hash: string): Promise<{ tx_response: TransactionResponse }> {
    // Use Next.js API route to avoid CORS issues
    const res = await fetch(`/api/transactions/${hash}`, {
      cache: 'no-store',
    })
    
    if (!res.ok) {
      const error = await res.json().catch(() => ({}))
      throw new Error(error.error || 'Failed to fetch transaction')
    }
    
    const data = await res.json()
    
    // Convert to expected format
    return {
      tx_response: {
        txhash: data.hash,
        height: data.height,
        timestamp: data.time,
        code: data.code,
        gas_used: data.gasUsed,
        gas_wanted: data.gasWanted,
        tx: data.tx || { body: { messages: data.messages || [] }, auth_info: { fee: data.fee } },
        raw_log: data.rawLog,
        logs: data.logs,
      }
    }
  }

  async getValidators(): Promise<{ validators: Validator[] }> {
    // Use Next.js API route to avoid CORS issues
    const res = await fetch('/api/validators', {
      cache: 'default', // Allow browser caching
    })
    
    const data = await res.json()
    
    // If rate limited but we have cached data, use it
    if (res.status === 429 && data.error) {
      throw new Error('RATE_LIMITED')
    }
    
    if (!res.ok && res.status !== 200) {
      throw new Error(data.error || `Failed to fetch validators: ${res.status}`)
    }
    
    // Verify we got real data
    if (!data.validators || !Array.isArray(data.validators)) {
      throw new Error('Invalid validators data')
    }
    
    return data
  }

  async getAccountBalance(address: string): Promise<{ balances: Balance[] }> {
    const res = await fetch(`${this.baseUrl}/cosmos/bank/v1beta1/balances/${address}`, {
      next: { revalidate: 30 }
    })
    if (!res.ok) throw new Error('Failed to fetch balance')
    return res.json()
  }

  async getAccountInfo(address: string): Promise<any> {
    const res = await fetch(`${this.baseUrl}/cosmos/auth/v1beta1/accounts/${address}`, {
      next: { revalidate: 60 }
    })
    if (!res.ok) throw new Error('Failed to fetch account info')
    return res.json()
  }
}

export const lavaAPI = new LavaAPI()

