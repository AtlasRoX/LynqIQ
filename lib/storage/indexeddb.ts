import { encryptData, decryptData } from "./encryption"

export interface StorageOptions {
  encrypt?: boolean
  key?: CryptoKey
}

const DB_NAME = "lynqiq-db"
const DB_VERSION = 3 // Increment version to trigger onupgradeneeded

const STORE_NAMES = ["products", "customers", "sales", "costs", "key-value", "anomalies"]

class IndexedDBStore {
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        STORE_NAMES.forEach(name => {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: "id" })
          }
        })
      }
    })
  }

  private async getStore(storeName: string, mode: IDBTransactionMode): Promise<IDBObjectStore> {
    if (!this.db) await this.init()
    return this.db!.transaction(storeName, mode).objectStore(storeName)
  }

  async set(key: string, value: any, options: StorageOptions = {}): Promise<void> {
    const store = await this.getStore("key-value", "readwrite")
    let data = JSON.stringify(value)

    if (options.encrypt && options.key) {
      data = await encryptData(data, options.key)
    }

    return new Promise((resolve, reject) => {
      const request = store.put({ id: key, value: data, encrypted: options.encrypt || false, timestamp: Date.now() })
      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve()
    })
  }

  async get(key: string, options: StorageOptions = {}): Promise<any> {
    const store = await this.getStore("key-value", "readonly")
    return new Promise((resolve, reject) => {
      const request = store.get(key)
      request.onerror = () => reject(request.error)
      request.onsuccess = async () => {
        const result = request.result
        if (!result) {
          resolve(null)
          return
        }
        let data = result.value
        if (result.encrypted && options.key) {
          data = await decryptData(data, options.key)
        }
        resolve(JSON.parse(data))
      }
    })
  }

  async addToStore<T>(storeName: string, item: T): Promise<void> {
    const store = await this.getStore(storeName, "readwrite")
    return new Promise((resolve, reject) => {
      const request = store.add(item)
      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve()
    })
  }

  async updateInStore<T>(storeName: string, item: T): Promise<void> {
    const store = await this.getStore(storeName, "readwrite")
    return new Promise((resolve, reject) => {
      const request = store.put(item)
      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve()
    })
  }

  async deleteFromStore(storeName: string, id: string): Promise<void> {
    const store = await this.getStore(storeName, "readwrite")
    return new Promise((resolve, reject) => {
      const request = store.delete(id)
      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve()
    })
  }

  async getAllFromStore<T>(storeName: string): Promise<T[]> {
    const store = await this.getStore(storeName, "readonly")
    return new Promise((resolve, reject) => {
      const request = store.getAll()
      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
  }
}

// Singleton instance
let storeInstance: IndexedDBStore | null = null

export function getStore(): IndexedDBStore {
  if (!storeInstance) {
    storeInstance = new IndexedDBStore()
  }
  return storeInstance
}

export const db = getStore()
