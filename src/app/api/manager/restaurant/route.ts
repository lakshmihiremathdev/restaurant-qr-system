import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'
import { updateRestaurantSchema } from '@/lib/validations/restaurant'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Manager is not assigned to any restaurant' }, { status: 403 })
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: session.restaurantId },
      include: {
        _count: {
          select: { users: true, tables: true, sessions: true, orders: true, menuItems: true },
        },
      },
    })

    if (!restaurant) {
      return NextResponse.json({ success: false, error: 'Restaurant not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, restaurant })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Manager is not assigned to any restaurant' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = updateRestaurantSchema.parse(body)

    // Manager CANNOT modify isActive or slug
    delete parsed.isActive

    const updated = await prisma.restaurant.update({
      where: { id: session.restaurantId },
      data: parsed,
    })

    return NextResponse.json({ success: true, restaurant: updated })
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
