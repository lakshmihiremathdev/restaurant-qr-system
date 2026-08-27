import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'
import { updateTableSchema } from '@/lib/validations/table'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    const { id } = await params
    const existing = await prisma.table.findUnique({ where: { id } })

    if (!existing || existing.restaurantId !== session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Table not found in your restaurant' }, { status: 404 })
    }

    const body = await req.json()
    const parsed = updateTableSchema.parse(body)

    if (parsed.tableNumber && parsed.tableNumber !== existing.tableNumber) {
      const duplicate = await prisma.table.findFirst({
        where: {
          tableNumber: parsed.tableNumber,
          restaurantId: session.restaurantId,
          NOT: { id },
        },
      })
      if (duplicate) {
        return NextResponse.json(
          { success: false, error: `Table number '${parsed.tableNumber}' is already in use` },
          { status: 409 }
        )
      }
    }

    const updated = await prisma.table.update({
      where: { id },
      data: parsed,
      include: {
        tableGroup: {
          select: { id: true, name: true, status: true },
        },
      },
    })

    return NextResponse.json({ success: true, table: updated })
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

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    const { id } = await params
    const existing = await prisma.table.findUnique({
      where: { id },
      include: {
        sessions: { where: { status: { in: ['ACTIVE', 'BILL_REQUESTED'] } } },
      },
    })

    if (!existing || existing.restaurantId !== session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Table not found in your restaurant' }, { status: 404 })
    }

    if (existing.sessions.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete table with active dining sessions' },
        { status: 400 }
      )
    }

    await prisma.table.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Table deleted successfully' })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}
