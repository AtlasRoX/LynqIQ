"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useProducts } from "@/lib/data/products"
import { useCategories } from "@/lib/data/categories";
import type { Product } from "@/lib/types";

interface ProductFormProps {
  onSuccess: () => void;
  editingId?: string | null;
}

export default function ProductForm({ onSuccess, editingId }: ProductFormProps) {
  const { products, addProduct, updateProduct } = useProducts();
  const { categories, addCategory } = useCategories();
  const [newCategory, setNewCategory] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "Electronics",
    cost: 0,
    price: 0,
    description: "",
  })
  const [loading, setLoading] = useState(false);

  const handleNewCategory = async () => {
    if (newCategory.trim() !== "") {
      await addCategory({ name: newCategory.trim() });
      setNewCategory("");
    }
  };

  useEffect(() => {
    if (editingId) {
      const product = products.find((p) => p.id === editingId)
      if (product) {
        setFormData({
          name: product.name,
          sku: product.sku,
          category: product.category,
          cost: product.cost,
          price: product.price,
          description: product.description || "",
        })
      }
    }
  }, [editingId, products])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (editingId) {
        await updateProduct(editingId, formData)
      } else {
        await addProduct(formData as Omit<Product, "id" | "createdAt" | "updatedAt">)
      }
      setFormData({ name: "", sku: "", category: "Electronics", cost: 0, price: 0, description: "" })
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
            <label className="block text-sm font-medium text-foreground mb-2">Product Name*</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Laptop Stand"
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">SKU*</label>
            <input
              type="text"
              required
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              placeholder="e.g., LS-001"
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Category*</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Or Create New Category</label>
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onBlur={handleNewCategory}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleNewCategory();
                }
              }}
              placeholder="e.g., Home Goods"
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Cost per Unit (৳)*</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.cost}
              onChange={(e) => setFormData({ ...formData, cost: Number.parseFloat(e.target.value) })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Price (৳)*</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: Number.parseFloat(e.target.value) })}
              className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Product description..."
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
          {loading ? "Saving..." : editingId ? "Update Product" : "Add Product"}
        </button>
      </form>
    </div>
  )
}
