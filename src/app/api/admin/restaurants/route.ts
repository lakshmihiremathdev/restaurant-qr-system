import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'
import { createRestaurantSchema } from '@/lib/validations/restaurant'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['SUPER_ADMIN'])

    const restaurants = await prisma.restaurant.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        slug: true,
        address: true,
        phone: true,
        taxRate: true,
        currency: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            users: true,
            tables: true,
            sessions: true,
            orders: true,
          },
        },
      },
    })

    return NextResponse.json({ success: true, restaurants })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['SUPER_ADMIN'])

    const body = await req.json()
    const parsed = createRestaurantSchema.parse(body)

    // Check slug uniqueness
    const existing = await prisma.restaurant.findUnique({
      where: { slug: parsed.slug },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Restaurant slug '${parsed.slug}' is already taken` },
        { status: 409 }
      )
    }

    const restaurant = await prisma.restaurant.create({
      data: {
        name: parsed.name,
        slug: parsed.slug,
        address: parsed.address,
        phone: parsed.phone,
        taxRate: parsed.taxRate,
        currency: parsed.currency,
        isActive: true,
      },
    })

    return NextResponse.json({ success: true, restaurant }, { status: 201 })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { success: false, error: error.errors[0]?.message || 'Validation error' },
        { status: 400 }
      )
    }
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}
