"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import DashboardHeader from "@/components/dashboard/header"
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAdvancedAnalytics } from "@/lib/data/advanced-metrics"
import { AnalyticsEngine } from "@/lib/analytics/danfo-engine"

export default function InsightsPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const { historicalData, performance } = useAdvancedAnalytics()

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

  const trends = AnalyticsEngine.calculateTrends(historicalData, "30d")
  const profitTrend = trends.profit >= 0 ? "up" : "down"
  const revenueTrend = trends.revenue >= 0 ? "up" : "down"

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
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Business Insights</h1>
          <p className="text-muted-foreground mt-1">Historical trends and analytics</p>
        </div>

        {/* Trend Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass">
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground mb-2">30-Day Revenue Change</div>
              <div className="flex items-end justify-between">
                <div>
                  <div className={`text-2xl font-bold ${revenueTrend === "up" ? "text-green-500" : "text-red-500"}`}>
                    ${Math.abs(trends.revenue).toFixed(0)}
                  </div>
                  <Badge variant={revenueTrend === "up" ? "default" : "destructive"} className="mt-2">
                    {revenueTrend === "up" ? "↑" : "↓"} {Math.abs((trends.revenue / 1000) * 100).toFixed(1)}%
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground mb-2">30-Day Profit Change</div>
              <div className="flex items-end justify-between">
                <div>
                  <div className={`text-2xl font-bold ${profitTrend === "up" ? "text-green-500" : "text-red-500"}`}>
                    ${Math.abs(trends.profit).toFixed(0)}
                  </div>
                  <Badge variant={profitTrend === "up" ? "default" : "destructive"} className="mt-2">
                    {profitTrend === "up" ? "↑" : "↓"} {Math.abs((trends.profit / 1000) * 100).toFixed(1)}%
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground mb-2">Units Sold (30 Days)</div>
              <div className="text-2xl font-bold">{trends.unitsSold}</div>
              <Badge variant="outline" className="mt-2">
                Trend
              </Badge>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground mb-2">Top Performer</div>
              <div className="text-sm font-semibold truncate">
                {performance.length > 0 ? performance[0].productName : "N/A"}
              </div>
              <Badge variant="outline" className="mt-2">
                {performance.length > 0 ? `$${performance[0].revenue.toFixed(0)}` : ""}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Trend Chart */}
        <Card className="glass">
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
            <CardDescription>Last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={historicalData.slice(-30)}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="timestamp"
                  stroke="hsl(var(--muted-foreground))"
                  tickFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  }
                />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                  formatter={(value) => `$${(value as number).toFixed(2)}`}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  fill="hsl(var(--chart-1))"
                  stroke="hsl(var(--primary))"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Profit Trend Chart */}
        <Card className="glass">
          <CardHeader>
            <CardTitle>Profit Trend</CardTitle>
            <CardDescription>Last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={historicalData.slice(-30)}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="timestamp"
                  stroke="hsl(var(--muted-foreground))"
                  tickFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  }
                />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                  formatter={(value) => `$${(value as number).toFixed(2)}`}
                />
                <Line type="monotone" dataKey="profit" stroke="hsl(var(--chart-2))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
