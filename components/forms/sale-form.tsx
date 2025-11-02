"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useSales } from "@/lib/data/sales"
import type { Sale, Customer, Product } from "@/lib/types"

interface SaleFormProps {
  onSuccess: () => void
  editingId?: string | null
  customers: Customer[]
  products: Product[]
}

export default function SaleForm({ onSuccess, editingId, customers, products }: SaleFormProps) {
  const { sales, addSale, updateSale } = useSales()
  const [formData, setFormData] = useState({
    customerId: "",
    productId: "",
    quantity: 1,
    unitPrice: 0,
    status: "completed" as Sale['status'],
    notes: "",
    saleDate: new Date().toISOString().split("T")[0],
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (editingId) {
      const sale = sales.find((s) => s.id === editingId)
      if (sale) {
        setFormData({
          customerId: sale.customerId,
          productId: sale.productId,
          quantity: sale.quantity,
          unitPrice: sale.unitPrice,
          status: sale.status,
          notes: sale.notes || "",
          saleDate: new Date(sale.saleDate).toISOString().split("T")[0],
        })
      }
    }
  }, [editingId, sales])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const totalAmount = formData.quantity * formData.unitPrice

      if (editingId) {
        await updateSale(editingId, {
          customerId: formData.customerId,
          productId: formData.productId,
          quantity: formData.quantity,
          unitPrice: formData.unitPrice,
          totalAmount,
          status: formData.status,
          notes: formData.notes,
          saleDate: new Date(formData.saleDate).getTime(),
        })
      } else {
        await addSale({
          customerId: formData.customerId,
          productId: formData.productId,
          quantity: formData.quantity,
          unitPrice: formData.unitPrice,
          totalAmount,
          status: formData.status,
          notes: formData.notes,
          saleDate: new Date(formData.saleDate).getTime(),
        } as Omit<Sale, "id" | "createdAt" | "updatedAt">)
      }

      setFormData({
        customerId: "",
        productId: "",
        quantity: 1,
        unitPrice: 0,
        status: "completed",
        notes: "",
        saleDate: new Date().toISOString().split("T")[0],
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
            <label className="block text-sm font-medium text-foreground mb-2">Customer*</label>
            <select
              required
              value={formData.customerId}
              onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Select customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Product*</label>
            <select
              required
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Select product...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (৳{p.price})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Quantity*</label>
            <input
              type="number"
              required
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: Number.parseInt(e.target.value) })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Unit Price (৳)*</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.unitPrice}
              onChange={(e) => setFormData({ ...formData, unitPrice: Number.parseFloat(e.target.value) })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Status*</label>
            <select
              required
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as Sale['status'] })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="completed">Completed</option>
              <option value="returned">Returned</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Sale Date*</label>
            <input
              type="date"
              required
              value={formData.saleDate}
              onChange={(e) => setFormData({ ...formData, saleDate: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Total</label>
            <input
              type="text"
              disabled
              value={`৳${(formData.quantity * formData.unitPrice).toFixed(2)}`}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground disabled:opacity-50"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Sale notes..."
              rows={2}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-50"
        >
          {loading ? "Saving..." : editingId ? "Update Sale" : "Record Sale"}
        </button>
      </form>
    </div>
  )
}
