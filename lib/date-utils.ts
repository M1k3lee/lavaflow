/**
 * Utility functions for parsing and formatting dates from Cosmos SDK
 * Cosmos SDK uses RFC3339 format for timestamps
 */

export function parseBlockTime(time: string | undefined | null): Date | null {
  if (!time) return null
  
  try {
    // Cosmos SDK uses RFC3339 format: "2024-01-01T12:00:00Z"
    const parsed = new Date(time)
    
    // Check if date is valid
    if (isNaN(parsed.getTime())) {
      console.warn('Invalid date string:', time)
      return null
    }
    
    return parsed
  } catch (error) {
    console.warn('Error parsing date:', time, error)
    return null
  }
}

export function formatBlockTime(time: string | undefined | null): string {
  const date = parseBlockTime(time)
  if (!date) return 'Invalid date'
  
  return date.toLocaleTimeString()
}

export function formatTimeAgo(time: string | undefined | null): string {
  const date = parseBlockTime(time)
  if (!date) return 'Invalid date'
  
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  
  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export function formatLocalTime(time: string | undefined | null): string {
  const date = parseBlockTime(time)
  if (!date) return 'Invalid date'
  
  return date.toLocaleTimeString()
}

