"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AlertCircle, TrendingDown, AlertTriangle } from "lucide-react"
import { useAdvancedAnalytics } from "@/lib/data/advanced-metrics"

export function AnomalyAlerts() {
  const { anomalies, dismissAnomaly } = useAdvancedAnalytics()

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "border-destructive/50 bg-destructive/10"
      case "medium":
        return "border-yellow-500/50 bg-yellow-500/10"
      default:
        return "border-blue-500/50 bg-blue-500/10"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "high":
        return <AlertCircle className="w-5 h-5 text-destructive" />
      case "medium":
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      default:
        return <TrendingDown className="w-5 h-5 text-blue-500" />
    }
  }

  if (!anomalies.length) {
    return (
      <Card className="glass">
        <CardHeader>
          <CardTitle>Risk Alerts</CardTitle>
          <CardDescription>No anomalies detected</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle>Risk Alerts</CardTitle>
        <CardDescription>{anomalies.length} anomalies detected</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 max-h-96 overflow-y-auto">
        {anomalies.map((alert) => (
          <Alert key={alert.id} className={`${getSeverityColor(alert.severity)} flex items-start justify-between`}>
            <div className="flex items-start gap-3 flex-1">
              <div className="mt-0.5">{getSeverityIcon(alert.severity)}</div>
              <div className="flex-1">
                <p className="font-medium text-sm">{alert.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{new Date(alert.createdAt).toLocaleString()}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => dismissAnomaly(alert.id)}
              className="ml-2 h-6 px-2 text-xs"
            >
              Dismiss
            </Button>
          </Alert>
        ))}
      </CardContent>
    </Card>
  )
}
