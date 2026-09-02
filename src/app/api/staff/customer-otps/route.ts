import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import { getDevActiveOtps } from '@/lib/auth/otp'

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    assertRole(sessionUser, ['STAFF', 'MANAGER'])

    if (!sessionUser?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Restaurant context missing' }, { status: 400 })
    }

    // STRICT DEVELOPMENT MODE GUARD: In production, return empty list immediately
    if (process.env.NODE_ENV !== 'development') {
      return NextResponse.json({
        success: true,
        isDevMode: false,
        otps: [],
      })
    }

    const activeOtps = getDevActiveOtps()
    const now = Date.now()

    const formattedOtps = activeOtps.map((item) => {
      const expiresTime = new Date(item.expiresAt).getTime()
      const secondsRemaining = Math.max(0, Math.floor((expiresTime - now) / 1000))

      return {
        phone: item.phone,
        code: item.code,
        expiresAt: item.expiresAt,
        secondsRemaining,
      }
    })

    return NextResponse.json({
      success: true,
      isDevMode: true,
      otps: formattedOtps,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    console.error('Error in GET /api/staff/customer-otps:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch customer OTPs' }, { status: 500 })
  }
}
