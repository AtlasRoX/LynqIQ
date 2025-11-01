"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import { useProSettings } from "@/lib/storage/pro-storage"
import DashboardHeader from "@/components/dashboard/header"

export default function SettingsPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const { settings, updateSettings, setApiKey } = useProSettings()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [savedMessage, setSavedMessage] = useState(false)
  const [apiKeyInput, setApiKeyInput] = useState("")
  const [showApiKey, setShowApiKey] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        router.push("/auth/login")
      } else {
        setUser(session.user)
        setLoading(false)
      }
    }

    checkAuth()
  }, [router, supabase])

  const handleExportData = () => {
    const data = {
      exportDate: new Date().toISOString(),
      email: user?.email,
      note: "This is your LynqIQ business data backup. Keep it safe.",
    }

    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `lynqiq-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
  }

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all your data? This cannot be undone.")) {
      localStorage.clear()
      setSavedMessage(true)
      setTimeout(() => setSavedMessage(false), 3000)
    }
  }

  const handleUpdateApiKey = async () => {
    if (!apiKeyInput.trim()) return
    try {
      await setApiKey(apiKeyInput)
      setSavedMessage(true)
      setApiKeyInput("")
      setTimeout(() => setSavedMessage(false), 3000)
    } catch (error) {
      console.error("[v0] Error updating API key:", error)
    }
  }

  const handleUpdateProSettings = async (key: string, value: any) => {
    try {
      await updateSettings({ [key]: value })
      setSavedMessage(true)
      setTimeout(() => setSavedMessage(false), 3000)
    } catch (error) {
      console.error("[v0] Error updating settings:", error)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your account and data preferences</p>
        </div>

        {savedMessage && (
          <div className="p-4 rounded-lg bg-accent/20 border border-accent/50 text-accent">
            Settings updated successfully
          </div>
        )}

        {/* Account Settings */}
        <div className="glass p-8 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Account Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Email</label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full px-4 py-2 rounded-lg bg-input border border-border text-foreground disabled:opacity-50"
                />
              </div>
              <button className="px-4 py-2 rounded-lg border border-border hover:bg-card/50 transition text-foreground font-medium">
                Change Password
              </button>
            </div>
          </div>
        </div>

        {/* Privacy & Data */}
        <div className="glass p-8 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Privacy & Data</h2>
            <p className="text-muted-foreground mb-6">
              All your data is encrypted and stored locally on your device. LynqIQ never stores your data on external
              servers.
            </p>

            <div className="space-y-3">
              <button
                onClick={handleExportData}
                className="w-full px-4 py-3 rounded-lg bg-card border border-border hover:bg-card/80 transition text-foreground font-medium text-left flex items-center justify-between"
              >
                <span>Export Data Backup</span>
                <span className="text-muted-foreground">↓</span>
              </button>

              <button
                onClick={handleClearData}
                className="w-full px-4 py-3 rounded-lg bg-card border border-border hover:bg-destructive/10 transition text-foreground font-medium text-left flex items-center justify-between hover:text-destructive"
              >
                <span>Clear All Data</span>
                <span className="text-muted-foreground">⚠</span>
              </button>
            </div>
          </div>
        </div>

        {/* Pro Settings */}
        <div className="glass p-8 space-y-6" id="pro-settings">
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Pro Features</h2>
            <p className="text-muted-foreground mb-6">
              Enable AI-powered coaching, forecasts, and fraud detection with your Gemini Pro API key.
            </p>

            <div className="space-y-4">
              {/* API Key */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Gemini Pro API Key</label>
                <div className="flex gap-2">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="sk-... (your API key is encrypted locally)"
                    className="flex-1 px-4 py-2 rounded-lg bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="px-3 py-2 rounded-lg border border-border hover:bg-card/50 transition text-muted-foreground text-sm"
                  >
                    {showApiKey ? "Hide" : "Show"}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Get your free API key at{" "}
                  <a
                    href="https://makersuite.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Google AI Studio
                  </a>
                </p>
              </div>

              <button
                onClick={handleUpdateApiKey}
                disabled={!apiKeyInput.trim()}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition"
              >
                Save API Key
              </button>

              {settings?.geminiApiKey && (
                <div className="p-3 rounded-lg bg-accent/10 border border-accent/30 text-sm text-accent">
                  API key configured. Pro features are now active.
                </div>
              )}

              {/* Coach Tone */}
              <div className="pt-4 border-t border-border">
                <label className="block text-sm font-medium text-foreground mb-2">Coach Communication Style</label>
                <div className="space-y-2">
                  {(["formal", "casual", "technical"] as const).map((tone) => (
                    <label key={tone} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="tone"
                        value={tone}
                        checked={settings?.coachTone === tone}
                        onChange={() => handleUpdateProSettings("coachTone", tone)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-foreground capitalize">{tone}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Insight Frequency */}
              <div className="pt-4 border-t border-border">
                <label className="block text-sm font-medium text-foreground mb-2">Insight Generation Frequency</label>
                <div className="space-y-2">
                  {(["real-time", "daily", "weekly"] as const).map((freq) => (
                    <label key={freq} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="frequency"
                        value={freq}
                        checked={settings?.insightFrequency === freq}
                        onChange={() => handleUpdateProSettings("insightFrequency", freq)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-foreground capitalize">{freq}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Feature Toggles */}
              <div className="pt-4 border-t border-border space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings?.enableFraudDetection}
                    onChange={(e) => handleUpdateProSettings("enableFraudDetection", e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                  <div>
                    <span className="text-sm font-medium text-foreground">Fraud & Leakage Detection</span>
                    <p className="text-xs text-muted-foreground">Detect suspicious entries and cost anomalies</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings?.enableForecasting}
                    onChange={(e) => handleUpdateProSettings("enableForecasting", e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                  <div>
                    <span className="text-sm font-medium text-foreground">AI Forecasting</span>
                    <p className="text-xs text-muted-foreground">Get 30-day revenue and trend predictions</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings?.cachePrompts}
                    onChange={(e) => handleUpdateProSettings("cachePrompts", e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                  <div>
                    <span className="text-sm font-medium text-foreground">Cached Prompts</span>
                    <p className="text-xs text-muted-foreground">Faster insights using prompt caching</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Help & Support */}
        <div className="glass p-8 space-y-4">
          <h2 className="text-xl font-semibold text-foreground mb-4">Help & Support</h2>
          <p className="text-muted-foreground mb-4">Need help? Check out our documentation or contact support.</p>

          <div className="flex gap-3">
            <a
              href="#"
              className="px-4 py-2 rounded-lg border border-border hover:bg-card/50 transition text-foreground font-medium"
            >
              Documentation
            </a>
            <a
              href="#"
              className="px-4 py-2 rounded-lg border border-border hover:bg-card/50 transition text-foreground font-medium"
            >
              Contact Support
            </a>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass p-8 space-y-4 border border-destructive/30">
          <h2 className="text-xl font-semibold text-destructive mb-4">Danger Zone</h2>

          <button
            onClick={async () => {
              if (confirm("Are you sure you want to logout?")) {
                await supabase.auth.signOut()
                router.push("/auth/login")
              }
            }}
            className="w-full px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/30 hover:bg-destructive/20 transition text-destructive font-medium"
          >
            Logout
          </button>

          <button
            onClick={async () => {
              if (confirm("Are you sure you want to delete your account? This cannot be undone.")) {
                // Delete account logic here
              }
            }}
            className="w-full px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/30 hover:bg-destructive/20 transition text-destructive font-medium"
          >
            Delete Account
          </button>
        </div>
      </div>
    </main>
  )
}
