import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ qrIdentifier: string }> }
) {
  try {
    const { qrIdentifier } = await params

    const table = await prisma.table.findUnique({
      where: { qrCodeIdentifier: qrIdentifier },
      include: {
        restaurant: {
          select: { id: true, name: true, slug: true, phone: true, currency: true, isActive: true },
        },
        tableGroup: {
          select: { id: true, name: true },
        },
        sessions: {
          where: { status: { in: ['ACTIVE', 'BILL_REQUESTED'] } },
          select: { id: true, status: true, startTime: true },
        },
      },
    })

    if (!table) {
      return NextResponse.json({ success: false, error: 'Invalid or expired QR code' }, { status: 404 })
    }

    if (!table.restaurant.isActive) {
      return NextResponse.json(
        { success: false, error: 'Restaurant is currently inactive or not taking orders' },
        { status: 403 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        tableId: table.id,
        tableNumber: table.tableNumber,
        capacity: table.capacity,
        status: table.status,
        qrCodeIdentifier: table.qrCodeIdentifier,
        restaurant: table.restaurant,
        tableGroup: table.tableGroup,
        hasActiveSession: table.sessions.length > 0,
        activeSession: table.sessions[0] || null,
        customerRedirectUrl: `/customer?qrIdentifier=${table.qrCodeIdentifier}&restaurantId=${table.restaurant.id}&tableId=${table.id}`,
      },
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Failed to resolve QR code' }, { status: 500 })
  }
}
