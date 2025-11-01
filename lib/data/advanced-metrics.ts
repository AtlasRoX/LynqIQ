"use client"

import { useCallback, useMemo, useState, useEffect } from "react"
import { useProducts } from "./products"
import { useSales } from "./sales"
import { useCosts } from "./costs"
import { db } from "@/lib/storage/indexeddb"
import { AnalyticsEngine } from "@/lib/analytics/danfo-engine"
import type { AnomalyAlert, AnalyticsData } from "@/lib/types"

const ANOMALY_STORE = "anomalies"

export function useAdvancedAnalytics() {
  const { products } = useProducts()
  const { sales } = useSales()
  const { costs } = useCosts()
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
        const storedAnomalies = await db.getAllFromStore<AnomalyAlert>(ANOMALY_STORE)
        setAnomalies(storedAnomalies)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const performance = useMemo(() => {
    if (!products.length || !sales.length) return []
    return AnalyticsEngine.calculateProductMetrics(products, sales, costs)
  }, [products, sales, costs])

  const riskScores = useMemo(() => {
    if (!performance.length) return []
    return AnalyticsEngine.calculateRiskScores(products, sales, performance)
  }, [performance, products, sales])

  useEffect(() => {
    if (!products.length || !sales.length) return

    const detectAndStore = async () => {
      try {
        const newAnomalies = AnalyticsEngine.detectAnomalies(products, sales, costs, historicalData)
        const allAnomalies = [...anomalies]

        for (const alert of newAnomalies) {
          const newAnomaly = {
            id: `${alert.type}-${alert.productId || "global"}-${Date.now()}`,
            ...alert,
            createdAt: Date.now(),
            dismissed: false,
          }
          await db.addToStore(ANOMALY_STORE, newAnomaly)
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
        await db.updateInStore(ANOMALY_STORE, updatedAnomaly)
        setAnomalies(prev => prev.map(a => a.id === id ? updatedAnomaly : a))
    }
  }, [anomalies])

  return {
    performance,
    riskScores,
    anomalies: anomalies.filter((a) => !a.dismissed),
    historicalData,
    loading,
    dismissAnomaly,
  }
}
