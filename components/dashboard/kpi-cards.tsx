"use client"

import type { BusinessMetrics } from "@/lib/types"

interface KPICardsProps {
  metrics: BusinessMetrics | null
  loading: boolean
  metricsChanges: {
    revenueChange: number
    costsChange: number
    profitChange: number
    unitsSoldChange: number
    activeCustomersChange: number
  }
}

export default function KPICards({ metrics, loading, metricsChanges }: KPICardsProps) {
  const formatChange = (change: number) => {
    if (change === 0) return "+0%"
    const sign = change > 0 ? "+" : ""
    return `${sign}${change.toFixed(1)}%`
  }

  const kpis = metrics
    ? [
        { label: "Total Revenue", value: `৳${metrics.totalRevenue.toFixed(2)}`, change: formatChange(metricsChanges.revenueChange), positive: metricsChanges.revenueChange >= 0 },
        {
          label: "Total Expenses",
          value: `৳${metrics.totalCosts.toFixed(2)}`,
          change: formatChange(metricsChanges.costsChange),
          positive: metricsChanges.costsChange <= 0,
        },
        { label: "Profit", value: `৳${metrics.profit.toFixed(2)}`, change: formatChange(metricsChanges.profitChange), positive: metricsChanges.profitChange >= 0 },
        {
          label: "Profit Margin",
          value: `${metrics.profitMargin.toFixed(1)}%`,
          change: "N/A", // No change data for this metric
          positive: true,
        },
        { label: "ROI", value: `${metrics.roi.toFixed(1)}%`, change: "N/A", positive: true }, // No change data for this metric
        {
          label: "Total Sales",
          value: metrics.totalSales.toString(),
          change: formatChange(metricsChanges.unitsSoldChange),
          positive: metricsChanges.unitsSoldChange >= 0,
        },
        {
          label: "Total Customers",
          value: metrics.totalCustomers.toString(),
          change: formatChange(metricsChanges.activeCustomersChange),
          positive: metricsChanges.activeCustomersChange >= 0,
        },
        {
          label: "Total Products",
          value: metrics.totalProducts.toString(),
          change: "N/A", // No change data for this metric
          positive: true,
        },
        {
          label: "Best Product",
          value: metrics.bestProductName.substring(0, 12),
          change: "Top performer",
          positive: true,
        },
        {
          label: "Anomaly Rate",
          value: `${metrics.anomalyRate.toFixed(1)}%`,
          change: metrics.anomalyRate > 20 ? "⚠️ High" : "✓ Normal",
          positive: metrics.anomalyRate <= 20,
        },
        {
          label: "Avg Order Value",
          value: `৳${metrics.averageOrderValue.toFixed(2)}`,
          change: "N/A", // No change data for this metric
          positive: true,
        },
        { label: "Health Score", value: `${metrics.healthScore}/100`, change: "N/A", positive: true }, // No change data for this metric
      ]
    : [
        { label: "Total Revenue", value: "৳0", change: "+0%", positive: true },
        { label: "Total Expenses", value: "৳0", change: "+0%", positive: true },
        { label: "Profit", value: "৳0", change: "+0%", positive: true },
        { label: "Profit Margin", value: "0%", change: "N/A", positive: true },
        { label: "ROI", value: "0%", change: "N/A", positive: true },
        { label: "Total Sales", value: "0", change: "+0%", positive: true },
        { label: "Total Customers", value: "0", change: "+0%", positive: true },
        { label: "Total Products", value: "0", change: "N/A", positive: true },
        { label: "Best Product", value: "N/A", change: "No data", positive: false },
        { label: "Anomaly Rate", value: "0%", change: "No data", positive: true },
        { label: "Avg Order Value", value: "৳0", change: "N/A", positive: true },
        { label: "Health Score", value: "50/100", change: "N/A", positive: true },
      ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi, idx) => (
        <div key={idx} className="glass p-4 transition-all duration-300 hover:bg-card/60">
          <p className="text-xs md:text-sm text-muted-foreground mb-1 truncate">{kpi.label}</p>
          <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2 truncate">{loading ? "..." : kpi.value}</h3>
          <p className={`text-xs font-medium ${kpi.positive ? "text-accent" : "text-destructive"}`}>{kpi.change}</p>
        </div>
      ))}
    </div>
  )
}
