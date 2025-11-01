"use client"

import { getSupabaseClient } from "@/lib/supabase-client"
import { getStore } from "@/lib/storage/indexeddb"
import type { Product, Sale, Customer, Cost } from "@/lib/types"

interface SyncState {
  lastSync: number
  syncing: boolean
  error: string | null
}

class SupabaseSync {
  private syncState: SyncState = {
    lastSync: 0,
    syncing: false,
    error: null,
  }

  private supabase = getSupabaseClient()
  private store = getStore()

  async initSync(): Promise<void> {
    try {
      const {
        data: { session },
      } = await this.supabase.auth.getSession()

      if (!session) return

      // Load sync state from storage
      const state = await this.store.get("sync-state")
      if (state) {
        this.syncState = state
      }
    } catch (error) {
      console.error("Sync init error:", error)
    }
  }

  async syncProducts(products: Product[]): Promise<void> {
    if (!products.length) return

    try {
      this.syncState.syncing = true

      const {
        data: { session },
      } = await this.supabase.auth.getSession()
      if (!session) return

      // Upsert products to Supabase
      const { error } = await this.supabase.from("products").upsert(
        products.map((p) => ({
          id: p.id,
          user_id: session.user.id,
          name: p.name,
          sku: p.sku,
          cost: p.cost,
          price: p.price,
          category: p.category,
          description: p.description,
          image_url: p.imageUrl,
          created_at: new Date(p.createdAt),
          updated_at: new Date(p.updatedAt),
        })),
        { onConflict: "id" },
      )

      if (error) throw error

      this.syncState.lastSync = Date.now()
      this.syncState.error = null
    } catch (error) {
      this.syncState.error = error instanceof Error ? error.message : "Sync error"
    } finally {
      this.syncState.syncing = false
      await this.store.set("sync-state", this.syncState)
    }
  }

  async syncSales(sales: Sale[]): Promise<void> {
    if (!sales.length) return

    try {
      this.syncState.syncing = true

      const {
        data: { session },
      } = await this.supabase.auth.getSession()
      if (!session) return

      const { error } = await this.supabase.from("sales").upsert(
        sales.map((s) => ({
          id: s.id,
          user_id: session.user.id,
          customer_id: s.customerId,
          product_id: s.productId,
          quantity: s.quantity,
          unit_price: s.unitPrice,
          total_amount: s.totalAmount,
          notes: s.notes,
          sale_date: new Date(s.saleDate),
          created_at: new Date(s.createdAt),
          updated_at: new Date(s.updatedAt),
        })),
        { onConflict: "id" },
      )

      if (error) throw error

      this.syncState.lastSync = Date.now()
      this.syncState.error = null
    } catch (error) {
      this.syncState.error = error instanceof Error ? error.message : "Sync error"
    } finally {
      this.syncState.syncing = false
      await this.store.set("sync-state", this.syncState)
    }
  }

  async syncCustomers(customers: Customer[]): Promise<void> {
    if (!customers.length) return

    try {
      this.syncState.syncing = true

      const {
        data: { session },
      } = await this.supabase.auth.getSession()
      if (!session) return

      const { error } = await this.supabase.from("customers").upsert(
        customers.map((c) => ({
          id: c.id,
          user_id: session.user.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          company: c.company,
          city: c.city,
          country: c.country,
          total_spent: c.totalSpent,
          total_orders: c.totalOrders,
          last_purchase_date: c.lastPurchaseDate ? new Date(c.lastPurchaseDate) : null,
          created_at: new Date(c.createdAt),
          updated_at: new Date(c.updatedAt),
        })),
        { onConflict: "id" },
      )

      if (error) throw error

      this.syncState.lastSync = Date.now()
      this.syncState.error = null
    } catch (error) {
      this.syncState.error = error instanceof Error ? error.message : "Sync error"
    } finally {
      this.syncState.syncing = false
      await this.store.set("sync-state", this.syncState)
    }
  }

  async syncCosts(costs: Cost[]): Promise<void> {
    if (!costs.length) return

    try {
      this.syncState.syncing = true

      const {
        data: { session },
      } = await this.supabase.auth.getSession()
      if (!session) return

      const { error } = await this.supabase.from("costs").upsert(
        costs.map((c) => ({
          id: c.id,
          user_id: session.user.id,
          category: c.category,
          amount: c.amount,
          description: c.description,
          date: new Date(c.date),
          created_at: new Date(c.createdAt),
          updated_at: new Date(c.updatedAt),
        })),
        { onConflict: "id" },
      )

      if (error) throw error

      this.syncState.lastSync = Date.now()
      this.syncState.error = null
    } catch (error) {
      this.syncState.error = error instanceof Error ? error.message : "Sync error"
    } finally {
      this.syncState.syncing = false
      await this.store.set("sync-state", this.syncState)
    }
  }

  getSyncState(): SyncState {
    return this.syncState
  }
}

let syncInstance: SupabaseSync | null = null

export function getSyncEngine(): SupabaseSync {
  if (!syncInstance) {
    syncInstance = new SupabaseSync()
  }
  return syncInstance
}
