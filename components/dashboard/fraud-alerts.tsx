"use client"

import { useFraudSignals } from "@/lib/storage/pro-storage"
import { AlertTriangle } from "lucide-react"

export function FraudAlerts() {
  const { signals } = useFraudSignals()
  const criticalSignals = signals.filter((s) => s.severity === "high")

  if (criticalSignals.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      {criticalSignals.map((signal) => (
        <div key={signal.id} className="glass p-4 border border-destructive/50 bg-destructive/5 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-destructive mb-1">{signal.message}</h4>
              <p className="text-xs text-muted-foreground">Type: {signal.type.replace(/_/g, " ")}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
