"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { useProducts } from "@/lib/data/products"
import { useSales } from "@/lib/data/sales"
import { useCustomers } from "@/lib/data/customers"
import { useCosts } from "@/lib/data/costs"

export function DataRefreshButton() {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const { refresh: refreshProducts } = useProducts()
  const { refresh: refreshSales } = useSales()
  const { refresh: refreshCustomers } = useCustomers()
  const { refresh: refreshCosts } = useCosts()

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.all([refreshProducts(), refreshSales(), refreshCustomers(), refreshCosts()])
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleRefresh}
      disabled={isRefreshing}
      className="gap-2 bg-transparent"
    >
      <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
      {isRefreshing ? "Refreshing..." : "Refresh"}
    </Button>
  )
}
