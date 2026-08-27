import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'
import { createTableSchema } from '@/lib/validations/table'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER', 'STAFF'])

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

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Manager is not assigned to a restaurant' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = createTableSchema.parse(body)

    // Check duplicate table number in this restaurant
    const existing = await prisma.table.findFirst({
      where: {
        tableNumber: parsed.tableNumber,
        restaurantId: session.restaurantId,
      },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Table number '${parsed.tableNumber}' already exists in your restaurant` },
        { status: 409 }
      )
    }

    const table = await prisma.table.create({
      data: {
        tableNumber: parsed.tableNumber,
        capacity: parsed.capacity,
        status: parsed.status,
        restaurantId: session.restaurantId,
      },
      include: {
        tableGroup: {
          select: { id: true, name: true, status: true },
        },
      },
    })

    return NextResponse.json({ success: true, table }, { status: 201 })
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
