import { generateText } from "ai"
import type { BusinessMetrics, Product, Sale, Cost } from "@/lib/types"

export async function generateBusinessCoaching(metrics: BusinessMetrics, context?: string): Promise<string> {
  const prompt = `You are an expert business coach for online sellers. Analyze the following business metrics and provide specific, actionable recommendations.

Business Metrics:
- Total Revenue: $${metrics.totalRevenue.toFixed(2)}
- Total Costs: $${metrics.totalCosts.toFixed(2)}
- Profit Margin: ${metrics.profitMargin.toFixed(1)}%
- ROI: ${metrics.roi.toFixed(1)}%
- Health Score: ${metrics.healthScore}/100
- Total Products: ${metrics.totalProducts}
- Total Customers: ${metrics.totalCustomers}
- Total Sales: ${metrics.totalSales}
- Average Order Value: $${metrics.averageOrderValue.toFixed(2)}

${context ? `Additional Context: ${context}` : ""}

Provide 3-5 specific, actionable recommendations to improve their business. Be concise and focus on high-impact opportunities. Format your response as a bulleted list.`

  try {
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.7,
      maxTokens: 500,
    })

    return text
  } catch (error) {
    console.error("[v0] AI coaching generation error:", error)
    return "Unable to generate coaching recommendations at this time. Please try again later."
  }
}

export async function analyzeProductPerformance(products: Product[], sales: Sale[]): Promise<string> {
  if (products.length === 0) {
    return "No products to analyze yet. Start by adding your first product."
  }

  const productAnalysis = products
    .map((p) => {
      const productSales = sales.filter((s) => s.productId === p.id)
      const totalQuantity = productSales.reduce((sum, s) => sum + s.quantity, 0)
      const totalRevenue = productSales.reduce((sum, s) => sum + s.totalAmount, 0)
      const profit = totalRevenue - p.cost * totalQuantity

      return `${p.name}: ${totalQuantity} units sold, $${totalRevenue.toFixed(2)} revenue, $${profit.toFixed(2)} profit (${p.category})`
    })
    .join("\n")

  const prompt = `As a business coach, analyze these product performance metrics and provide recommendations:

${productAnalysis}

Focus on:
1. Which products are driving profit
2. Which products to promote or discontinue
3. Pricing optimization opportunities

Be specific and actionable.`

  try {
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.7,
      maxTokens: 400,
    })

    return text
  } catch (error) {
    console.error("[v0] Product analysis error:", error)
    return "Unable to analyze product performance at this time."
  }
}

export async function analyzeCostManagement(costs: Cost[], totalRevenue: number): Promise<string> {
  if (costs.length === 0) {
    return "No costs recorded yet. Start tracking your business expenses to get cost management recommendations."
  }

  const costsByCategory = costs.reduce(
    (acc, cost) => {
      acc[cost.category] = (acc[cost.category] || 0) + cost.amount
      return acc
    },
    {} as Record<string, number>,
  )

  const costSummary = Object.entries(costsByCategory)
    .map(([category, amount]) => {
      const percentage = totalRevenue > 0 ? ((amount / totalRevenue) * 100).toFixed(1) : "0"
      return `${category}: $${amount.toFixed(2)} (${percentage}% of revenue)`
    })
    .join("\n")

  const prompt = `As a business coach, analyze these cost categories and revenue:

Revenue: $${totalRevenue.toFixed(2)}
Cost Breakdown:
${costSummary}

Provide recommendations on:
1. Are costs proportionate to revenue?
2. Which categories might be optimized?
3. Cost reduction opportunities

Be practical and specific.`

  try {
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.7,
      maxTokens: 400,
    })

    return text
  } catch (error) {
    console.error("[v0] Cost analysis error:", error)
    return "Unable to analyze cost management at this time."
  }
}
