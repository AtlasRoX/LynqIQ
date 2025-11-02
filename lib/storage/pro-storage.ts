"use client"

import { useEffect, useState } from "react"
import { get, set, addToStore, getAllFromStore, updateInStore, TABLE_NAMES } from "@/lib/supabase/db"
import type { ProSettings, CoachCard, FraudSignal } from "@/lib/types"

export function useProSettings() {
  const [settings, setSettings] = useState<ProSettings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const stored = await get(TABLE_NAMES.PRO_SETTINGS);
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
      await set(TABLE_NAMES.PRO_SETTINGS, updated);
      setSettings(updated)
      return updated
    } catch (error) {
      console.error("[v0] Error updating pro settings:", error)
      throw error
    }
  }

  return { settings, loading, updateSettings }
}

export function useCoachCards() {
  const [cards, setCards] = useState<CoachCard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadCards = async () => {
      try {
        const stored = (await getAllFromStore<CoachCard>(TABLE_NAMES.COACH_CARDS)) || [];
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
      const newCard: Omit<CoachCard, "id"> = {
        ...card,
        generatedAt: Date.now(),
      };
      await addToStore(TABLE_NAMES.COACH_CARDS, newCard);
      const stored = (await getAllFromStore<CoachCard>(TABLE_NAMES.COACH_CARDS)) || [];
      setCards(stored.filter((c: CoachCard) => !c.isDismissed));
      return newCard as CoachCard;
    } catch (error) {
      console.error("[v0] Error adding coach card:", error);
      throw error;
    }
  };

  const dismissCard = async (cardId: string) => {
    try {
      await updateInStore(TABLE_NAMES.COACH_CARDS, { id: cardId, isDismissed: true });
      const stored = (await getAllFromStore<CoachCard>(TABLE_NAMES.COACH_CARDS)) || [];
      setCards(stored.filter((c: CoachCard) => !c.isDismissed));
    } catch (error) {
      console.error("[v0] Error dismissing card:", error);
      throw error;
    }
  };

  return { cards, loading, addCard, dismissCard }
}

export function useFraudSignals() {
  const [signals, setSignals] = useState<FraudSignal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSignals = async () => {
      try {
        const stored = (await getAllFromStore<FraudSignal>(TABLE_NAMES.FRAUD_SIGNALS)) || [];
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
      const newSignal: Omit<FraudSignal, "id"> = {
        ...signal,
        detectedAt: Date.now(),
      };
      await addToStore(TABLE_NAMES.FRAUD_SIGNALS, newSignal);
      const stored = (await getAllFromStore<FraudSignal>(TABLE_NAMES.FRAUD_SIGNALS)) || [];
      setSignals(stored);
      return newSignal as FraudSignal;
    } catch (error) {
      console.error("[v0] Error adding fraud signal:", error);
      throw error;
    }
  };

  return { signals, loading, addSignal }
}
