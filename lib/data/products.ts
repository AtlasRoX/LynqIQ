"use client"

import { useState, useEffect, useCallback } from "react"
import { v4 as uuidv4 } from "uuid"
import type { Product, AnomalyAlert } from "@/lib/types"
import { getAllFromStore, addToStore, updateInStore, deleteFromStore, TABLE_NAMES } from "@/lib/supabase/db"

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
        const allProducts = await getAllFromStore<Product>(TABLE_NAMES.PRODUCTS);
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
        setError(null);
        const newProduct: Omit<Product, "id"> = {
          ...product,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await addToStore(TABLE_NAMES.PRODUCTS, newProduct);
        refresh();
        return newProduct as Product;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add product");
        throw err;
      }
    },
    [],
  );

  const updateProduct = useCallback(
    async (id: string, updates: Partial<Product>) => {
      try {
        setError(null);
        const product = products.find((p) => p.id === id);
        if (!product) throw new Error("Product not found");

        if (updates.cost && updates.cost > product.cost) {
            const newAnomaly: Omit<AnomalyAlert, "id"> = {
                type: "increasing_cost",
                productId: product.id,
                severity: "medium",
                message: `The cost of "${product.name}" has increased from ৳{product.cost} to ৳{updates.cost}`,
                data: { productId: product.id, oldCost: product.cost, newCost: updates.cost },
                createdAt: Date.now(),
            };
            await addToStore(TABLE_NAMES.ANOMALIES, newAnomaly);
        }

        const updatedProduct = { ...product, ...updates, updatedAt: Date.now() };
        await updateInStore(TABLE_NAMES.PRODUCTS, updatedProduct);
        setProducts((prev) => prev.map((p) => (p.id === id ? updatedProduct : p)));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update product");
        throw err;
      }
    },
    [products],
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      try {
        setError(null);
        await deleteFromStore(TABLE_NAMES.PRODUCTS, id);
        setProducts((prev) => prev.filter((p) => p.id !== id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete product");
        throw err;
      }
    },
    [],
  );

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const allProducts = await getAllFromStore<Product>(TABLE_NAMES.PRODUCTS);
      setProducts(allProducts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh");
    } finally {
      setLoading(false);
    }
  }, []);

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
