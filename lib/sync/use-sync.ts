"use client"

import { useEffect, useState } from "react"
import { useProducts } from "@/lib/data/products"
import { useSales } from "@/lib/data/sales"
import { useCustomers } from "@/lib/data/customers"
import { useCosts } from "@/lib/data/costs"
import { getSyncEngine } from "./supabase-sync"

export function useAutoSync() {
  const { products } = useProducts()
  const { sales } = useSales()
  const { customers } = useCustomers()
  const { costs } = useCosts()
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "error">("idle")
  const [lastSync, setLastSync] = useState<number>(0)

  useEffect(() => {
    const syncEngine = getSyncEngine()

    // Initialize sync
    syncEngine.initSync()

    // Auto-sync every 30 seconds
    const syncInterval = setInterval(async () => {
      try {
        setSyncStatus("syncing")

        await Promise.all([
          syncEngine.syncProducts(products),
          syncEngine.syncSales(sales),
          syncEngine.syncCustomers(customers),
          syncEngine.syncCosts(costs),
        ])

        const state = syncEngine.getSyncState()
        setLastSync(state.lastSync)

        if (state.error) {
          setSyncStatus("error")
        } else {
          setSyncStatus("idle")
        }
      } catch (error) {
        setSyncStatus("error")
        console.error("Sync error:", error)
      }
    }, 30000)

    return () => clearInterval(syncInterval)
  }, [products, sales, customers, costs])

  return {
    syncStatus,
    lastSync,
    lastSyncText: lastSync ? new Date(lastSync).toLocaleTimeString() : "Never",
  }
}
