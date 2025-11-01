"use client"

import type { Product } from "@/lib/types"

interface ProductTableProps {
  products: Product[]
  loading: boolean
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export default function ProductTable({ products, loading, onEdit, onDelete }: ProductTableProps) {
  if (loading) {
    return <div className="glass p-8 text-center text-muted-foreground">Loading products...</div>
  }

  if (products.length === 0) {
    return (
      <div className="glass p-8 text-center text-muted-foreground">
        No products yet. Create your first product to get started.
      </div>
    )
  }

  return (
    <div className="glass overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">SKU</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Category</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Cost</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Price</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Margin</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b border-border hover:bg-card/40 transition">
              <td className="px-6 py-4 text-sm text-foreground font-medium">{product.name}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">{product.sku}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">{product.category}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">${product.cost.toFixed(2)}</td>
              <td className="px-6 py-4 text-sm text-muted-foreground">${product.price.toFixed(2)}</td>
              <td className="px-6 py-4 text-sm text-accent font-medium">
                {(((product.price - product.cost) / product.price) * 100) | 0}%
              </td>
              <td className="px-6 py-4 text-sm flex gap-2">
                <button onClick={() => onEdit(product.id)} className="text-primary hover:text-primary/80 font-medium">
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this product?")) {
                      onDelete(product.id)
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
