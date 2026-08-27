import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['STAFF', 'MANAGER'])

    const { id } = await params
    const existing = await prisma.tableGroup.findUnique({
      where: { id },
      include: { tables: true },
    })

    if (!existing || existing.restaurantId !== session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Table group not found in your restaurant' }, { status: 404 })
    }

    if (existing.status === 'RELEASED') {
      return NextResponse.json({ success: false, error: 'Table group is already released' }, { status: 400 })
    }

    // Transaction: Release group, remove group IDs from tables, write audit event
    await prisma.$transaction(async (tx) => {
      await tx.table.updateMany({
        where: { tableGroupId: id },
        data: { tableGroupId: null },
      })

      await tx.tableGroup.update({
        where: { id },
        data: { status: 'RELEASED' },
      })

      await tx.auditEvent.create({
        data: {
          eventType: 'TABLE_GROUP_RELEASED',
          resourceType: 'TableGroup',
          resourceId: id,
          metadata: {
            tableGroupId: id,
            name: existing.name,
            releasedTablesCount: existing.tables.length,
          },
          actorUserId: session.sub,
          restaurantId: session.restaurantId!,
        },
      })
    })

    return NextResponse.json({ success: true, message: 'Table group released successfully' })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}
