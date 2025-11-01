"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import DashboardHeader from "@/components/dashboard/header"
import { ProductPerformance } from "@/components/dashboard/product-performance"
import { AnomalyAlerts } from "@/components/dashboard/anomaly-alerts"
import { Card } from "@/components/ui/card"

function PerformanceLoading() {
  return (
    <div className="space-y-6">
      <Card className="glass h-96 animate-pulse"></Card>
      <Card className="glass h-96 animate-pulse"></Card>
    </div>
  )
}

export default function PerformancePage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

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
      <div className="px-4 md:px-6 lg:px-8 py-6 space-y-6 max-w-7xl mx-auto w-full">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Product Performance</h1>
          <p className="text-muted-foreground mt-1">Analyze product metrics and identify risks</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Suspense fallback={<PerformanceLoading />}>
              <ProductPerformance />
            </Suspense>
          </div>

          <div>
            <Suspense fallback={<Card className="glass h-96 animate-pulse"></Card>}>
              <AnomalyAlerts />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  )
}
