"use client"

import { useEffect, useState } from "react"
import { db } from "@/lib/storage/indexeddb"
import type { ProSettings, CoachCard, FraudSignal } from "@/lib/types"

export function useProSettings() {
  const [settings, setSettings] = useState<ProSettings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const stored = await db.get("pro_settings")
        if (stored) {
          setSettings(stored)
        } else {
          const defaultSettings: ProSettings = {
            cachePrompts: true,
            coachTone: "formal",
            insightFrequency: "real-time",
            enableFraudDetection: true,
            enableForecasting: true,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }
          setSettings(defaultSettings)
        }
      } catch (error) {
        console.error("[v0] Error loading pro settings:", error)
      } finally {
        setLoading(false)
      }
    }

    loadSettings()
  }, [])

  const updateSettings = async (newSettings: Partial<ProSettings>) => {
    try {
      const updated = { ...settings, ...newSettings, updatedAt: Date.now() } as ProSettings
      await db.set("pro_settings", updated)
      setSettings(updated)
      return updated
    } catch (error) {
      console.error("[v0] Error updating pro settings:", error)
      throw error
    }
  }

  const setApiKey = async (apiKey: string) => {
    return updateSettings({ geminiApiKey: apiKey })
  }

  return { settings, loading, updateSettings, setApiKey }
}

export function useCoachCards() {
  const [cards, setCards] = useState<CoachCard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadCards = async () => {
      try {
        const stored = (await db.get("coach_cards")) || []
        setCards(stored.filter((c: CoachCard) => !c.isDismissed))
      } catch (error) {
        console.error("[v0] Error loading coach cards:", error)
      } finally {
        setLoading(false)
      }
    }

    loadCards()
  }, [])

  const addCard = async (card: Omit<CoachCard, "id" | "generatedAt">) => {
    try {
      const newCard: CoachCard = {
        ...card,
        id: `card_${Date.now()}`,
        generatedAt: Date.now(),
      }
      const stored = (await db.get("coach_cards")) || []
      const updated = [...stored, newCard]
      await db.set("coach_cards", updated)
      setCards(updated.filter((c: CoachCard) => !c.isDismissed))
      return newCard
    } catch (error) {
      console.error("[v0] Error adding coach card:", error)
      throw error
    }
  }

  const dismissCard = async (cardId: string) => {
    try {
      const stored = (await db.get("coach_cards")) || []
      const updated = stored.map((c: CoachCard) => (c.id === cardId ? { ...c, isDismissed: true } : c))
      await db.set("coach_cards", updated)
      setCards(updated.filter((c: CoachCard) => !c.isDismissed))
    } catch (error) {
      console.error("[v0] Error dismissing card:", error)
      throw error
    }
  }

  return { cards, loading, addCard, dismissCard }
}

export function useFraudSignals() {
  const [signals, setSignals] = useState<FraudSignal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSignals = async () => {
      try {
        const stored = (await db.get("fraud_signals")) || []
        setSignals(stored)
      } catch (error) {
        console.error("[v0] Error loading fraud signals:", error)
      } finally {
        setLoading(false)
      }
    }

    loadSignals()
  }, [])

  const addSignal = async (signal: Omit<FraudSignal, "id" | "detectedAt">) => {
    try {
      const newSignal: FraudSignal = {
        ...signal,
        id: `fraud_${Date.now()}`,
        detectedAt: Date.now(),
      }
      const stored = (await db.get("fraud_signals")) || []
      const updated = [...stored, newSignal]
      await db.set("fraud_signals", updated)
      setSignals(updated)
      return newSignal
    } catch (error) {
      console.error("[v0] Error adding fraud signal:", error)
      throw error
    }
  }

  return { signals, loading, addSignal }
}
