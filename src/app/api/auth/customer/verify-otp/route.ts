import { NextResponse } from 'next/server'
import { verifyOtp } from '@/lib/auth/otp'
import { signSessionToken, setSessionCookie } from '@/lib/auth/jwt'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const VerifyOtpSchema = z
  .object({
    phone: z.string().min(8, 'Phone number must be at least 8 digits').max(16, 'Phone number must not exceed 16 characters'),
    code: z.string().length(6, 'OTP must be 6 digits').optional(),
    otp: z.string().length(6, 'OTP must be 6 digits').optional(),
  })
  .refine((data) => Boolean(data.code || data.otp), {
    message: 'OTP code is required',
    path: ['code'],
  })

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validation = VerifyOtpSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input parameters', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { phone } = validation.data
    const code = (validation.data.code || validation.data.otp)!

    const result = await verifyOtp(phone, code)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.message }, { status: 400 })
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
    console.error('Error in POST /api/auth/customer/verify-otp:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
