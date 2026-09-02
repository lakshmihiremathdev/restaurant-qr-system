import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { createOrderSchema } from '@/lib/validations/order'

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    if (!sessionUser || sessionUser.role !== 'CUSTOMER') {
      return NextResponse.json({ success: false, error: 'Customer authentication required' }, { status: 401 })
    }

    // Find customer's active membership
    const memberRecord = await prisma.groupMember.findFirst({
      where: {
        userId: sessionUser.sub,
        diningGroup: {
          status: 'ACTIVE',
          session: {
            status: { in: ['ACTIVE', 'BILL_REQUESTED'] },
          },
        },
      },
      include: {
        diningGroup: { select: { id: true, sessionId: true, restaurantId: true } },
      },
    })

    if (!memberRecord) {
      return NextResponse.json({ success: true, orders: [] })
    }

    const orders = await prisma.order.findMany({
      where: {
        sessionId: memberRecord.diningGroup.sessionId,
      },
      include: {
        user: { select: { id: true, name: true, phone: true } },
        items: {
          include: {
            menuItem: { select: { id: true, name: true, price: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({
      success: true,
      orders,
    })
  } catch (error: any) {
    console.error('Error in GET /api/customer/orders:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    if (!sessionUser || sessionUser.role !== 'CUSTOMER') {
      return NextResponse.json({ success: false, error: 'Customer authentication required' }, { status: 401 })
    }

    const body = await req.json()
    const validation = createOrderSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid order input', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { items: orderItemsInput, notes: orderNotes } = validation.data

    // Fetch active session & dining group membership
    const memberRecord = await prisma.groupMember.findFirst({
      where: {
        userId: sessionUser.sub,
        diningGroup: {
          status: 'ACTIVE',
          session: { status: 'ACTIVE' },
        },
      },
      include: {
        diningGroup: {
          include: {
            restaurant: { select: { id: true, isActive: true } },
          },
        },
      },
    })

    if (!memberRecord) {
      // Check if user belonged to a recently closed session
      const closedRecord = await prisma.groupMember.findFirst({
        where: {
          userId: sessionUser.sub,
          diningGroup: {
            session: { status: 'CLOSED' },
          },
        },
      })

      if (closedRecord) {
        return NextResponse.json(
          { success: false, error: 'Dining session has been closed. Cannot place new orders.' },
          { status: 400 }
        )
      }

      return NextResponse.json(
        { success: false, error: 'No active dining session found. Please join a table dining session first.' },
        { status: 403 }
      )
    }

    const { diningGroup } = memberRecord
    if (!diningGroup.restaurant.isActive) {
      return NextResponse.json(
        { success: false, error: 'Restaurant is currently inactive or not accepting orders' },
        { status: 403 }
      )
    }

    // Extract requested item IDs
    const requestedItemIds = orderItemsInput.map((i) => i.menuItemId)

    // SERVER-SIDE PRICE & AVAILABILITY FETCH (Prevents browser price tampering)
    const dbMenuItems = await prisma.menuItem.findMany({
      where: {
        id: { in: requestedItemIds },
        restaurantId: diningGroup.restaurantId,
      },
    })

    const menuItemMap = new Map(dbMenuItems.map((item) => [item.id, item]))

    // Validate that all items exist, belong to this restaurant, and are available
    let calculatedTotal = new Prisma.Decimal(0.0)
    const preparedOrderItems: Array<{
      menuItemId: string
      quantity: number
      unitPrice: Prisma.Decimal
      subtotal: Prisma.Decimal
      notes?: string
    }> = []

    for (const itemInput of orderItemsInput) {
      const menuItem = menuItemMap.get(itemInput.menuItemId)

      if (!menuItem) {
        return NextResponse.json(
          { success: false, error: `Menu item not found in this restaurant` },
          { status: 400 }
        )
      }

      if (!menuItem.isAvailable) {
        return NextResponse.json(
          { success: false, error: `"${menuItem.name}" is currently out of stock` },
          { status: 400 }
        )
      }

      const unitPrice = new Prisma.Decimal(menuItem.price)
      const subtotal = unitPrice.mul(itemInput.quantity)
      calculatedTotal = calculatedTotal.add(subtotal)

      preparedOrderItems.push({
        menuItemId: menuItem.id,
        quantity: itemInput.quantity,
        unitPrice,
        subtotal,
        notes: itemInput.notes,
      })
    }

    // Create Order & OrderItems in a transaction
    const newOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          status: 'PENDING',
          totalAmount: calculatedTotal,
          notes: orderNotes || null,
          restaurantId: diningGroup.restaurantId,
          sessionId: diningGroup.sessionId,
          diningGroupId: diningGroup.id,
          userId: sessionUser.sub,
          items: {
            create: preparedOrderItems.map((pi) => ({
              menuItemId: pi.menuItemId,
              quantity: pi.quantity,
              unitPrice: pi.unitPrice,
              subtotal: pi.subtotal,
              notes: pi.notes || null,
            })),
          },
        },
        include: {
          items: {
            include: {
              menuItem: { select: { id: true, name: true, price: true } },
            },
          },
          user: { select: { id: true, name: true, phone: true } },
        },
      })

      // Create Audit Log
      await tx.auditEvent.create({
        data: {
          eventType: 'ORDER_CREATED',
          resourceType: 'Order',
          resourceId: order.id,
          restaurantId: diningGroup.restaurantId,
          actorUserId: sessionUser.sub,
          metadata: { totalAmount: calculatedTotal.toString(), itemCounts: preparedOrderItems.length },
        },
      })

      return order
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Order placed successfully and sent to kitchen',
        order: newOrder,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Error in POST /api/customer/orders:', error)
    return NextResponse.json({ success: false, error: 'Failed to place order' }, { status: 500 })
  }
}
