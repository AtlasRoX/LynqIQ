"use client"

import { useState, useEffect, useCallback } from "react"
import { v4 as uuidv4 } from "uuid"
import type { Product, AnomalyAlert } from "@/lib/types"
import { db } from "@/lib/storage/indexeddb"

const PRODUCT_STORE = "products"

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError(null)
        const allProducts = await db.getAllFromStore<Product>(PRODUCT_STORE)
        setProducts(allProducts)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch products")
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  const addProduct = useCallback(
    async (product: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
      try {
        setError(null)
        const newProduct: Product = {
          ...product,
          id: uuidv4(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        await db.addToStore(PRODUCT_STORE, newProduct)
        setProducts((prev) => [...prev, newProduct])
        return newProduct
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add product")
        throw err
      }
    },
    [],
  )

  const updateProduct = useCallback(
    async (id: string, updates: Partial<Product>) => {
      try {
        setError(null)
        const product = products.find((p) => p.id === id)
        if (!product) throw new Error("Product not found")

        if (updates.cost && updates.cost > product.cost) {
            const newAnomaly: AnomalyAlert = {
                id: uuidv4(),
                type: "increasing_cost",
                productId: product.id,
                severity: "medium",
                message: `The cost of "${product.name}" has increased from $${product.cost} to $${updates.cost}`,
                data: { productId: product.id, oldCost: product.cost, newCost: updates.cost },
                createdAt: Date.now(),
            };
            await db.addToStore("anomalies", newAnomaly);
        }

        const updatedProduct = { ...product, ...updates, updatedAt: Date.now() }
        await db.updateInStore(PRODUCT_STORE, updatedProduct)
        setProducts((prev) => prev.map((p) => (p.id === id ? updatedProduct : p)))
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update product")
        throw err
      }
    },
    [products],
  )

  const deleteProduct = useCallback(
    async (id: string) => {
      try {
        setError(null)
        await db.deleteFromStore(PRODUCT_STORE, id)
        setProducts((prev) => prev.filter((p) => p.id !== id))
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete product")
        throw err
      }
    },
    [],
  )

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const allProducts = await db.getAllFromStore<Product>(PRODUCT_STORE)
      setProducts(allProducts)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh")
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    products,
    loading,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
    refresh,
  }
}
