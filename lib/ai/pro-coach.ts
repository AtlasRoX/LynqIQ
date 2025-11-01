"use client"

import type { Product, Sale, Cost, BusinessMetrics, ComparativeInsight } from "@/lib/types"

const SYSTEM_PROMPT = `You are an expert business coach for online sellers with decades of experience. 
You provide clear, actionable, and authoritative guidance using formal business language. 
Your recommendations are backed by data and focus on immediate impact. 
Be concise but thorough. Always provide specific numbers and percentages.`

export async function generateCoachInsight(
  context: string,
  tone: "formal" | "casual" | "technical" = "formal",
  apiKey?: string,
): Promise<string> {
  // If no API key provided, use cached fallback insights
  if (!apiKey) {
    return getFallbackInsight(context)
  }

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${SYSTEM_PROMPT}\n\nTone: ${tone}\n\n${context}\n\nProvide a clear, professional insight with specific recommendations.`,
              },
            ],
          },
        ],
        generationConfig: {
          maxOutputTokens: 500,
          temperature: 0.7,
        },
      }),
    })

    if (!response.ok) {
      console.error("[v0] API error:", response.statusText)
      return getFallbackInsight(context)
    }

    const data = await response.json()
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text
    return content || getFallbackInsight(context)
  } catch (error) {
    console.error("[v0] Error generating insight:", error)
    return getFallbackInsight(context)
  }
}

export async function generateBusinessQA(question: string, context: string, apiKey?: string): Promise<string> {
  if (!apiKey) {
    return getFallbackQA(question)
  }

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${SYSTEM_PROMPT}\n\nBusiness Context:\n${context}\n\nQuestion: ${question}\n\nAnswer this question with specific data-backed insights and recommendations.`,
              },
            ],
          },
        ],
        generationConfig: {
          maxOutputTokens: 600,
          temperature: 0.5,
        },
      }),
    })

    if (!response.ok) {
      return getFallbackQA(question)
    }

    const data = await response.json()
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text
    return content || getFallbackQA(question)
  } catch (error) {
    console.error("[v0] Error generating QA:", error)
    return getFallbackQA(question)
  }
}

export function generateComparativeInsights(current: BusinessMetrics, previous: BusinessMetrics): ComparativeInsight[] {
  const insights: ComparativeInsight[] = []

  const metrics = [
    { key: "totalRevenue", label: "Revenue" },
    { key: "totalCosts", label: "Costs" },
    { key: "profitMargin", label: "Profit Margin" },
    { key: "roi", label: "ROI" },
    { key: "averageOrderValue", label: "Average Order Value" },
  ]

  for (const { key, label } of metrics) {
    const currentVal = current[key as keyof BusinessMetrics] as number
    const previousVal = previous[key as keyof BusinessMetrics] as number
    const change = currentVal - previousVal
    const changePercent = previousVal !== 0 ? (change / previousVal) * 100 : 0
    const trend = changePercent > 5 ? ("up" as const) : changePercent < -5 ? ("down" as const) : ("stable" as const)

    let aiInterpretation = ""
    if (changePercent > 10) {
      aiInterpretation = `Strong growth in ${label}. Continue current strategy.`
    } else if (changePercent > 0) {
      aiInterpretation = `Slight improvement in ${label}. Monitor closely.`
    } else if (changePercent > -10) {
      aiInterpretation = `Minor decline in ${label}. Review strategy.`
    } else {
      aiInterpretation = `Significant decline in ${label}. Immediate action required.`
    }

    insights.push({
      metric: label,
      currentValue: currentVal,
      previousValue: previousVal,
      change,
      changePercent: Math.round(changePercent * 10) / 10,
      trend,
      aiInterpretation,
    })
  }

  return insights
}

export function detectFraudSignals(
  products: Product[],
  sales: Sale[],
  costs: Cost[],
  historicalData: Array<{ timestamp: number; revenue: number; costs: number }>,
) {
  const signals = []

  // Price inconsistency detection
  for (const product of products) {
    const productSales = sales.filter((s) => s.productId === product.id)
    if (productSales.length > 5) {
      const prices = productSales.map((s) => s.unitPrice)
      const avgPrice = prices.reduce((a, b) => a + b) / prices.length
      const maxPrice = Math.max(...prices)
      const minPrice = Math.min(...prices)

      if (maxPrice > avgPrice * 1.5 || minPrice < avgPrice * 0.5) {
        signals.push({
          type: "price_inconsistency" as const,
          severity: Math.abs(maxPrice - avgPrice) > avgPrice * 0.3 ? "high" : "medium",
          message: `Price inconsistency detected for "${product.name}" (range: $${minPrice.toFixed(2)} - $${maxPrice.toFixed(2)})`,
          metadata: { productId: product.id, avgPrice, minPrice, maxPrice },
        })
      }
    }
  }

  // Volume spike detection
  if (historicalData.length > 7) {
    const recentData = historicalData.slice(-3)
    const normalData = historicalData.slice(-14, -7)
    const recentAvgVolume = recentData.reduce((sum, d) => sum + d.revenue, 0) / recentData.length
    const normalAvgVolume = normalData.reduce((sum, d) => sum + d.revenue, 0) / normalData.length

    if (recentAvgVolume > normalAvgVolume * 2.5) {
      signals.push({
        type: "volume_spike" as const,
        severity: "high",
        message: `Unusual sales volume spike detected (${Math.round((recentAvgVolume / normalAvgVolume - 1) * 100)}% increase)`,
        metadata: { recentAvg: recentAvgVolume, normalAvg: normalAvgVolume },
      })
    }
  }

  // Cost leak detection
  const recentCosts = costs.filter((c) => Date.now() - c.date < 30 * 24 * 60 * 60 * 1000)
  const oldCosts = costs.filter(
    (c) => Date.now() - c.date >= 30 * 24 * 60 * 60 * 1000 && Date.now() - c.date < 60 * 24 * 60 * 60 * 1000,
  )

  if (recentCosts.length > 0 && oldCosts.length > 0) {
    const recentAvg = recentCosts.reduce((sum, c) => sum + c.amount, 0) / recentCosts.length
    const oldAvg = oldCosts.reduce((sum, c) => sum + c.amount, 0) / oldCosts.length

    if (recentAvg > oldAvg * 1.5) {
      signals.push({
        type: "cost_leak" as const,
        severity: "high",
        message: `Cost spike detected: Average costs up ${Math.round((recentAvg / oldAvg - 1) * 100)}% this month`,
        metadata: { recentAvg, oldAvg },
      })
    }
  }

  return signals
}

// Fallback insights for when no API key is available
function getFallbackInsight(context: string): string {
  return `Based on your business data, focus on these three areas:
1. Monitor profit margins closely - aim for 20%+ on core products
2. Optimize your cost structure - track spending by category weekly
3. Analyze customer lifetime value - focus on repeat customers

Your data will be analyzed in real-time as it's updated.`
}

function getFallbackQA(question: string): string {
  return `To get AI-powered answers to your questions, please add your Gemini Pro API key in Settings > Pro Features.

Common questions we can answer:
- Why did profit drop last week?
- Which products should I discontinue?
- How can I optimize pricing?
- What's driving my best sales?`
}
