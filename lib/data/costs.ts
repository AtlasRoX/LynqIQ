"use client"

import type { Cost } from "@/lib/types"
import { useStorage } from "@/lib/storage/hooks"
import { useCallback, useState } from "react"

const COSTS_KEY = "lynqiq-costs"

export function useCosts() {
  const { value: costs, setValue: setCosts, loading } = useStorage<Cost[]>(COSTS_KEY, [], { encrypt: true })
  const [error, setError] = useState<string | null>(null)

  const addCost = useCallback(
    async (cost: Omit<Cost, "id" | "createdAt" | "updatedAt">) => {
      try {
        setError(null)
        const newCost: Cost = {
          ...cost,
          id: `cost_${Date.now()}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        await setCosts([...costs, newCost])
        return newCost
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add cost")
        throw err
      }
    },
    [costs, setCosts],
  )

  const updateCost = useCallback(
    async (id: string, updates: Partial<Cost>) => {
      try {
        setError(null)
        const updated = costs.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c))
        await setCosts(updated)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update cost")
        throw err
      }
    },
    [costs, setCosts],
  )

  const deleteCost = useCallback(
    async (id: string) => {
      try {
        setError(null)
        await setCosts(costs.filter((c) => c.id !== id))
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete cost")
        throw err
      }
    },
    [costs, setCosts],
  )

  const refresh = useCallback(async () => {
    try {
      setError(null)
      await new Promise((resolve) => setTimeout(resolve, 100))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh")
    }
  }, [])

  return {
    costs,
    loading,
    error,
    addCost,
    updateCost,
    deleteCost,
    refresh,
  }
}
