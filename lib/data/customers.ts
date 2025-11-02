"use client";

import { useState, useEffect, useCallback } from "react";
import type { Customer } from "@/lib/types";
import { getAllFromStore, addToStore, updateInStore, deleteFromStore, TABLE_NAMES } from "@/lib/supabase/db";

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const allCustomers = await getAllFromStore<Customer>(TABLE_NAMES.CUSTOMERS);
      setCustomers(allCustomers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const addCustomer = useCallback(
    async (customer: Omit<Customer, "id" | "createdAt" | "updatedAt">) => {
      try {
        setError(null);
        const newCustomer: Omit<Customer, "id"> = {
          ...customer,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await addToStore(TABLE_NAMES.CUSTOMERS, newCustomer);
        fetchCustomers(); // Refresh the list
        return newCustomer as Customer;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add customer");
        throw err;
      }
    },
    [fetchCustomers]
  );

  const updateCustomer = useCallback(
    async (id: string, updates: Partial<Customer>) => {
      try {
        setError(null);
        const customer = customers.find((c) => c.id === id);
        if (!customer) throw new Error("Customer not found");
        const updatedCustomer = { ...customer, ...updates, updatedAt: Date.now() };
        await updateInStore(TABLE_NAMES.CUSTOMERS, updatedCustomer);
        setCustomers((prev) => prev.map((c) => (c.id === id ? updatedCustomer : c)));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update customer");
        throw err;
      }
    },
    [customers]
  );

  const deleteCustomer = useCallback(
    async (id: string) => {
      try {
        setError(null);
        await deleteFromStore(TABLE_NAMES.CUSTOMERS, id);
        setCustomers((prev) => prev.filter((c) => c.id !== id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete customer");
        throw err;
      }
    },
    []
  );

  return {
    customers,
    loading,
    error,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    refresh: fetchCustomers,
  };
}