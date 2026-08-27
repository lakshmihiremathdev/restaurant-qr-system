import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifySessionToken, COOKIE_NAME } from '@/lib/auth/jwt'

const ROUTE_PERMISSIONS: { prefix: string; allowedRoles: Array<'CUSTOMER' | 'STAFF' | 'KITCHEN' | 'MANAGER' | 'SUPER_ADMIN'> }[] = [
  { prefix: '/customer', allowedRoles: ['CUSTOMER'] },
  { prefix: '/staff', allowedRoles: ['STAFF', 'MANAGER'] },
  { prefix: '/kitchen', allowedRoles: ['KITCHEN', 'STAFF', 'MANAGER'] },
  { prefix: '/manager', allowedRoles: ['MANAGER'] },
  { prefix: '/admin', allowedRoles: ['SUPER_ADMIN'] },
]

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Find matching protected route rule
  const matchedRule = ROUTE_PERMISSIONS.find((rule) => pathname.startsWith(rule.prefix))

  if (!matchedRule) {
    return NextResponse.next()
  }

  const token = request.cookies.get(COOKIE_NAME)?.value

  if (!token) {
    // Return 401 for API routes, redirect to /login for page routes
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  const session = await verifySessionToken(token)

  if (!session) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 })
    }
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Explicit non-hierarchical role check
  if (!matchedRule.allowedRoles.includes(session.role)) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Forbidden: Insufficient role permissions' }, { status: 403 })
    }
    return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/customer/:path*',
    '/staff/:path*',
    '/kitchen/:path*',
    '/manager/:path*',
    '/admin/:path*',
    '/api/customer/:path*',
    '/api/staff/:path*',
    '/api/kitchen/:path*',
    '/api/manager/:path*',
    '/api/admin/:path*',
  ],
}
