"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { getSupabaseClient } from "@/lib/supabase-client"

export default function HomePage() {
  const router = useRouter()
  const supabase = getSupabaseClient()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session) {
        setIsAuthenticated(true)
      }
      setLoading(false)
    }

    checkAuth()
  }, [supabase])

  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="glass border-b sticky top-0 z-50">
        <div className="flex items-center justify-between p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 md:w-10 h-8 md:h-10 rounded-lg bg-primary/20 border border-primary/50 flex items-center justify-center flex-shrink-0">
              <span className="text-sm md:text-lg font-bold text-primary">LQ</span>
            </div>
            <h1 className="text-lg md:text-2xl font-bold text-foreground">LynqIQ</h1>
          </div>

          <nav className="flex items-center gap-2 md:gap-4 lg:gap-8">
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-foreground hover:text-primary transition text-sm md:text-base hidden sm:inline"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => router.push("/dashboard")}
                  className="px-3 md:px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-sm md:text-base hover:bg-primary/90 transition"
                >
                  Go In
                </button>
              </>
            ) : (
              <Link
                href="/auth/login"
                className="px-3 md:px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-sm md:text-base hover:bg-primary/90 transition"
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-4 md:px-6 lg:px-8 py-12 md:py-20 lg:py-32 max-w-7xl mx-auto w-full">
        <div className="text-center space-y-4 md:space-y-6">
          <div className="space-y-2 md:space-y-4">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground text-balance">
              Your Smart Business Mirror
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto text-balance px-2">
              Privacy-first business analytics and AI coaching for online sellers. Keep your data secure while gaining
              powerful insights.
            </p>
          </div>

          <div className="pt-4 md:pt-8">
            {!isAuthenticated && (
              <Link
                href="/auth/login"
                className="inline-block px-6 md:px-8 py-2 md:py-3 rounded-lg bg-primary text-primary-foreground font-medium text-sm md:text-base hover:bg-primary/90 transition"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 md:py-8 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center text-xs md:text-sm text-muted-foreground">
          <p>&copy; 2025 LynqIQ. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}
