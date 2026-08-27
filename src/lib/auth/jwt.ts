import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export interface SessionPayload {
  sub: string
  role: 'CUSTOMER' | 'STAFF' | 'KITCHEN' | 'MANAGER' | 'SUPER_ADMIN'
  restaurantId: string | null
}

const COOKIE_NAME = 'auth_session'
const DEFAULT_EXPIRATION = '7d'

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is missing')
  }
  return new TextEncoder().encode(secret)
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const secret = getJwtSecret()
  return new SignJWT({
    sub: payload.sub,
    role: payload.role,
    restaurantId: payload.restaurantId,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(DEFAULT_EXPIRATION)
    .sign(secret)
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const secret = getJwtSecret()
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    })

    if (!payload.sub || !payload.role) {
      return null
    }

    return {
      sub: payload.sub as string,
      role: payload.role as SessionPayload['role'],
      restaurantId: (payload.restaurantId as string | null) || null,
    }
  } catch (err) {
    return null
  }
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export async function setSessionCookie(response: NextResponse, token: string): Promise<void> {
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  })
}

export async function clearSessionCookie(response: NextResponse): Promise<void> {
  response.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
}

export { COOKIE_NAME }
