import { NextResponse } from 'next/server'
import { verifyPassword } from '@/lib/auth/password'
import { signSessionToken, setSessionCookie } from '@/lib/auth/jwt'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validation = LoginSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid email or password format' }, { status: 400 })
    }

    const { email, password } = validation.data

    const user = await prisma.user.findUnique({
      where: { email },
    })

    // Generic error to prevent email enumeration
    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const isValidPassword = await verifyPassword(password, user.passwordHash)
    if (!isValidPassword) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    // Role validation
    if (user.role === 'CUSTOMER') {
      return NextResponse.json({ error: 'Customers must authenticate via OTP' }, { status: 403 })
    }

    // Tenant requirement: STAFF, KITCHEN, MANAGER must have restaurantId
    if (['STAFF', 'KITCHEN', 'MANAGER'].includes(user.role) && !user.restaurantId) {
      return NextResponse.json({ error: 'Account configuration error: missing assigned restaurant' }, { status: 403 })
    }

    // Sign session token
    const token = await signSessionToken({
      sub: user.id,
      role: user.role,
      restaurantId: user.role === 'SUPER_ADMIN' ? null : user.restaurantId,
    })

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        restaurantId: user.restaurantId,
      },
    })

    await setSessionCookie(response, token)
    return response
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
