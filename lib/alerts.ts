export interface ProviderMetrics {
  address: string
  chain: string
  latency_ms: number
  success_rate: number
  uptime_percentage: number
  relay_count: number
  qos_score: number
  geo_location?: { lat: number; lng: number }
}

export interface Alert {
  id: string
  type: 'latency' | 'downtime' | 'low_qos'
  severity: 'info' | 'warning' | 'critical'
  chain: string
  provider?: string
  message: string
  timestamp: Date
}

export class AlertMonitor {
  private thresholds = {
    latency: 200, // ms
    success_rate: 0.95,
    uptime: 0.999,
  }

  checkProviderHealth(provider: ProviderMetrics): Alert[] {
    const alerts: Alert[] = []

    if (provider.latency_ms > this.thresholds.latency) {
      alerts.push({
        id: crypto.randomUUID(),
        type: 'latency',
        severity: provider.latency_ms > 500 ? 'critical' : 'warning',
        chain: provider.chain,
        provider: provider.address,
        message: `High latency detected: ${provider.latency_ms}ms`,
        timestamp: new Date(),
      })
    }

    if (provider.success_rate < this.thresholds.success_rate) {
      alerts.push({
        id: crypto.randomUUID(),
        type: 'low_qos',
        severity: provider.success_rate < 0.9 ? 'critical' : 'warning',
        chain: provider.chain,
        provider: provider.address,
        message: `Low success rate: ${(provider.success_rate * 100).toFixed(2)}%`,
        timestamp: new Date(),
      })
    }

    if (provider.uptime_percentage < this.thresholds.uptime) {
      alerts.push({
        id: crypto.randomUUID(),
        type: 'downtime',
        severity: provider.uptime_percentage < 0.99 ? 'critical' : 'warning',
        chain: provider.chain,
        provider: provider.address,
        message: `Low uptime: ${(provider.uptime_percentage * 100).toFixed(2)}%`,
        timestamp: new Date(),
      })
    }

    return alerts
  }
}

export const alertMonitor = new AlertMonitor()



