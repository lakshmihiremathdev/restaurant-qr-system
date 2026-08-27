import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'
import { randomUUID } from 'crypto'

export async function POST(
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

    const newQrIdentifier = randomUUID()

    const updated = await prisma.table.update({
      where: { id },
      data: { qrCodeIdentifier: newQrIdentifier },
    })

    return NextResponse.json({
      success: true,
      message: 'QR code identifier regenerated successfully',
      table: updated,
    })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}
