import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['KITCHEN', 'STAFF', 'MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Restaurant context missing' }, { status: 400 })
    }

    const orders = await prisma.order.findMany({
      where: {
        restaurantId: session.restaurantId,
        status: { in: ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED'] },
      },
      include: {
        user: { select: { id: true, name: true, phone: true } },
        session: {
          include: {
            table: { select: { id: true, tableNumber: true } },
            tableGroup: { select: { id: true, name: true } },
          },
        },
        items: {
          include: {
            menuItem: { select: { id: true, name: true, price: true } },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json({
      success: true,
      orders,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to fetch kitchen orders' }, { status: 500 })
  }
}
