"use client"

import { useMetrics } from "@/lib/data/metrics"
import { generateComparativeInsights } from "@/lib/ai/pro-coach"
import { TrendingUp, TrendingDown } from "lucide-react"

export function ComparativeInsights() {
  const { metrics, historicalMetrics } = useMetrics()

  if (!metrics || !historicalMetrics || historicalMetrics.length < 2) {
    return (
      <div className="glass p-6 text-center text-muted-foreground">
        <p>Need more historical data to show comparative insights</p>
      </div>
    )
  }

  const previousMetrics = historicalMetrics[historicalMetrics.length - 2]
  const insights = generateComparativeInsights(metrics, previousMetrics)

  return (
    <div className="space-y-3">
      {insights.map((insight, idx) => {
        const isPositive = insight.trend === "up"
        const icon = isPositive ? (
          <TrendingUp className="w-4 h-4 text-accent" />
        ) : (
          <TrendingDown className="w-4 h-4 text-destructive" />
        )

        return (
          <div key={idx} className="glass p-4 border border-border rounded-lg">
            <div className="flex items-start gap-3">
              <div className="mt-1 flex-shrink-0">{icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className="font-semibold text-foreground">{insight.metric}</h4>
                  <span className={`text-sm font-bold ${isPositive ? "text-accent" : "text-destructive"}`}>
                    {isPositive ? "+" : ""}
                    {insight.changePercent}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  {insight.currentValue.toFixed(2)} (was {insight.previousValue.toFixed(2)})
                </p>
                <p className="text-sm text-foreground italic">{insight.aiInterpretation}</p>
                {insight.forecast30Day && (
                  <p className="text-xs text-muted-foreground mt-2">
                    30-day forecast: {insight.forecast30Day.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
