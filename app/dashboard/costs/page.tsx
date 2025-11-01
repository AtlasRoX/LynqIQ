"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import DashboardHeader from "@/components/dashboard/header"
import { useCosts } from "@/lib/data/costs"
import CostForm from "@/components/forms/cost-form"
import CostTable from "@/components/tables/cost-table"

export default function CostsPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const { costs, loading: costsLoading, deleteCost } = useCosts()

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

  const totalCosts = costs.reduce((sum, cost) => sum + cost.amount, 0)
  const costsByCategory = costs.reduce(
    (acc, cost) => {
      acc[cost.category] = (acc[cost.category] || 0) + cost.amount
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Costs</h1>
            <p className="text-muted-foreground">Track your business expenses</p>
          </div>
          <button
            onClick={() => {
              setEditingId(null)
              setShowForm(!showForm)
            }}
            className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition"
          >
            {showForm ? "Cancel" : "Record Cost"}
          </button>
        </div>

        {/* Stats */}
        <div className="glass p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Costs</p>
          <p className="text-2xl font-bold text-destructive">${totalCosts.toFixed(2)}</p>
        </div>

        {/* Category Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(costsByCategory).map(([category, amount]) => (
            <div key={category} className="glass p-4">
              <p className="text-sm text-muted-foreground mb-1 capitalize">{category}</p>
              <p className="text-2xl font-bold text-foreground">${amount.toFixed(2)}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        {showForm && <CostForm onSuccess={() => setShowForm(false)} editingId={editingId} />}

        {/* Table */}
        <CostTable
          costs={costs}
          loading={costsLoading}
          onEdit={(id) => {
            setEditingId(id)
            setShowForm(true)
          }}
          onDelete={deleteCost}
        />
      </div>
    </main>
  )
}
