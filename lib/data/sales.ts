"use client"

import { useState, useEffect, useCallback } from "react"
import { v4 as uuidv4 } from "uuid"
import type { Sale } from "@/lib/types"
import { db } from "@/lib/storage/indexeddb"

const SALE_STORE = "sales"

export function useSales() {
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSales = async () => {
      try {
        setLoading(true)
        setError(null)
        const allSales = await db.getAllFromStore<Sale>(SALE_STORE)
        setSales(allSales)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch sales")
      } finally {
        setLoading(false)
      }
    }
    fetchSales()
  }, [])

  const addSale = useCallback(
    async (sale: Omit<Sale, "id" | "createdAt" | "updatedAt" | "status">) => {
      try {
        setError(null)
        const newSale: Sale = {
          ...sale,
          id: uuidv4(),
          status: "completed",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        await db.addToStore(SALE_STORE, newSale)
        setSales((prev) => [...prev, newSale])
        return newSale
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add sale")
        throw err
      }
    },
    [],
  )

  const updateSale = useCallback(
    async (id: string, updates: Partial<Sale>) => {
      try {
        setError(null)
        const sale = sales.find((s) => s.id === id)
        if (!sale) throw new Error("Sale not found")

        const updatedSale = { ...sale, ...updates, updatedAt: Date.now() }
        await db.updateInStore(SALE_STORE, updatedSale)
        setSales((prev) => prev.map((s) => (s.id === id ? updatedSale : s)))
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update sale")
        throw err
      }
    },
    [sales],
  )

  const deleteSale = useCallback(
    async (id: string) => {
      try {
        setError(null)
        await db.deleteFromStore(SALE_STORE, id)
        setSales((prev) => prev.filter((s) => s.id !== id))
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete sale")
        throw err
      }
    },
    [],
  )

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const allSales = await db.getAllFromStore<Sale>(SALE_STORE)
      setSales(allSales)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh")
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    sales,
    loading,
    error,
    addSale,
    updateSale,
    deleteSale,
    refresh,
  }
}
