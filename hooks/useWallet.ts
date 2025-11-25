'use client'

import { useState, useEffect } from 'react'

interface WalletState {
  address: string | null
  isConnected: boolean
  chainId: number | null
  connect: () => Promise<void>
  disconnect: () => void
}

export function useWallet(): WalletState {
  const [address, setAddress] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // Check if wallet is already connected
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setAddress(accounts[0])
            setIsConnected(true)
            window.ethereum?.request({ method: 'eth_chainId' })
              .then((id: string) => setChainId(parseInt(id, 16)))
          }
        })
        .catch(() => {})

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setAddress(accounts[0])
          setIsConnected(true)
        } else {
          setAddress(null)
          setIsConnected(false)
        }
      })

      // Listen for chain changes
      window.ethereum.on('chainChanged', (id: string) => {
        setChainId(parseInt(id, 16))
        // Reload page on chain change
        window.location.reload()
      })
    }
  }, [])

  const connect = async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert('Please install MetaMask or another Web3 wallet')
      return
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })
      if (accounts.length > 0) {
        setAddress(accounts[0])
        setIsConnected(true)
        const id = await window.ethereum.request({ method: 'eth_chainId' })
        setChainId(parseInt(id as string, 16))
      }
    } catch (error: any) {
      console.error('Error connecting wallet:', error)
      alert('Failed to connect wallet: ' + (error.message || 'Unknown error'))
    }
  }

  const disconnect = () => {
    setAddress(null)
    setIsConnected(false)
    setChainId(null)
  }

  return {
    address,
    isConnected,
    chainId,
    connect,
    disconnect,
  }
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>
      on: (event: string, callback: (...args: any[]) => void) => void
      removeListener: (event: string, callback: (...args: any[]) => void) => void
    }
  }
}

