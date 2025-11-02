"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useCosts } from "@/lib/data/costs"
import type { Cost } from "@/lib/types"

interface CostFormProps {
  onSuccess: () => void
  editingId?: string | null
}

export default function CostForm({ onSuccess, editingId }: CostFormProps) {
  const { costs, addCost, updateCost } = useCosts()
  const [formData, setFormData] = useState({
    category: "operations" as const,
    amount: 0,
    description: "",
    date: new Date().toISOString().split("T")[0],
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (editingId) {
      const cost = costs.find((c) => c.id === editingId)
      if (cost) {
        setFormData({
          category: cost.category,
          amount: cost.amount,
          description: cost.description,
          date: new Date(cost.date).toISOString().split("T")[0],
        })
      }
    }
  }, [editingId, costs])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (editingId) {
        await updateCost(editingId, {
          category: formData.category,
          amount: formData.amount,
          description: formData.description,
          date: new Date(formData.date).getTime(),
        })
      } else {
        await addCost({
          category: formData.category,
          amount: formData.amount,
          description: formData.description,
          date: new Date(formData.date).getTime(),
        } as Omit<Cost, "id" | "createdAt" | "updatedAt">)
      }

      setFormData({
        category: "operations",
        amount: 0,
        description: "",
        date: new Date().toISOString().split("T")[0],
      })
      onSuccess()
    } catch (error) {
      console.error("[v0] Form submission error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass p-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Category*</label>
            <select
              required
              value={formData.category}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  category: e.target.value as "product" | "marketing" | "operations" | "other",
                })
              }
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="product">Product</option>
              <option value="marketing">Marketing</option>
              <option value="operations">Operations</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Amount (৳)*</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: Number.parseFloat(e.target.value) })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Date*</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-2">Description*</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Cost description..."
              rows={3}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-50"
        >
          {loading ? "Saving..." : editingId ? "Update Cost" : "Record Cost"}
        </button>
      </form>
    </div>
  )
}
