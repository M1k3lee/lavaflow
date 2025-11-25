'use client'

import { Alert } from '@/lib/alerts'
import { formatAddress } from '@/lib/utils'

interface AlertPanelProps {
  alerts: Alert[]
}

export function AlertPanel({ alerts }: AlertPanelProps) {
  const getSeverityColor = (severity: string) => {
    const colors = {
      info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      critical: 'bg-red-500/20 text-red-400 border-red-500/30',
    }
    return colors[severity as keyof typeof colors] || colors.info
  }

  if (alerts.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-xl font-semibold text-white mb-4">
          🚨 Active Alerts
        </h3>
        <p className="text-gray-400">No active alerts. All systems operational.</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <h3 className="text-xl font-semibold text-white mb-4">
        🚨 Active Alerts ({alerts.length})
      </h3>
      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-semibold">{alert.chain}</span>
                  {alert.provider && (
                    <span className="text-xs font-mono">
                      {formatAddress(alert.provider)}
                    </span>
                  )}
                </div>
                <p className="text-sm">{alert.message}</p>
              </div>
              <span className="text-xs opacity-70 ml-4">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}



