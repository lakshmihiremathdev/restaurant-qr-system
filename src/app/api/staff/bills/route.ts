import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    assertRole(sessionUser, ['STAFF', 'MANAGER'])

    if (!sessionUser?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Restaurant context missing' }, { status: 400 })
    }

    // Fetch active dining sessions for this restaurant
    const sessions = await prisma.diningSession.findMany({
      where: {
        restaurantId: sessionUser.restaurantId,
        status: { in: ['ACTIVE', 'BILL_REQUESTED'] },
      },
      include: {
        table: { select: { id: true, tableNumber: true, capacity: true } },
        tableGroup: {
          select: {
            id: true,
            name: true,
            tables: { select: { id: true, tableNumber: true } },
          },
        },
        diningGroups: {
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, phone: true } },
              },
            },
          },
        },
        orders: {
          include: {
            user: { select: { id: true, name: true, phone: true } },
            items: {
              include: {
                menuItem: { select: { id: true, name: true, price: true } },
              },
            },
          },
        },
        bill: {
          include: {
            items: {
              include: {
                menuItem: { select: { id: true, name: true, price: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Compute readiness status for each session server-side
    const billingSessions = sessions.map((s) => {
      const nonServedOrder = s.orders.find((o) => o.status !== 'SERVED' && o.status !== 'CANCELLED')
      const activeOrdersCount = s.orders.filter((o) => o.status !== 'CANCELLED').length
      const isReadyForBilling = activeOrdersCount > 0 && !nonServedOrder

      let unservedStatusReason: string | null = null
      if (activeOrdersCount === 0) {
        unservedStatusReason = 'No orders placed yet'
      } else if (nonServedOrder) {
        unservedStatusReason = `Order #${nonServedOrder.id.slice(0, 8)} is ${nonServedOrder.status}`
      }

      return {
        ...s,
        isReadyForBilling,
        unservedStatusReason,
      }
    })

    return NextResponse.json({
      success: true,
      sessions: billingSessions,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    console.error('Error in GET /api/staff/bills:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch billing sessions' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    assertRole(sessionUser, ['STAFF', 'MANAGER'])

    if (!sessionUser?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Restaurant context missing' }, { status: 400 })
    }

    const body = await req.json()
    const { sessionId } = body

    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'sessionId parameter is required' }, { status: 400 })
    }

    // Verify session belongs to staff's restaurant
    const diningSession = await prisma.diningSession.findUnique({
      where: { id: sessionId },
      include: {
        orders: {
          include: {
            items: {
              include: {
                menuItem: { select: { id: true, name: true, price: true } },
              },
            },
          },
        },
        bill: {
          include: { items: true },
        },
      },
    })

    if (!diningSession || diningSession.restaurantId !== sessionUser.restaurantId) {
      return NextResponse.json({ success: false, error: 'Dining session not found' }, { status: 404 })
    }

    // SERVER-SIDE BILL TIMING RULE ENFORCEMENT
    const activeOrders = diningSession.orders.filter((o) => o.status !== 'CANCELLED')
    if (activeOrders.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot generate bill: No active orders exist for this dining session.' },
        { status: 400 }
      )
    }

    const unservedOrder = activeOrders.find((o) => o.status !== 'SERVED')
    if (unservedOrder) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot generate bill: Order #${unservedOrder.id.slice(0, 8)} is currently ${unservedOrder.status}. All orders must be SERVED before generating a bill.`,
        },
        { status: 400 }
      )
    }

    const existingBill = diningSession.bill

    // Synchronize or create BillItems from SERVED OrderItems (without modifying OrderItem DB records)
    const billItemsToCreate: Array<{
      menuItemId: string
      name: string
      quantity: number
      unitPrice: Prisma.Decimal
      subtotal: Prisma.Decimal
      notes?: string
    }> = []

    if (!existingBill) {
      for (const order of activeOrders) {
        for (const item of order.items) {
          const unitPrice = new Prisma.Decimal(item.unitPrice)
          const subtotal = unitPrice.mul(item.quantity)
          billItemsToCreate.push({
            menuItemId: item.menuItemId,
            name: item.menuItem.name,
            quantity: item.quantity,
            unitPrice,
            subtotal,
            notes: item.notes || undefined,
          })
        }
      }
    }

    const defaultServiceCharge = existingBill ? new Prisma.Decimal(existingBill.serviceCharge) : new Prisma.Decimal(0.0)
    const defaultTaxRate = existingBill ? new Prisma.Decimal(existingBill.taxRate) : new Prisma.Decimal(5.0)
    const defaultDiscount = existingBill ? new Prisma.Decimal(existingBill.discountAmount) : new Prisma.Decimal(0.0)
    const defaultOtherCharge = existingBill ? new Prisma.Decimal(existingBill.otherCharge) : new Prisma.Decimal(0.0)

    // Calculate Food Subtotal from BillItems if bill exists, otherwise from served OrderItems
    let foodSubtotal = new Prisma.Decimal(0.0)
    if (existingBill) {
      for (const bi of existingBill.items) {
        if (bi.quantity > 0) {
          const sub = new Prisma.Decimal(bi.unitPrice).mul(bi.quantity)
          foodSubtotal = foodSubtotal.add(sub)
        }
      }
    } else {
      for (const bi of billItemsToCreate) {
        foodSubtotal = foodSubtotal.add(bi.subtotal)
      }
    }

    // Tax & Grand Total calculations
    const taxableBase = foodSubtotal.add(defaultServiceCharge).sub(defaultDiscount)
    const normalizedTaxable = taxableBase.isNegative() ? new Prisma.Decimal(0) : taxableBase
    const calculatedTaxAmount = normalizedTaxable.mul(defaultTaxRate).div(100)
    const grandTotal = foodSubtotal
      .add(defaultServiceCharge)
      .add(calculatedTaxAmount)
      .add(defaultOtherCharge)
      .sub(defaultDiscount)

    const finalGrandTotal = grandTotal.isNegative() ? new Prisma.Decimal(0) : grandTotal

    let billResult
    let eventType: 'BILL_CREATED' | 'BILL_UPDATED'

    if (existingBill) {
      billResult = await prisma.bill.update({
        where: { id: existingBill.id },
        data: {
          subtotal: foodSubtotal,
          serviceCharge: defaultServiceCharge,
          taxRate: defaultTaxRate,
          taxAmount: calculatedTaxAmount,
          discountAmount: defaultDiscount,
          otherCharge: defaultOtherCharge,
          grandTotal: finalGrandTotal,
          status: 'OPEN',
        },
        include: { items: true },
      })
      eventType = 'BILL_UPDATED'
    } else {
      billResult = await prisma.bill.create({
        data: {
          restaurantId: sessionUser.restaurantId,
          sessionId: diningSession.id,
          subtotal: foodSubtotal,
          serviceCharge: defaultServiceCharge,
          taxRate: defaultTaxRate,
          taxAmount: calculatedTaxAmount,
          discountAmount: defaultDiscount,
          otherCharge: defaultOtherCharge,
          grandTotal: finalGrandTotal,
          status: 'OPEN',
          items: {
            create: billItemsToCreate.map((bi) => ({
              menuItemId: bi.menuItemId,
              name: bi.name,
              quantity: bi.quantity,
              unitPrice: bi.unitPrice,
              subtotal: bi.subtotal,
              notes: bi.notes || null,
            })),
          },
        },
        include: { items: true },
      })
      eventType = 'BILL_CREATED'
    }

    // Create Audit Event
    await prisma.auditEvent.create({
      data: {
        eventType,
        resourceType: 'Bill',
        resourceId: billResult.id,
        restaurantId: sessionUser.restaurantId,
        actorUserId: sessionUser.sub,
        metadata: {
          sessionId: diningSession.id,
          subtotal: foodSubtotal.toString(),
          grandTotal: finalGrandTotal.toString(),
          itemCount: billResult.items.length,
        },
      },
    })

    return NextResponse.json({
      success: true,
      message: existingBill ? 'Existing bill recalculated and updated' : 'Bill generated successfully',
      bill: billResult,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    console.error('Error in POST /api/staff/bills:', error)
    return NextResponse.json({ success: false, error: 'Failed to process bill' }, { status: 500 })
  }
}
