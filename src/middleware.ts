import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifySessionToken, COOKIE_NAME } from '@/lib/auth/jwt'

const ROUTE_PERMISSIONS: { prefix: string; allowedRoles: Array<'CUSTOMER' | 'STAFF' | 'KITCHEN' | 'MANAGER' | 'SUPER_ADMIN'> }[] = [
  { prefix: '/api/customer', allowedRoles: ['CUSTOMER'] },
  { prefix: '/api/staff', allowedRoles: ['STAFF', 'MANAGER'] },
  { prefix: '/api/kitchen', allowedRoles: ['KITCHEN', 'STAFF', 'MANAGER'] },
  { prefix: '/api/manager', allowedRoles: ['MANAGER'] },
  { prefix: '/api/admin', allowedRoles: ['SUPER_ADMIN'] },
  { prefix: '/customer', allowedRoles: ['CUSTOMER'] },
  { prefix: '/staff', allowedRoles: ['STAFF', 'MANAGER'] },
  { prefix: '/kitchen', allowedRoles: ['KITCHEN', 'STAFF', 'MANAGER'] },
  { prefix: '/manager', allowedRoles: ['MANAGER'] },
  { prefix: '/admin', allowedRoles: ['SUPER_ADMIN'] },
]

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Find matching protected route rule
  const matchedRule = ROUTE_PERMISSIONS.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(rule.prefix + '/')
  )

  if (!matchedRule) {
    return NextResponse.next()
  }

  const isApiRequest = pathname.startsWith('/api/')
  const token = request.cookies.get(COOKIE_NAME)?.value

  // 1. Missing token
  if (!token) {
    if (isApiRequest) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // 2. Invalid or expired token
  const session = await verifySessionToken(token)

  if (!session) {
    if (isApiRequest) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 })
    }
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // 3. Role authorization check
  if (!matchedRule.allowedRoles.includes(session.role)) {
    if (isApiRequest) {
      return NextResponse.json({ error: 'Forbidden: Insufficient role permissions' }, { status: 403 })
    }

    // Page request 403 response
    return new NextResponse(
      `<!DOCTYPE html>
<html>
<head><title>403 Forbidden</title></head>
<body style="font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; background: #F7F7F5; color: #202124; margin: 0;">
  <div style="text-align: center; background: white; padding: 40px; border-radius: 16px; border: 1px solid #E8E8E6; max-width: 420px; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
    <div style="width: 48px; height: 48px; border-radius: 12px; background: #FDEEEF; color: #D85C67; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px auto; font-weight: bold; font-size: 20px;">!</div>
    <h1 style="color: #202124; font-size: 20px; margin: 0 0 8px 0; font-weight: 700;">403 Forbidden</h1>
    <p style="color: #6B6F76; font-size: 13px; margin: 0 0 20px 0; line-height: 1.5;">Access denied. Your role (<strong>${session.role}</strong>) is not authorized to view <code>${pathname}</code>.</p>
    <a href="/login" style="display: inline-block; padding: 10px 20px; background: #F15A3A; color: white; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 13px;">Return to Login</a>
  </div>
</body>
</html>`,
      { status: 403, headers: { 'content-type': 'text/html' } }
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/customer',
    '/customer/:path*',
    '/staff',
    '/staff/:path*',
    '/kitchen',
    '/kitchen/:path*',
    '/manager',
    '/manager/:path*',
    '/admin',
    '/admin/:path*',
    '/api/customer/:path*',
    '/api/staff/:path*',
    '/api/kitchen/:path*',
    '/api/manager/:path*',
    '/api/admin/:path*',
  ],
}
