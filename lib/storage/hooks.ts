"use client"

import { useEffect, useState, useCallback } from "react"
import { getStore } from "./indexeddb"
import { generateEncryptionKey, importKey, exportKey } from "./encryption"

interface UseStorageOptions {
  encrypt?: boolean
}

export function useStorage<T>(key: string, initialValue: T, options: UseStorageOptions = {}) {
  const [value, setValue] = useState<T>(initialValue)
  const [loading, setLoading] = useState(true)
  const [encryptionKey, setEncryptionKey] = useState<CryptoKey | null>(null)

  // Initialize encryption key on mount
  useEffect(() => {
    const initEncryption = async () => {
      if (options.encrypt) {
        try {
          // Try to load existing key from localStorage
          const storedKey = localStorage.getItem("lynqiq-encryption-key")
          if (storedKey) {
            const key = await importKey(storedKey)
            setEncryptionKey(key)
          } else {
            // Generate new key and store it
            const newKey = await generateEncryptionKey()
            const exportedKey = await exportKey(newKey)
            localStorage.setItem("lynqiq-encryption-key", exportedKey)
            setEncryptionKey(newKey)
          }
        } catch (error) {
          console.error("[v0] Failed to initialize encryption key:", error)
        }
      }
    }

    initEncryption()
  }, [options.encrypt])

  // Load from IndexedDB on mount
  useEffect(() => {
    const loadValue = async () => {
      try {
        const store = getStore()
        await store.init()
        const storedValue = await store.get(key, {
          encrypt: options.encrypt,
          key: encryptionKey || undefined,
        })
        if (storedValue !== null) {
          setValue(storedValue)
        }
      } catch (error) {
        console.error(`[v0] Failed to load value for key "${key}":`, error)
      } finally {
        setLoading(false)
      }
    }

    if (!options.encrypt || encryptionKey) {
      loadValue()
    }
  }, [key, options.encrypt, encryptionKey])

  // Save to IndexedDB
  const saveValue = useCallback(
    async (newValue: T) => {
      try {
        setValue(newValue)
        const store = getStore()
        await store.init()
        await store.set(key, newValue, {
          encrypt: options.encrypt,
          key: encryptionKey || undefined,
        })
      } catch (error) {
        console.error(`[v0] Failed to save value for key "${key}":`, error)
      }
    },
    [key, options.encrypt, encryptionKey],
  )

  return { value, setValue: saveValue, loading }
}
