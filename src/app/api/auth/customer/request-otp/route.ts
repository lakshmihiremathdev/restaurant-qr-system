import { NextResponse } from 'next/server'
import { requestOtp } from '@/lib/auth/otp'
import { z } from 'zod'

const RequestOtpSchema = z.object({
  phone: z
    .string()
    .min(8, 'Phone number must be at least 8 digits')
    .max(16, 'Phone number must not exceed 16 characters')
    .regex(/^\+?[0-9\s-]+$/, 'Invalid phone number format'),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = RequestOtpSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { phone } = result.data
    const response = await requestOtp(phone)

    if (!response.success) {
      return NextResponse.json({ error: response.message }, { status: 429 })
    }

    return NextResponse.json({ success: true, message: response.message })
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
