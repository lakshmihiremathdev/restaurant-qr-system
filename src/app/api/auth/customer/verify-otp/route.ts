import { NextResponse } from 'next/server'
import { verifyOtp } from '@/lib/auth/otp'
import { signSessionToken, setSessionCookie } from '@/lib/auth/jwt'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const VerifyOtpSchema = z.object({
  phone: z.string().min(8).max(16),
  code: z.string().length(6, 'OTP must be 6 digits'),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validation = VerifyOtpSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid input parameters' }, { status: 400 })
    }

    const { phone, code } = validation.data
    const result = await verifyOtp(phone, code)

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    // Find or create Customer user
    // Note: Customer User.restaurantId MUST remain null per business rules.
    let user = await prisma.user.findFirst({
      where: {
        phone,
        role: 'CUSTOMER',
      },
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          role: 'CUSTOMER',
          restaurantId: null,
        },
      })
    }

    // Sign session token
    const token = await signSessionToken({
      sub: user.id,
      role: 'CUSTOMER',
      restaurantId: null,
    })

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        role: user.role,
      },
    })

    await setSessionCookie(response, token)
    return response
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
