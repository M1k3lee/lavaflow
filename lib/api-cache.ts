// Simple in-memory cache for API responses
// In production, use Redis or similar

interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

class APICache {
  private cache = new Map<string, CacheEntry<any>>()
  private pendingRequests = new Map<string, Promise<any>>()

  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null
    
    const age = Date.now() - entry.timestamp
    if (age > entry.ttl) {
      this.cache.delete(key)
      return null
    }
    
    return entry.data as T
  }

  set<T>(key: string, data: T, ttl: number = 5000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    })
  }

  // Deduplicate concurrent requests
  async fetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 5000
  ): Promise<T> {
    // Check cache first
    const cached = this.get<T>(key)
    if (cached) return cached

    // Check if request is already pending
    const pending = this.pendingRequests.get(key)
    if (pending) return pending

    // Create new request
    const promise = fetcher()
      .then((data) => {
        this.set(key, data, ttl)
        this.pendingRequests.delete(key)
        return data
      })
      .catch((error) => {
        this.pendingRequests.delete(key)
        throw error
      })

    this.pendingRequests.set(key, promise)
    return promise
  }

  clear(): void {
    this.cache.clear()
    this.pendingRequests.clear()
  }
}

export const apiCache = new APICache()



