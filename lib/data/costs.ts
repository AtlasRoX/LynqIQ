"use client";

import { useState, useEffect, useCallback } from "react";
import type { Cost } from "@/lib/types";
import { getAllFromStore, addToStore, updateInStore, deleteFromStore, TABLE_NAMES } from "@/lib/supabase/db";

export function useCosts() {
  const [costs, setCosts] = useState<Cost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const allCosts = await getAllFromStore<Cost>(TABLE_NAMES.COSTS);
      setCosts(allCosts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch costs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCosts();
  }, [fetchCosts]);

  const addCost = useCallback(
    async (cost: Omit<Cost, "id" | "createdAt" | "updatedAt">) => {
      try {
        setError(null);
        const newCost: Omit<Cost, "id"> = {
          ...cost,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await addToStore(TABLE_NAMES.COSTS, newCost);
        fetchCosts(); // Refresh the list
        return newCost as Cost;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add cost");
        throw err;
      }
    },
    [fetchCosts]
  );

  const updateCost = useCallback(
    async (id: string, updates: Partial<Cost>) => {
      try {
        setError(null);
        const cost = costs.find((c) => c.id === id);
        if (!cost) throw new Error("Cost not found");
        const updatedCost = { ...cost, ...updates, updatedAt: Date.now() };
        await updateInStore(TABLE_NAMES.COSTS, updatedCost);
        setCosts((prev) => prev.map((c) => (c.id === id ? updatedCost : c)));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update cost");
        throw err;
      }
    },
    [costs]
  );

  const deleteCost = useCallback(
    async (id: string) => {
      try {
        setError(null);
        await deleteFromStore(TABLE_NAMES.COSTS, id);
        setCosts((prev) => prev.filter((c) => c.id !== id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete cost");
        throw err;
      }
    },
    []
  );

  return {
    costs,
    loading,
    error,
    addCost,
    updateCost,
    deleteCost,
    refresh: fetchCosts,
  };
}