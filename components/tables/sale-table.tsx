"use client"

import type { Sale, Customer, Product } from "@/lib/types"

interface SaleTableProps {
  sales: Sale[]
  customers: Customer[]
  products: Product[]
  loading: boolean
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export default function SaleTable({ sales, customers, products, loading, onEdit, onDelete }: SaleTableProps) {
  if (loading) {
    return <div className="glass p-8 text-center text-muted-foreground">Loading sales...</div>
  }

  if (sales.length === 0) {
    return (
      <div className="glass p-8 text-center text-muted-foreground">
        No sales recorded yet. Record your first sale to get started.
      </div>
    )
  }

  return (
    <div className="glass overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Customer</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Product</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Qty</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Unit Price</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Total</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Date</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((sale) => {
            const customer = customers.find((c) => c.id === sale.customerId)
            const product = products.find((p) => p.id === sale.productId)

            return (
              <tr key={sale.id} className="border-b border-border hover:bg-card/40 transition">
                <td className="px-6 py-4 text-sm text-foreground font-medium">{customer?.name || "-"}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{product?.name || "-"}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{sale.quantity}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">${sale.unitPrice.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-accent font-medium">${sale.totalAmount.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {new Date(sale.saleDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm flex gap-2">
                  <button onClick={() => onEdit(sale.id)} className="text-primary hover:text-primary/80 font-medium">
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Delete this sale?")) {
                        onDelete(sale.id)
                      }
                    }}
                    className="text-destructive hover:text-destructive/80 font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
