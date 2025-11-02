"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import DashboardHeader from "@/components/dashboard/header"
import KPICards from "@/components/dashboard/kpi-cards"
import RevenueChart from "@/components/dashboard/revenue-chart"
import ProductLeaderboard from "@/components/dashboard/product-leaderboard"
import InsightsSidebar from "@/components/dashboard/insights-sidebar"
import { useAdvancedAnalytics } from "@/lib/data/advanced-metrics"
import { AnomalyAlerts } from "@/components/dashboard/anomaly-alerts"
import { CSVUpload } from "@/components/csv-upload"

export default function DashboardPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const { metrics, metricsChanges, loading: metricsLoading } = useAdvancedAnalytics()

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        router.push("/auth/login")
      } else {
        setUser(session.user)
        setLoading(false)
      }
    }

    checkAuth()
  }, [router, supabase])

  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <div className="flex flex-col lg:flex-row gap-4 md:gap-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {/* Main Content */}
        <div className="flex-1 space-y-4 md:space-y-6">
          <KPICards metrics={metrics} loading={metricsLoading} metricsChanges={metricsChanges} />

          <CSVUpload />
          <AnomalyAlerts />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <RevenueChart />
            <ProductLeaderboard />
          </div>
        </div>

        {/* Sidebar - Responsive */}
        <div className="w-full lg:w-80">
          <InsightsSidebar metrics={metrics} loading={metricsLoading} />
        </div>
      </div>
    </main>
  )
}
