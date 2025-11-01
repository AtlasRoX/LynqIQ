"use client"

import type { BusinessMetrics } from "@/lib/types"

interface InsightsSidebarProps {
  metrics: BusinessMetrics | null
  loading: boolean
}

export default function InsightsSidebar({ metrics, loading }: InsightsSidebarProps) {
  return (
    <div className="w-full space-y-4 md:space-y-6">
      <div className="glass p-4 md:p-6 space-y-4">
        <h3 className="text-base md:text-lg font-semibold text-foreground">Business Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-1 gap-3 md:gap-4">
          <div>
            <p className="text-xs md:text-sm text-muted-foreground mb-1">Total Products</p>
            <p className="text-xl md:text-2xl font-bold text-foreground">
              {loading ? "..." : metrics?.totalProducts || 0}
            </p>
          </div>
          <div>
            <p className="text-xs md:text-sm text-muted-foreground mb-1">Total Customers</p>
            <p className="text-xl md:text-2xl font-bold text-foreground">
              {loading ? "..." : metrics?.totalCustomers || 0}
            </p>
          </div>
          <div>
            <p className="text-xs md:text-sm text-muted-foreground mb-1">Total Sales</p>
            <p className="text-xl md:text-2xl font-bold text-foreground">
              {loading ? "..." : metrics?.totalSales || 0}
            </p>
          </div>
          <div>
            <p className="text-xs md:text-sm text-muted-foreground mb-1">Avg Order Value</p>
            <p className="text-xl md:text-2xl font-bold text-foreground">
              ${loading ? "..." : (metrics?.averageOrderValue || 0).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="glass p-4 md:p-6 space-y-4">
        <h3 className="text-base md:text-lg font-semibold text-foreground">Quick Tips</h3>
        <div className="space-y-2 md:space-y-3">
          {[
            "Track your top-performing products",
            "Monitor your profit margins closely",
            "Keep your customer data updated",
            "Review costs monthly",
          ].map((tip, idx) => (
            <div key={idx} className="flex gap-2">
              <span className="text-accent font-bold flex-shrink-0">•</span>
              <p className="text-xs md:text-sm text-foreground">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
