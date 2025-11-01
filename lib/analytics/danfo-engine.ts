"use client"

import type { Sale, Product, Cost, AnalyticsData } from "@/lib/types"

// Lightweight statistical analysis (danfo.js-inspired calculations)
export class AnalyticsEngine {
  static calculateProductMetrics(products: Product[], sales: Sale[], costs: Cost[]) {
    return products.map((product) => {
      const productSales = sales.filter((s) => s.productId === product.id)
      const unitsSold = productSales.reduce((sum, s) => sum + s.quantity, 0)
      const revenue = productSales.reduce((sum, s) => sum + s.totalAmount, 0)
      const productCosts = productSales.reduce((sum, s) => sum + s.quantity * product.cost, 0)
      const profit = revenue - productCosts
      const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0

      // Calculate velocity (sales per day)
      const daysSinceCreation = (Date.now() - product.createdAt) / (1000 * 60 * 60 * 24)
      const velocity = daysSinceCreation > 0 ? unitsSold / daysSinceCreation : 0

      // Determine trend
      const recentSales = productSales.filter((s) => Date.now() - s.saleDate < 7 * 24 * 60 * 60 * 1000)
      const oldSales = productSales.filter(
        (s) => Date.now() - s.saleDate >= 7 * 24 * 60 * 60 * 1000 && Date.now() - s.saleDate < 14 * 24 * 60 * 60 * 1000,
      )
      const recentVolume = recentSales.reduce((sum, s) => sum + s.quantity, 0)
      const oldVolume = oldSales.reduce((sum, s) => sum + s.quantity, 0)
      const trend =
        recentVolume > oldVolume ? ("up" as const) : recentVolume < oldVolume ? ("down" as const) : ("stable" as const)

      return {
        productId: product.id,
        productName: product.name,
        revenue,
        unitsSold,
        avgPrice: unitsSold > 0 ? revenue / unitsSold : product.price,
        totalCost: productCosts,
        profit,
        profitMargin: Math.round(profitMargin * 10) / 10,
        isLossMaking: profit < 0,
        trend,
        velocity: Math.round(velocity * 100) / 100,
      }
    })
  }

  static detectAnomalies(
    products: Product[],
    sales: Sale[],
    costs: Cost[],
    historicalData: Array<{ timestamp: number; revenue: number }>,
  ) {
    const alerts = []

    // Loss-making product detection
    const performance = this.calculateProductMetrics(products, sales, costs)
    for (const prod of performance) {
      if (prod.isLossMaking && prod.unitsSold > 0) {
        alerts.push({
          type: "loss_making" as const,
          productId: prod.productId,
          severity: "high" as const,
          message: `Product "${prod.productName}" is losing money (margin: ${prod.profitMargin}%)`,
          data: { productId: prod.productId, profit: prod.profit, margin: prod.profitMargin },
        })
      }
    }

    // Low margin product detection
    for (const prod of performance) {
      if (!prod.isLossMaking && prod.profitMargin < 10 && prod.unitsSold > 0) {
        alerts.push({
          type: "low_margin" as const,
          productId: prod.productId,
          severity: "medium" as const,
          message: `Product "${prod.productName}" has a low profit margin (${prod.profitMargin}%)`,
          data: { productId: prod.productId, profitMargin: prod.profitMargin },
        })
      }
    }

    // Weekend dip detection
    const weekendSales = sales.filter(s => new Date(s.saleDate).getDay() === 0 || new Date(s.saleDate).getDay() === 6)
    const weekdaySales = sales.filter(s => new Date(s.saleDate).getDay() > 0 && new Date(s.saleDate).getDay() < 6)

    for (const product of products) {
        const weekendProductSales = weekendSales.filter(s => s.productId === product.id)
        const weekdayProductSales = weekdaySales.filter(s => s.productId === product.id)

        if (weekendProductSales.length > 5 && weekdayProductSales.length > 5) { // Only check for products with enough data
            const avgWeekendPrice = weekendProductSales.reduce((sum, s) => sum + s.unitPrice, 0) / weekendProductSales.length
            const avgWeekdayPrice = weekdayProductSales.reduce((sum, s) => sum + s.unitPrice, 0) / weekdayProductSales.length

            const dipPercent = ((avgWeekdayPrice - avgWeekendPrice) / avgWeekdayPrice) * 100

            if (dipPercent > 10) { // 10% dip
                alerts.push({
                    type: "weekend_dip" as const,
                    productId: product.id,
                    severity: "low" as const,
                    message: `Product "${product.name}" is sold on average ${dipPercent.toFixed(0)}% cheaper on weekends`,
                    data: { productId: product.id, dipPercent, avgWeekendPrice, avgWeekdayPrice },
                })
            }
        }
    }

    // High return rate detection
    for (const product of products) {
        const productSales = sales.filter(s => s.productId === product.id)
        const returnedSales = productSales.filter(s => s.status === "returned" || s.status === "cancelled")

        if (productSales.length > 10) { // Only check for products with enough data
            const returnRate = (returnedSales.length / productSales.length) * 100

            if (returnRate > 20) { // 20% return rate
                alerts.push({
                    type: "high_return_rate" as const,
                    productId: product.id,
                    severity: "high" as const,
                    message: `Product "${product.name}" has a high return/cancellation rate of ${returnRate.toFixed(0)}%`,
                    data: { productId: product.id, returnRate, totalSales: productSales.length, returnedSales: returnedSales.length },
                })
            }
        }
    }

    // Sales drop detection
    if (historicalData.length > 7) {
      const recentData = historicalData.slice(-7)
      const olderData = historicalData.slice(-14, -7)
      const recentAvg = recentData.reduce((sum, d) => sum + d.revenue, 0) / recentData.length
      const olderAvg = olderData.reduce((sum, d) => sum + d.revenue, 0) / olderData.length
      const dropPercent = ((olderAvg - recentAvg) / olderAvg) * 100

      if (dropPercent > 20 && olderAvg > 0) {
        alerts.push({
          type: "sales_drop" as const,
          severity: dropPercent > 50 ? "high" : "medium",
          message: `Sales dropped ${Math.round(dropPercent)}% compared to last week`,
          data: { dropPercent: Math.round(dropPercent * 10) / 10, recentAvg, olderAvg },
        })
      }
    }

    return alerts
  }

  static calculateRiskScores(
    products: Product[],
    sales: Sale[],
    performance: ReturnType<typeof this.calculateProductMetrics>,
  ) {
    return performance.map((prod) => {
      let overallRisk = 50 // Base risk

      // Pricing risk (high margin = lower risk)
      const pricingRisk = Math.max(0, 100 - prod.profitMargin * 3)

      // Demand risk (higher velocity = lower risk)
      const demandRisk = Math.max(0, 100 - prod.velocity * 10)

      // Margin risk
      const marginRisk = prod.profitMargin < 10 ? 90 : prod.profitMargin < 20 ? 60 : 30

      overallRisk = (pricingRisk + demandRisk + marginRisk) / 3

      return {
        productId: prod.productId,
        overallRisk: Math.round(overallRisk),
        pricingRisk: Math.round(pricingRisk),
        demandRisk: Math.round(demandRisk),
        marginRisk: Math.round(marginRisk),
      }
    })
  }

  static calculateTrends(historicalData: AnalyticsData[], period: "7d" | "30d" | "90d" = "30d") {
    const periodMs = period === "7d" ? 7 : period === "30d" ? 30 : 90
    const cutoff = Date.now() - periodMs * 24 * 60 * 60 * 1000
    const data = historicalData.filter((d) => d.timestamp >= cutoff)

    if (data.length < 2) {
      return { revenue: 0, costs: 0, profit: 0, unitsSold: 0 }
    }

    const first = data[0]
    const last = data[data.length - 1]

    return {
      revenue: last.revenue - first.revenue,
      costs: last.costs - first.costs,
      profit: last.profit - first.profit,
      unitsSold: last.unitsSold - first.unitsSold,
    }
  }
}
