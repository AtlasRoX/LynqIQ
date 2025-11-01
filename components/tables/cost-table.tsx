"use client"

import type { Cost } from "@/lib/types"

interface CostTableProps {
  costs: Cost[]
  loading: boolean
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export default function CostTable({ costs, loading, onEdit, onDelete }: CostTableProps) {
  if (loading) {
    return <div className="glass p-8 text-center text-muted-foreground">Loading costs...</div>
  }

  if (costs.length === 0) {
    return (
      <div className="glass p-8 text-center text-muted-foreground">
        No costs recorded yet. Record your first cost to get started.
      </div>
    )
  }

  return (
    <div className="glass overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Date</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Category</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Description</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Amount</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {costs.map((cost) => (
            <tr key={cost.id} className="border-b border-border hover:bg-card/40 transition">
              <td className="px-6 py-4 text-sm text-muted-foreground">{new Date(cost.date).toLocaleDateString()}</td>
              <td className="px-6 py-4 text-sm text-foreground font-medium capitalize">{cost.category}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">{cost.description}</td>
              <td className="px-6 py-4 text-sm text-destructive font-medium">${cost.amount.toFixed(2)}</td>
              <td className="px-6 py-4 text-sm flex gap-2">
                <button onClick={() => onEdit(cost.id)} className="text-primary hover:text-primary/80 font-medium">
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this cost?")) {
                      onDelete(cost.id)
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
