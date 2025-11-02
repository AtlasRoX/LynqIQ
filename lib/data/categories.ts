"use client";

import { useState, useEffect, useCallback } from "react";
import type { Category } from "@/lib/types";
import { getAllFromStore, addToStore, TABLE_NAMES } from "@/lib/supabase/db";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const allCategories = await getAllFromStore<Category>(TABLE_NAMES.CATEGORIES);
      setCategories(allCategories);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const addCategory = useCallback(
    async (category: Omit<Category, "id">) => {
      try {
        setError(null);
        await addToStore(TABLE_NAMES.CATEGORIES, category);
        fetchCategories(); // Refresh the list
        return category as Category;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add category");
        throw err;
      }
    },
    [fetchCategories]
  );

  return {
    categories,
    loading,
    error,
    addCategory,
    refresh: fetchCategories,
  };
}
