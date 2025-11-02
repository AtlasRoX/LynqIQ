"use client"

import { useCallback, useMemo, useState, useEffect } from "react"
import { useProducts } from "./products"
import { useSales } from "./sales"
import { useCosts } from "./costs"
import { useCustomers } from "./customers"
import * as db from "@/lib/supabase/db"
import { AnalyticsEngine } from "@/lib/analytics/danfo-engine"
import type { AnomalyAlert, AnalyticsData, BusinessMetrics } from "@/lib/types"
import { calculatePercentageChange } from "@/lib/utils"

const ANOMALY_STORE = "anomalies"

export function useAdvancedAnalytics() {
  const { products, loading: productsLoading } = useProducts()
  const { sales, loading: salesLoading } = useSales()
  const { costs, loading: costsLoading } = useCosts()
  const { customers, loading: customersLoading } = useCustomers()
  const [historicalData, setHistoricalData] = useState<AnalyticsData[]>([])
  const [anomalies, setAnomalies] = useState<AnomalyAlert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const history = await db.get("analytics-history")
        if (history) {
          setHistoricalData(history)
        }
        const storedAnomalies = await db.getAllFromStore<AnomalyAlert>(db.TABLE_NAMES.ANOMALIES)
        setAnomalies(storedAnomalies)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const metrics = useMemo<BusinessMetrics | null>(() => {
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
        const productCosts = costs.filter((c) => c.category === 'product' && c.description.includes(product.id)).reduce((sum, c) => sum + c.amount, 0)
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
        const productCosts = costs.filter((c) => c.category === 'product' && c.description.includes(product.id)).reduce((sum, c) => sum + c.amount, 0)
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


  const performance = useMemo(() => {
    if (!products.length || !sales.length) return []
    return AnalyticsEngine.calculateProductMetrics(products, sales, costs)
  }, [products, sales, costs])

  const riskScores = useMemo(() => {
    if (!performance.length) return []
    return AnalyticsEngine.calculateRiskScores(products, sales, performance)
  }, [performance, products, sales])

  const metricsChanges = useMemo(() => {
    if (historicalData.length < 2) {
      return {
        revenueChange: 0,
        costsChange: 0,
        profitChange: 0,
        unitsSoldChange: 0,
        activeCustomersChange: 0,
      }
    }

    const latest = historicalData[historicalData.length - 1]
    const previous = historicalData[historicalData.length - 2]

    return {
      revenueChange: calculatePercentageChange(latest.revenue, previous.revenue),
      costsChange: calculatePercentageChange(latest.costs, previous.costs),
      profitChange: calculatePercentageChange(latest.profit, previous.profit),
      unitsSoldChange: calculatePercentageChange(latest.unitsSold, previous.unitsSold),
      activeCustomersChange: calculatePercentageChange(latest.activeCustomers, previous.activeCustomers),
    }
  }, [historicalData])

  useEffect(() => {
    if (!products.length || !sales.length) return

    const detectAndStore = async () => {
      try {
        const newAnomalies = AnalyticsEngine.detectAnomalies(products, sales, costs, historicalData)
        const allAnomalies = [...anomalies]

        for (const alert of newAnomalies) {
          const newAnomaly: Omit<AnomalyAlert, "id"> = {
            ...alert,
            createdAt: Date.now(),
            dismissed: false,
          }
          await db.addToStore(db.TABLE_NAMES.ANOMALIES, newAnomaly)
          allAnomalies.push(newAnomaly)
        }
        setAnomalies(allAnomalies)

        // Record current metrics to history
        const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0)
        const totalCosts = costs.reduce((sum, c) => sum + c.amount, 0)
        const newDataPoint: AnalyticsData = {
          timestamp: Date.now(),
          revenue: totalRevenue,
          costs: totalCosts,
          profit: totalRevenue - totalCosts,
          unitsSold: sales.reduce((sum, s) => sum + s.quantity, 0),
          activeCustomers: new Set(sales.map((s) => s.customerId)).size,
        }

        const updated = [...historicalData, newDataPoint].slice(-90) // Keep 90 days
        setHistoricalData(updated)

        await db.set("analytics-history", updated)
      } catch (error) {
        console.error("Error detecting anomalies:", error)
      }
    }

    detectAndStore()
  }, [products, sales, costs])

  const dismissAnomaly = useCallback(async (id: string) => {
    const anomaly = anomalies.find(a => a.id === id)
    if (anomaly) {
        const updatedAnomaly = { ...anomaly, dismissed: true }
        await db.updateInStore(db.TABLE_NAMES.ANOMALIES, updatedAnomaly)
        setAnomalies(prev => prev.map(a => a.id === id ? updatedAnomaly : a))
    }
  }, [anomalies])

  return {
    metrics,
    performance,
    riskScores,
    anomalies: anomalies.filter((a) => !a.dismissed),
    historicalData,
    loading: loading || productsLoading || salesLoading || costsLoading || customersLoading,
    dismissAnomaly,
    metricsChanges,
  }
}
