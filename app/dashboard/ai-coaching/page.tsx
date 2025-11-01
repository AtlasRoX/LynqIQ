"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import DashboardHeader from "@/components/dashboard/header"
import { useBusinessMetrics } from "@/lib/data/metrics"
import { generateBusinessCoaching, analyzeProductPerformance, analyzeCostManagement } from "@/lib/ai/coach"
import { useProducts } from "@/lib/data/products"
import { useSales } from "@/lib/data/sales"
import { useCosts } from "@/lib/data/costs"

export default function AICoachingPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [coaching, setCoaching] = useState<string>("")
  const [coachingLoading, setCoachingLoading] = useState(false)
  const [selectedTab, setSelectedTab] = useState<"overview" | "products" | "costs">("overview")

  const { metrics } = useBusinessMetrics()
  const { products } = useProducts()
  const { sales } = useSales()
  const { costs } = useCosts()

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

  const generateCoaching = async () => {
    if (!metrics) return

    setCoachingLoading(true)
    try {
      let result = ""

      if (selectedTab === "overview") {
        result = await generateBusinessCoaching(metrics)
      } else if (selectedTab === "products") {
        result = await analyzeProductPerformance(products, sales)
      } else {
        result = await analyzeCostManagement(costs, metrics.totalRevenue)
      }

      setCoaching(result)
    } catch (error) {
      console.error("[v0] Failed to generate coaching:", error)
      setCoaching("Failed to generate coaching recommendations. Please try again.")
    } finally {
      setCoachingLoading(false)
    }
  }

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

      <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">AI Business Coach</h1>
          <p className="text-muted-foreground">Get personalized recommendations powered by AI</p>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 flex-wrap">
          {["overview", "products", "costs"].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setSelectedTab(tab as "overview" | "products" | "costs")
                setCoaching("")
              }}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                selectedTab === tab
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border hover:bg-card/80"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="glass p-8 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">
              {selectedTab === "overview" && "Business Overview"}
              {selectedTab === "products" && "Product Analysis"}
              {selectedTab === "costs" && "Cost Management"}
            </h2>

            <p className="text-muted-foreground">
              {selectedTab === "overview" &&
                "Get AI-powered recommendations to improve your overall business performance."}
              {selectedTab === "products" &&
                "Analyze your product performance and get suggestions to maximize profitability."}
              {selectedTab === "costs" && "Review your cost structure and discover optimization opportunities."}
            </p>
          </div>

          <button
            onClick={generateCoaching}
            disabled={coachingLoading || !metrics}
            className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-50"
          >
            {coachingLoading ? "Generating recommendations..." : "Get Recommendations"}
          </button>

          {coaching && (
            <div className="p-6 rounded-lg bg-card/50 border border-border space-y-3">
              <h3 className="font-semibold text-foreground">Recommendations:</h3>
              <div className="text-foreground whitespace-pre-wrap leading-relaxed">{coaching}</div>
            </div>
          )}

          {!coaching && !coachingLoading && (
            <div className="p-6 rounded-lg bg-card/30 border border-border text-center text-muted-foreground">
              Click the button above to get personalized AI recommendations
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
