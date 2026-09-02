import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole, assertRestaurantAccess } from '@/lib/auth/authorization'
import { updateOrderStatusSchema } from '@/lib/validations/order'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['KITCHEN', 'STAFF', 'MANAGER'])
    const { id } = await params

    const existingOrder = await prisma.order.findUnique({
      where: { id },
    })

    if (!existingOrder) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    await assertRestaurantAccess(session, existingOrder.restaurantId)

    const body = await req.json()
    const validation = updateOrderStatusSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid order status', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { status: newStatus } = validation.data

    // Transition validation checks
    if (existingOrder.status === 'CANCELLED' || existingOrder.status === 'SERVED') {
      return NextResponse.json(
        { success: false, error: `Cannot update order status from ${existingOrder.status}` },
        { status: 400 }
      )
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status: newStatus },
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
            menuItem: { select: { id: true, name: true } },
          },
        },
      },
    })

    // Audit log
    const auditMap: Record<string, 'ORDER_ACCEPTED' | 'ORDER_PREPARING' | 'ORDER_READY' | 'ORDER_SERVED' | 'ORDER_CANCELLED'> = {
      ACCEPTED: 'ORDER_ACCEPTED',
      PREPARING: 'ORDER_PREPARING',
      READY: 'ORDER_READY',
      SERVED: 'ORDER_SERVED',
      CANCELLED: 'ORDER_CANCELLED',
    }

    if (auditMap[newStatus]) {
      await prisma.auditEvent.create({
        data: {
          eventType: auditMap[newStatus],
          resourceType: 'Order',
          resourceId: updatedOrder.id,
          restaurantId: existingOrder.restaurantId,
          actorUserId: session!.sub,
          metadata: { previousStatus: existingOrder.status, newStatus },
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: `Order status updated to ${newStatus}`,
      order: updatedOrder,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to update order status' }, { status: 500 })
  }
}
