"use client"

import { useCoachCards } from "@/lib/storage/pro-storage"
import { AlertCircle, TrendingUp, Lightbulb, AlertTriangle, CheckCircle } from "lucide-react"

export function CoachCards() {
  const { cards, dismissCard } = useCoachCards()

  const getIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertCircle className="w-5 h-5 text-destructive" />
      case "forecast":
        return <TrendingUp className="w-5 h-5 text-accent" />
      case "opportunity":
        return <Lightbulb className="w-5 h-5 text-chart-2" />
      case "insight":
        return <CheckCircle className="w-5 h-5 text-chart-1" />
      default:
        return <AlertTriangle className="w-5 h-5 text-muted-foreground" />
    }
  }

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case "high":
        return "border-destructive/50 bg-destructive/5"
      case "medium":
        return "border-accent/50 bg-accent/5"
      default:
        return "border-primary/30 bg-primary/5"
    }
  }

  if (cards.length === 0) {
    return (
      <div className="glass p-6 text-center text-muted-foreground">
        <p>No coach insights yet. Add data to get AI-powered recommendations.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {cards.map((card) => (
        <div
          key={card.id}
          className={`glass p-6 border rounded-lg transition-all hover:shadow-lg group ${getSeverityColor(card.severity)}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1">
              <div className="mt-1 flex-shrink-0">{getIcon(card.type)}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground mb-1">{card.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{card.content}</p>
                {card.recommendation && (
                  <p className="text-sm text-accent font-medium">Recommendation: {card.recommendation}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => dismissCard(card.id)}
              className="flex-shrink-0 text-muted-foreground hover:text-foreground transition opacity-0 group-hover:opacity-100"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
