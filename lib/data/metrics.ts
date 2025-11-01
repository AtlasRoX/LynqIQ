"use client"

import { useMemo } from "react"
import { useProducts } from "./products"
import { useCustomers } from "./customers"
import { useSales } from "./sales"
import { useCosts } from "./costs"
import type { BusinessMetrics } from "@/lib/types"

export function useBusinessMetrics(): {
  metrics: BusinessMetrics | null
  loading: boolean
} {
  const { products, loading: productsLoading } = useProducts()
  const { customers, loading: customersLoading } = useCustomers()
  const { sales, loading: salesLoading } = useSales()
  const { costs, loading: costsLoading } = useCosts()

  const metrics = useMemo(() => {
    if (productsLoading || customersLoading || salesLoading || costsLoading) {
      return null
    }

    // Calculate totals
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0)
    const totalCosts = costs.reduce((sum, cost) => sum + cost.amount, 0)
    const profit = totalRevenue - totalCosts

    // Calculate metrics
    const profitMargin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0
    const roi = totalCosts > 0 ? (profit / totalCosts) * 100 : 0
    const totalSales = sales.length
    const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0

    const productRevenue: Record<string, number> = {}
    sales.forEach((sale) => {
      productRevenue[sale.productId] = (productRevenue[sale.productId] || 0) + sale.totalAmount
    })
    const bestProductId = Object.entries(productRevenue).sort(([, a], [, b]) => b - a)[0]?.[0]
    const bestProduct = products.find((p) => p.id === bestProductId)

    let anomalyCount = 0
    products.forEach((product) => {
      const productSales = sales.filter((s) => s.productId === product.id)
      if (productSales.length === 0)
        anomalyCount++ // No sales
      else {
        const productRevenue = productSales.reduce((sum, s) => sum + s.totalAmount, 0)
        const productCosts = costs.filter((c) => c.productId === product.id).reduce((sum, c) => sum + c.amount, 0)
        if (productCosts > productRevenue) anomalyCount++ // Loss-making
      }
    })
    const anomalyRate = products.length > 0 ? (anomalyCount / products.length) * 100 : 0

    const expenseByProfitAnalysis = {
      highProfitExpense: 0,
      mediumProfitExpense: 0,
      lowProfitExpense: 0,
    }
    products.forEach((product) => {
      const productSales = sales.filter((s) => s.productId === product.id)
      if (productSales.length > 0) {
        const productRevenue = productSales.reduce((sum, s) => sum + s.totalAmount, 0)
        const productCosts = costs.filter((c) => c.productId === product.id).reduce((sum, c) => sum + c.amount, 0)
        const productMargin = productRevenue > 0 ? ((productRevenue - productCosts) / productRevenue) * 100 : 0

        if (productMargin >= 30) expenseByProfitAnalysis.highProfitExpense += productCosts
        else if (productMargin >= 10) expenseByProfitAnalysis.mediumProfitExpense += productCosts
        else expenseByProfitAnalysis.lowProfitExpense += productCosts
      }
    })

    let healthScore = 50
    if (profitMargin > 30) healthScore += 15
    else if (profitMargin > 20) healthScore += 10
    else if (profitMargin > 10) healthScore += 5

    if (roi > 100) healthScore += 15
    else if (roi > 50) healthScore += 10
    else if (roi > 0) healthScore += 5

    if (products.length > 0 && customers.length > 0 && totalSales > 0) healthScore += 20

    return {
      totalRevenue,
      totalCosts,
      profitMargin: Math.round(profitMargin * 10) / 10,
      roi: Math.round(roi * 10) / 10,
      healthScore: Math.min(100, healthScore),
      totalProducts: products.length,
      totalCustomers: customers.length,
      totalSales,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      profit,
      bestProductName: bestProduct?.name || "N/A",
      anomalyRate: Math.round(anomalyRate * 10) / 10,
      expenseByProfitAnalysis,
    }
  }, [products, customers, sales, costs, productsLoading, customersLoading, salesLoading, costsLoading])

  return {
    metrics,
    loading: productsLoading || customersLoading || salesLoading || costsLoading,
  }
}

export const useMetrics = useBusinessMetrics
