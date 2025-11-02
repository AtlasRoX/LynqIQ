"use client";

import { useState, useEffect, useCallback } from "react";
import type { Sale } from "@/lib/types";
import { getAllFromStore, addToStore, updateInStore, deleteFromStore, TABLE_NAMES } from "@/lib/supabase/db";

export function useSales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSales = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const allSales = await getAllFromStore<Sale>(TABLE_NAMES.SALES);
      setSales(allSales);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch sales");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  const addSale = useCallback(
    async (sale: Omit<Sale, "id" | "createdAt" | "updatedAt" | "status">) => {
      try {
        setError(null);
        const newSale: Omit<Sale, "id"> = {
          ...sale,
          status: "completed",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await addToStore(TABLE_NAMES.SALES, newSale);
        fetchSales(); // Refresh the list
        return newSale as Sale;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add sale");
        throw err;
      }
    },
    [fetchSales]
  );

  const updateSale = useCallback(
    async (id: string, updates: Partial<Sale>) => {
      try {
        setError(null);
        const sale = sales.find((s) => s.id === id);
        if (!sale) throw new Error("Sale not found");
        const updatedSale = { ...sale, ...updates, updatedAt: Date.now() };
        await updateInStore(TABLE_NAMES.SALES, updatedSale);
        setSales((prev) => prev.map((s) => (s.id === id ? updatedSale : s)));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update sale");
        throw err;
      }
    },
    [sales]
  );

  const deleteSale = useCallback(
    async (id: string) => {
      try {
        setError(null);
        await deleteFromStore(TABLE_NAMES.SALES, id);
        setSales((prev) => prev.filter((s) => s.id !== id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete sale");
        throw err;
      }
    },
    []
  );

  return {
    sales,
    loading,
    error,
    addSale,
    updateSale,
    deleteSale,
    refresh: fetchSales,
  };
}