// Simple encryption/decryption using Web Crypto API
// Note: This is a basic implementation. For production, consider using TweetNaCl.js or libsodium.js

export async function generateEncryptionKey(): Promise<CryptoKey> {
  return await crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: 256,
    },
    true,
    ["encrypt", "decrypt"],
  )
}

export async function encryptData(data: string, key: CryptoKey): Promise<string> {
  const encoder = new TextEncoder()
  const encodedData = encoder.encode(data)

  // Generate a random IV (initialization vector)
  const iv = crypto.getRandomValues(new Uint8Array(12))

  const encryptedData = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    encodedData,
  )

  // Combine IV and encrypted data
  const combined = new Uint8Array(iv.length + encryptedData.byteLength)
  combined.set(iv)
  combined.set(new Uint8Array(encryptedData), iv.length)

  // Convert to base64 for storage
  return btoa(String.fromCharCode.apply(null, Array.from(combined)))
}

export async function decryptData(encryptedData: string, key: CryptoKey): Promise<string> {
  // Convert from base64
  const binaryString = atob(encryptedData)
  const bytes = new Uint8Array(binaryString.length)
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }

  // Extract IV and encrypted data
  const iv = bytes.slice(0, 12)
  const encrypted = bytes.slice(12)

  const decryptedData = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    encrypted,
  )

  const decoder = new TextDecoder()
  return decoder.decode(decryptedData)
}

export async function exportKey(key: CryptoKey): Promise<string> {
  const exported = await crypto.subtle.exportKey("raw", key)
  const binaryString = String.fromCharCode.apply(null, Array.from(new Uint8Array(exported)))
  return btoa(binaryString)
}

export async function importKey(exportedKey: string): Promise<CryptoKey> {
  const binaryString = atob(exportedKey)
  const bytes = new Uint8Array(binaryString.length)
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }

  return await crypto.subtle.importKey("raw", bytes, { name: "AES-GCM" }, true, ["encrypt", "decrypt"])
}
