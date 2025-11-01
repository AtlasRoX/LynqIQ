"use client"

import type { Customer } from "@/lib/types"

interface CustomerTableProps {
  customers: Customer[]
  loading: boolean
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export default function CustomerTable({ customers, loading, onEdit, onDelete }: CustomerTableProps) {
  if (loading) {
    return <div className="glass p-8 text-center text-muted-foreground">Loading customers...</div>
  }

  if (customers.length === 0) {
    return (
      <div className="glass p-8 text-center text-muted-foreground">
        No customers yet. Add your first customer to get started.
      </div>
    )
  }

  return (
    <div className="glass overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Phone</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Company</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Total Spent</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Orders</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.id} className="border-b border-border hover:bg-card/40 transition">
              <td className="px-6 py-4 text-sm text-foreground font-medium">{customer.name}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">{customer.email}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">{customer.phone || "-"}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">{customer.company || "-"}</td>
              <td className="px-6 py-4 text-sm text-accent font-medium">${customer.totalSpent.toFixed(2)}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">{customer.totalOrders}</td>
              <td className="px-6 py-4 text-sm flex gap-2">
                <button onClick={() => onEdit(customer.id)} className="text-primary hover:text-primary/80 font-medium">
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this customer?")) {
                      onDelete(customer.id)
                    }
                  }}
                  className="text-destructive hover:text-destructive/80 font-medium"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
