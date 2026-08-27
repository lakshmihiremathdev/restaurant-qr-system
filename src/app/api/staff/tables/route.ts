import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['STAFF', 'MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'User is not assigned to a restaurant' }, { status: 403 })
    }

    const tables = await prisma.table.findMany({
      where: { restaurantId: session.restaurantId },
      orderBy: { tableNumber: 'asc' },
      include: {
        tableGroup: {
          select: { id: true, name: true, status: true },
        },
        sessions: {
          where: { status: { in: ['ACTIVE', 'BILL_REQUESTED'] } },
          select: { id: true, status: true, startTime: true },
        },
      },
    })

    return NextResponse.json({ success: true, tables })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}
