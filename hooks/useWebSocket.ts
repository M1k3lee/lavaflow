import { useEffect, useState } from 'react'

interface WebSocketMessage {
  type: string
  data?: any
}

export function useWebSocket(url: string | null) {
  const [data, setData] = useState<WebSocketMessage | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!url) return

    const ws = new WebSocket(url)

    ws.onopen = () => {
      setIsConnected(true)
      // Subscribe to new blocks
      ws.send(
        JSON.stringify({
          jsonrpc: '2.0',
          method: 'subscribe',
          params: ["tm.event='NewBlock'"],
          id: 1,
        })
      )
    }

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data)
        if (message.result) {
          setData({
            type: message.result.data?.type || 'message',
            data: message.result.data,
          })
        }
      } catch (error) {
        console.error('WebSocket message error:', error)
      }
    }

    ws.onerror = () => {
      setIsConnected(false)
    }

    ws.onclose = () => {
      setIsConnected(false)
    }

    return () => {
      ws.close()
    }
  }, [url])

  return { data, isConnected }
}



