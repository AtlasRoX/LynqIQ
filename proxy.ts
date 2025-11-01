import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseServerClient } from "@/lib/supabase-server"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Public routes that don't require auth
  const publicRoutes = ["/", "/auth/login", "/auth/signup", "/auth/verify-email", "/auth/callback"]

  // Check if route is public
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  // Protected routes (dashboard and subpages)
  if (pathname.startsWith("/dashboard")) {
    try {
      const supabase = await getSupabaseServerClient()
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        // Redirect to login if not authenticated
        return NextResponse.redirect(new URL("/auth/login", request.url))
      }
    } catch (error) {
      // If there's an error checking auth, redirect to login
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
