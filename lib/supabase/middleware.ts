import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // With Fluid compute, don't put this client in a global environment
  // variable. Always create a new one on each request.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // Do not run code between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getUser() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  // Check if we need auth for this path
  const pathname = request.nextUrl.pathname
  const isSafePath = pathname.startsWith('/auth') || 
                     pathname.startsWith('/login') || 
                     pathname.startsWith('/api') ||
                     pathname.startsWith('/_next') ||
                     pathname.includes('signout') ||
                     pathname.includes('.')

  const isProtectedPath = pathname.startsWith('/protected')
  const isPageRequest = request.headers.get('accept')?.includes('text/html')
  const isRSC = request.headers.get('next-router-state-tree') || request.headers.get('next-url')

  // Only proceed with auth check if it's a page request on a potentially sensitive path
  if (!isSafePath || isProtectedPath) {
    const { data: { user } } = await supabase.auth.getUser()

    // LOCK-IN logic for admin
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'XiomaCarlos@VillasXyo.com'
    if (user?.email === ADMIN_EMAIL && isPageRequest && !isRSC) {
      const isNavigatingToAdmin = pathname.startsWith('/admin')
      if (!isNavigatingToAdmin && !isSafePath) {
        const url = request.nextUrl.clone()
        url.pathname = '/admin'
        return NextResponse.redirect(url)
      }
    }

    // Protected routes logic
    if (isProtectedPath && !user) {
      const url = request.nextUrl.clone()
      url.pathname = '/auth/login'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
