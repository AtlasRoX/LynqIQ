"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import DashboardHeader from "@/components/dashboard/header"
import { useCustomers } from "@/lib/data/customers"
import CustomerForm from "@/components/forms/customer-form"
import CustomerTable from "@/components/tables/customer-table"
import { CSVUpload } from "@/components/csv-upload"
import { Button } from "@/components/ui/button"
import { exportToCSV } from "@/lib/utils/csv-export"

export default function CustomersPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const { customers, loading: customersLoading, deleteCustomer } = useCustomers()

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

  const exportCustomersToCSV = () => {
    exportToCSV("customers.csv", customers)
  }

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Customers</h1>
            <p className="text-muted-foreground">Manage your customer database</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={exportCustomersToCSV}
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
              {showForm ? "Cancel" : "Add Customer"}
            </Button>
          </div>
        </div>

        <CSVUpload />

        {/* Form */}
        {showForm && <CustomerForm onSuccess={() => setShowForm(false)} editingId={editingId} />}

        {/* Table */}
        <CustomerTable
          customers={customers}
          loading={customersLoading}
          onEdit={(id) => {
            setEditingId(id)
            setShowForm(true)
          }}
          onDelete={deleteCustomer}
        />
      </div>
    </main>
  )
}
