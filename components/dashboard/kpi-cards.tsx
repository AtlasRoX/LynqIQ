"use client"

import type { BusinessMetrics } from "@/lib/types"

interface KPICardsProps {
  metrics: BusinessMetrics | null
  loading: boolean
}

export default function KPICards({ metrics, loading }: KPICardsProps) {
  const kpis = metrics
    ? [
        { label: "Total Revenue", value: `$${metrics.totalRevenue.toFixed(2)}`, change: "+12.5%", positive: true },
        {
          label: "Total Expenses",
          value: `$${metrics.totalCosts.toFixed(2)}`,
          change: "-2.3%",
          positive: false,
        },
        { label: "Profit", value: `$${metrics.profit.toFixed(2)}`, change: "+8.2%", positive: true },
        {
          label: "Profit Margin",
          value: `${metrics.profitMargin.toFixed(1)}%`,
          change: "+2.1%",
          positive: true,
        },
        { label: "ROI", value: `${metrics.roi.toFixed(1)}%`, change: "-3.2%", positive: false },
        {
          label: "Total Sales",
          value: metrics.totalSales.toString(),
          change: "+5.4%",
          positive: true,
        },
        {
          label: "Total Customers",
          value: metrics.totalCustomers.toString(),
          change: "+3.1%",
          positive: true,
        },
        {
          label: "Total Products",
          value: metrics.totalProducts.toString(),
          change: "+0%",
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
          value: `$${metrics.averageOrderValue.toFixed(2)}`,
          change: "+1.5%",
          positive: true,
        },
        { label: "Health Score", value: `${metrics.healthScore}/100`, change: "+5%", positive: true },
      ]
    : [
        { label: "Total Revenue", value: "$0", change: "+0%", positive: true },
        { label: "Total Expenses", value: "$0", change: "+0%", positive: true },
        { label: "Profit", value: "$0", change: "+0%", positive: true },
        { label: "Profit Margin", value: "0%", change: "+0%", positive: true },
        { label: "ROI", value: "0%", change: "+0%", positive: true },
        { label: "Total Sales", value: "0", change: "+0%", positive: true },
        { label: "Total Customers", value: "0", change: "+0%", positive: true },
        { label: "Total Products", value: "0", change: "+0%", positive: true },
        { label: "Best Product", value: "N/A", change: "No data", positive: false },
        { label: "Anomaly Rate", value: "0%", change: "No data", positive: true },
        { label: "Avg Order Value", value: "$0", change: "+0%", positive: true },
        { label: "Health Score", value: "50/100", change: "+0%", positive: true },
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
