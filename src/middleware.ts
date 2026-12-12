import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that require officer/admin role
const OFFICER_ROUTES = ['/api/incidents/*/status', '/api/dashboard']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // In production: validate JWT here
  // For now, check a simple header or cookie for officer routes
  const isOfficerRoute = pathname.includes('/status') && request.method === 'PATCH'

  if (isOfficerRoute) {
    // The route handler itself validates actorId role via DB
    // This middleware adds an extra CORS + method check layer
    const origin = request.headers.get('origin')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

    if (origin && !origin.startsWith(appUrl)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
