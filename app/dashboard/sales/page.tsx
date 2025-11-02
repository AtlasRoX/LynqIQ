"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import DashboardHeader from "@/components/dashboard/header"
import { useSales } from "@/lib/data/sales"
import { useCustomers } from "@/lib/data/customers"
import { useProducts } from "@/lib/data/products"
import SaleForm from "@/components/forms/sale-form"
import SaleTable from "@/components/tables/sale-table"
import { CSVUpload } from "@/components/csv-upload"
import { Button } from "@/components/ui/button"
import { exportToCSV } from "@/lib/utils/csv-export"

export default function SalesPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const { sales, loading: salesLoading, deleteSale } = useSales()
  const { customers } = useCustomers()
  const { products } = useProducts()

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

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0)

  const exportSalesToCSV = () => {
    exportToCSV("sales.csv", sales)
  }

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Sales</h1>
            <p className="text-muted-foreground">Track your sales transactions</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={exportSalesToCSV}
              className="px-6 py-2 rounded-lg bg-secondary text-secondary-foreground font-medium hover:bg-secondary/90 transition"
            >
              Export
            </Button>
            <Button
              onClick={() => {
                setEditingId(null)
                setShowForm(!showForm)
              }}
              className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition"
            >
              {showForm ? "Cancel" : "Record Sale"}
            </Button>
          </div>
        </div>

        <CSVUpload />

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass p-4">
            <p className="text-sm text-muted-foreground mb-1">Total Sales</p>
            <p className="text-2xl font-bold text-foreground">{sales.length}</p>
          </div>
          <div className="glass p-4">
            <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
            <p className="text-2xl font-bold text-accent">৳{totalRevenue.toFixed(2)}</p>
          </div>
          <div className="glass p-4">
            <p className="text-sm text-muted-foreground mb-1">Average Order</p>
            <p className="text-2xl font-bold text-foreground">
              ৳{sales.length > 0 ? (totalRevenue / sales.length).toFixed(2) : "0.00"}
            </p>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <SaleForm
            onSuccess={() => setShowForm(false)}
            editingId={editingId}
            customers={customers}
            products={products}
          />
        )}

        {/* Table */}
        <SaleTable
          sales={sales}
          customers={customers}
          products={products}
          loading={salesLoading}
          onEdit={(id) => {
            setEditingId(id)
            setShowForm(true)
          }}
          onDelete={deleteSale}
        />
      </div>
    </main>
  )
}
