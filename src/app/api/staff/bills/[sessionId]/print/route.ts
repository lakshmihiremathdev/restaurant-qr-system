import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole, assertRestaurantAccess } from '@/lib/auth/authorization'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const sessionUser = await getSessionFromCookies()
    assertRole(sessionUser, ['STAFF', 'MANAGER'])
    const { sessionId } = await params

    const diningSession = await prisma.diningSession.findUnique({
      where: { id: sessionId },
      include: {
        restaurant: true,
        table: true,
        tableGroup: { include: { tables: true } },
        bill: true,
      },
    })

    if (!diningSession || !diningSession.bill) {
      return NextResponse.json({ success: false, error: 'Bill not generated for this session' }, { status: 404 })
    }

    await assertRestaurantAccess(sessionUser, diningSession.restaurantId)

    // Audit Event for Bill Printing
    await prisma.auditEvent.create({
      data: {
        eventType: 'BILL_PRINTED',
        resourceType: 'Bill',
        resourceId: diningSession.bill.id,
        restaurantId: diningSession.restaurantId,
        actorUserId: sessionUser!.sub,
        metadata: {
          sessionId,
          grandTotal: diningSession.bill.grandTotal.toString(),
          timestamp: new Date().toISOString(),
        },
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Bill printed successfully and logged to audit trail',
      bill: diningSession.bill,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    console.error('Error in POST /api/staff/bills/[sessionId]/print:', error)
    return NextResponse.json({ success: false, error: 'Failed to record bill print event' }, { status: 500 })
  }
}
