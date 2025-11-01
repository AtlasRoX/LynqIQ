"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import DashboardHeader from "@/components/dashboard/header"
import { CoachCards } from "@/components/dashboard/coach-cards"
import { FraudAlerts } from "@/components/dashboard/fraud-alerts"
import { BusinessQA } from "@/components/dashboard/business-qa"
import { ComparativeInsights } from "@/components/dashboard/comparative-insights"
import { useProSettings } from "@/lib/storage/pro-storage"
import { useProducts } from "@/lib/data/products"
import { useSales } from "@/lib/data/sales"
import { useCosts } from "@/lib/data/costs"
import { useMetrics } from "@/lib/data/metrics"
import { AlertCircle, Brain, BarChart3 } from "lucide-react"

export default function ProPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const { settings } = useProSettings()
  const { products } = useProducts()
  const { sales } = useSales()
  const { costs } = useCosts()
  const { metrics } = useMetrics()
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

  const businessContext = `
    Revenue: $${metrics?.totalRevenue.toFixed(2) || 0}
    Costs: $${metrics?.totalCosts.toFixed(2) || 0}
    Profit Margin: ${metrics?.profitMargin.toFixed(1) || 0}%
    ROI: ${metrics?.roi.toFixed(1) || 0}%
    Products: ${products?.length || 0}
    Sales: ${sales?.length || 0}
    Customers: ${metrics?.totalCustomers || 0}
    Average Order Value: $${metrics?.averageOrderValue.toFixed(2) || 0}
  `

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">Pro Coach Dashboard</h1>
          </div>
          <p className="text-muted-foreground">
            AI-powered business insights, forecasts, comparative analysis, and fraud detection
          </p>
        </div>

        {/* API Key Status Banner */}
        {!settings?.geminiApiKey && (
          <div className="glass p-6 border border-accent/30 bg-accent/5 rounded-lg flex items-start gap-4">
            <AlertCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-accent mb-2">Unlock Full Pro Features</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add your Gemini Pro API key to enable AI coaching, business Q&A, comparative analysis, and fraud
                detection. Get your free API key at Google AI Studio.
              </p>
              <a
                href="/dashboard/settings#pro-settings"
                className="inline-block px-4 py-2 rounded-lg bg-accent text-accent-foreground font-medium hover:bg-accent/90 transition text-sm"
              >
                Configure API Key
              </a>
            </div>
          </div>
        )}

        {/* Fraud & Leakage Detection */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-destructive" />
            <h2 className="text-xl font-semibold text-foreground">Fraud & Leakage Detection</h2>
          </div>
          <FraudAlerts />
        </section>

        {/* Comparative Analytics */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-chart-1" />
            <h2 className="text-xl font-semibold text-foreground">Comparative Analytics</h2>
          </div>
          <ComparativeInsights />
        </section>

        {/* AI Coach Insights */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">AI Coach Insights</h2>
          </div>
          <CoachCards />
        </section>

        {/* Business Q&A */}
        <section>
          <BusinessQA businessContext={businessContext} />
        </section>

        {/* Feature Status */}
        <section className="glass p-6 rounded-lg border border-border/50">
          <h3 className="font-semibold text-foreground mb-4">Pro Features Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-2 h-2 rounded-full mt-1.5 ${settings?.enableFraudDetection ? "bg-accent" : "bg-muted-foreground"}`}
              />
              <div>
                <p className="text-sm font-medium text-foreground">Fraud Detection</p>
                <p className="text-xs text-muted-foreground">
                  {settings?.enableFraudDetection ? "Enabled" : "Disabled"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div
                className={`w-2 h-2 rounded-full mt-1.5 ${settings?.enableForecasting ? "bg-accent" : "bg-muted-foreground"}`}
              />
              <div>
                <p className="text-sm font-medium text-foreground">AI Forecasting</p>
                <p className="text-xs text-muted-foreground">{settings?.enableForecasting ? "Enabled" : "Disabled"}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div
                className={`w-2 h-2 rounded-full mt-1.5 ${settings?.cachePrompts ? "bg-accent" : "bg-muted-foreground"}`}
              />
              <div>
                <p className="text-sm font-medium text-foreground">Prompt Caching</p>
                <p className="text-xs text-muted-foreground">{settings?.cachePrompts ? "Enabled" : "Disabled"}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div
                className={`w-2 h-2 rounded-full mt-1.5 ${settings?.geminiApiKey ? "bg-accent" : "bg-muted-foreground"}`}
              />
              <div>
                <p className="text-sm font-medium text-foreground">API Key</p>
                <p className="text-xs text-muted-foreground">
                  {settings?.geminiApiKey ? "Configured" : "Not configured"}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
