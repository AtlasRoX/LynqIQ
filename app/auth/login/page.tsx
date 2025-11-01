"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseClient } from "@/lib/supabase-client"
import { Copy, Check } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedPassword, setCopiedPassword] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push("/dashboard")
    }
  }

  const copyToClipboard = (text: string, type: "email" | "password") => {
    navigator.clipboard.writeText(text)
    if (type === "email") {
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2000)
    } else {
      setCopiedPassword(true)
      setTimeout(() => setCopiedPassword(false), 2000)
    }
  }

  const fillDemoCredentials = () => {
    setEmail("admin@lynqiq.com")
    setPassword("lynqiq123#")
  }

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 md:space-y-8 flex-1 flex flex-col justify-center">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">LynqIQ</h1>
          <p className="text-sm md:text-base text-muted-foreground">Smart Business Mirror</p>
        </div>

        {/* Login Card */}
        <div className="glass p-6 md:p-8 space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs md:text-sm font-medium text-foreground mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-3 md:px-4 py-2 text-sm rounded-lg bg-input border border-border text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs md:text-sm font-medium text-foreground mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3 md:px-4 py-2 text-sm rounded-lg bg-input border border-border text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs md:text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 text-sm md:text-base rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="space-y-3 border-t border-border/30 pt-6">
            <div className="text-xs md:text-sm font-medium text-foreground">Demo Credentials</div>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">Email</span>
                  <span className="text-sm font-mono text-foreground break-all">admin@lynqiq.com</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard("admin@lynqiq.com", "email")}
                  className="ml-2 p-2 hover:bg-background rounded transition flex-shrink-0"
                  title="Copy email"
                >
                  {copiedEmail ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">Password</span>
                  <span className="text-sm font-mono text-foreground">••••••••••••</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard("lynqiq123#", "password")}
                  className="ml-2 p-2 hover:bg-background rounded transition flex-shrink-0"
                  title="Copy password"
                >
                  {copiedPassword ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={fillDemoCredentials}
              className="w-full py-2 text-xs md:text-sm rounded-lg border border-primary/30 hover:bg-primary/5 transition text-foreground font-medium"
            >
              Auto-fill Demo Credentials
            </button>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 pb-4 text-center">
        <p className="text-xs md:text-sm text-muted-foreground">
          Developed by <span className="font-semibold text-foreground">Team Algoverse</span>
        </p>
      </div>
    </main>
  )
}
