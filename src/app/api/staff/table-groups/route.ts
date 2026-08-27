import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'
import { createTableGroupSchema } from '@/lib/validations/table'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['STAFF', 'MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'User is not assigned to a restaurant' }, { status: 403 })
    }

    const tableGroups = await prisma.tableGroup.findMany({
      where: {
        restaurantId: session.restaurantId,
        status: 'ACTIVE',
      },
      orderBy: { createdAt: 'desc' },
      include: {
        tables: {
          select: { id: true, tableNumber: true, status: true, capacity: true },
        },
      },
    })

    return NextResponse.json({ success: true, tableGroups })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['STAFF', 'MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'User is not assigned to a restaurant' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = createTableGroupSchema.parse(body)

    // Verify all table IDs exist and belong to session.restaurantId
    const tables = await prisma.table.findMany({
      where: {
        id: { in: parsed.tableIds },
        restaurantId: session.restaurantId,
      },
    })

    if (tables.length !== parsed.tableIds.length) {
      return NextResponse.json(
        { success: false, error: 'One or more selected tables do not exist or belong to another restaurant' },
        { status: 403 }
      )
    }

    // Check if any table is already in an active group
    const alreadyGrouped = tables.filter((t) => t.tableGroupId !== null)
    if (alreadyGrouped.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Table(s) ${alreadyGrouped.map((t) => t.tableNumber).join(', ')} are already in another table group`,
        },
        { status: 400 }
      )
    }

    // Transaction: Create TableGroup, assign tables, and log audit event
    const tableGroup = await prisma.$transaction(async (tx) => {
      const group = await tx.tableGroup.create({
        data: {
          name: parsed.name,
          restaurantId: session.restaurantId!,
          status: 'ACTIVE',
        },
      })

      await tx.table.updateMany({
        where: { id: { in: parsed.tableIds } },
        data: { tableGroupId: group.id },
      })

      await tx.auditEvent.create({
        data: {
          eventType: 'TABLE_GROUP_CREATED',
          resourceType: 'TableGroup',
          resourceId: group.id,
          metadata: {
            tableGroupId: group.id,
            name: parsed.name,
            tables: tables.map((t) => ({ id: t.id, number: t.tableNumber })),
          },
          actorUserId: session.sub,
          restaurantId: session.restaurantId!,
        },
      })

      return tx.tableGroup.findUnique({
        where: { id: group.id },
        include: {
          tables: { select: { id: true, tableNumber: true, status: true, capacity: true } },
        },
      })
    })

    return NextResponse.json({ success: true, tableGroup }, { status: 201 })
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
