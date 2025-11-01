"use client"

import type { Customer } from "@/lib/types"
import { useStorage } from "@/lib/storage/hooks"
import { useCallback, useState } from "react"

const CUSTOMERS_KEY = "lynqiq-customers"

export function useCustomers() {
  const {
    value: customers,
    setValue: setCustomers,
    loading,
  } = useStorage<Customer[]>(CUSTOMERS_KEY, [], {
    encrypt: true,
  })
  const [error, setError] = useState<string | null>(null)

  const addCustomer = useCallback(
    async (customer: Omit<Customer, "id" | "createdAt" | "updatedAt">) => {
      try {
        setError(null)
        const newCustomer: Customer = {
          ...customer,
          id: `customer_${Date.now()}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        await setCustomers([...customers, newCustomer])
        return newCustomer
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add customer")
        throw err
      }
    },
    [customers, setCustomers],
  )

  const updateCustomer = useCallback(
    async (id: string, updates: Partial<Customer>) => {
      try {
        setError(null)
        const updated = customers.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c))
        await setCustomers(updated)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update customer")
        throw err
      }
    },
    [customers, setCustomers],
  )

  const deleteCustomer = useCallback(
    async (id: string) => {
      try {
        setError(null)
        await setCustomers(customers.filter((c) => c.id !== id))
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete customer")
        throw err
      }
    },
    [customers, setCustomers],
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
    customers,
    loading,
    error,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    refresh,
  }
}
