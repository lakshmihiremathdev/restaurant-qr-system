import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole, assertRestaurantAccess } from '@/lib/auth/authorization'
import { confirmPaymentSchema } from '@/lib/validations/payment'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const sessionUser = await getSessionFromCookies()
    assertRole(sessionUser, ['STAFF', 'MANAGER'])

    if (!sessionUser?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Restaurant context missing' }, { status: 400 })
    }

    const { sessionId } = await params
    const body = await req.json().catch(() => ({}))

    const validation = confirmPaymentSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid payment confirmation input', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { paymentMethod, amount: clientAmount, notes } = validation.data

    // Fetch dining session with orders, bill, table, and tableGroup
    const diningSession = await prisma.diningSession.findUnique({
      where: { id: sessionId },
      include: {
        restaurant: true,
        table: true,
        tableGroup: { include: { tables: true } },
        orders: {
          where: { status: { not: 'CANCELLED' } },
          include: {
            items: true,
          },
        },
        bill: {
          include: {
            items: true,
            paymentConfirmations: true,
          },
        },
      },
    })

    if (!diningSession) {
      return NextResponse.json({ success: false, error: 'Dining session not found' }, { status: 404 })
    }

    // STRICT TENANT ISOLATION CHECK
    await assertRestaurantAccess(sessionUser, diningSession.restaurantId)

    // 1. SESSION STATUS CHECK
    if (diningSession.status === 'CLOSED') {
      return NextResponse.json({ success: false, error: 'Dining session is already closed' }, { status: 400 })
    }

    // 2. UNFINISHED ORDERS CHECK (PENDING, ACCEPTED, PREPARING, READY block closure)
    if (diningSession.orders.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cannot confirm payment: No active orders exist for this dining session.' },
        { status: 400 }
      )
    }

    const unservedOrder = diningSession.orders.find((o) => o.status !== 'SERVED')
    if (unservedOrder) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot confirm payment: Order #${unservedOrder.id.slice(0, 8)} is currently ${unservedOrder.status}. All orders must be SERVED before confirming payment.`,
        },
        { status: 400 }
      )
    }

    // 3. BILL STATUS & DUPLICATE PAYMENT CHECK
    const existingBill = diningSession.bill
    if (!existingBill) {
      return NextResponse.json(
        { success: false, error: 'Cannot confirm payment: Bill has not been generated for this session.' },
        { status: 400 }
      )
    }

    if (existingBill.status === 'CLOSED' || existingBill.paymentConfirmations.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Payment has already been confirmed and finalized for this bill.' },
        { status: 400 }
      )
    }

    // 4. SERVER-SIDE FINANCIAL RECALCULATION FROM DB RECORD
    let foodSubtotal = new Prisma.Decimal(0.0)
    if (existingBill.items && existingBill.items.length > 0) {
      for (const bi of existingBill.items) {
        if (bi.quantity > 0) {
          const sub = new Prisma.Decimal(bi.unitPrice).mul(bi.quantity)
          foodSubtotal = foodSubtotal.add(sub)
        }
      }
    } else {
      for (const order of diningSession.orders) {
        for (const item of order.items) {
          const unitPrice = new Prisma.Decimal(item.unitPrice)
          const subtotal = unitPrice.mul(item.quantity)
          foodSubtotal = foodSubtotal.add(subtotal)
        }
      }
    }

    const serviceCharge = new Prisma.Decimal(existingBill.serviceCharge)
    const taxRate = new Prisma.Decimal(existingBill.taxRate)
    const discountAmount = new Prisma.Decimal(existingBill.discountAmount)
    const otherCharge = new Prisma.Decimal(existingBill.otherCharge)

    const taxableBase = foodSubtotal.add(serviceCharge).sub(discountAmount)
    const normalizedTaxable = taxableBase.isNegative() ? new Prisma.Decimal(0) : taxableBase
    const calculatedTaxAmount = normalizedTaxable.mul(taxRate).div(100)
    const grandTotal = foodSubtotal
      .add(serviceCharge)
      .add(calculatedTaxAmount)
      .add(otherCharge)
      .sub(discountAmount)

    const finalGrandTotal = grandTotal.isNegative() ? new Prisma.Decimal(0) : grandTotal

    // 5. CLIENT AMOUNT TAMPERING CHECK
    if (clientAmount !== undefined) {
      const clientDecimal = new Prisma.Decimal(clientAmount)
      const diff = clientDecimal.sub(finalGrandTotal).abs()
      if (diff.greaterThan(0.01)) {
        return NextResponse.json(
          {
            success: false,
            error: `Payment amount mismatch: Client provided ₹${clientAmount}, but server grand total is ₹${finalGrandTotal.toFixed(2)}.`,
          },
          { status: 400 }
        )
      }
    }

    // 6. ATOMIC TRANSACTION WITH ROW-LEVEL LOCKING & DATABASE UNIQUE CONSTRAINTS
    const transactionResult = await prisma.$transaction(async (tx) => {
      // Atomic conditional update on Bill (ROW-LEVEL WRITE LOCK)
      // Exactly ONE concurrent request can transition status from OPEN -> CLOSED
      const updatedBillCount = await tx.bill.updateMany({
        where: {
          id: existingBill.id,
          status: 'OPEN',
        },
        data: {
          status: 'CLOSED',
          subtotal: foodSubtotal,
          taxAmount: calculatedTaxAmount,
          grandTotal: finalGrandTotal,
          closedAt: new Date(),
          closedByUserId: sessionUser!.sub,
        },
      })

      if (updatedBillCount.count === 0) {
        throw new Error('Payment already confirmed or bill closed')
      }

      // Create PaymentConfirmation (Protected by PostgreSQL Unique Constraint on billId)
      const confirmation = await tx.paymentConfirmation.create({
        data: {
          restaurantId: diningSession.restaurantId,
          billId: existingBill.id,
          amount: finalGrandTotal,
          paymentMethod,
          notes: notes || null,
          confirmedByUserId: sessionUser!.sub,
        },
      })

      // Mark DiningSession CLOSED
      const updatedSession = await tx.diningSession.update({
        where: { id: sessionId },
        data: {
          status: 'CLOSED',
          endTime: new Date(),
        },
      })

      // Release physical table(s)
      if (diningSession.tableGroupId) {
        // Release ALL physical tables in multi-table group
        await tx.table.updateMany({
          where: { tableGroupId: diningSession.tableGroupId },
          data: { status: 'AVAILABLE' },
        })
      } else if (diningSession.tableId) {
        // Release single table
        await tx.table.update({
          where: { id: diningSession.tableId },
          data: { status: 'AVAILABLE' },
        })
      }

      // Create Audit Events
      await tx.auditEvent.create({
        data: {
          eventType: 'PAYMENT_MARKED_RECEIVED',
          resourceType: 'PaymentConfirmation',
          resourceId: confirmation.id,
          restaurantId: diningSession.restaurantId,
          actorUserId: sessionUser!.sub,
          metadata: {
            sessionId,
            billId: existingBill.id,
            amount: finalGrandTotal.toString(),
            paymentMethod,
            timestamp: new Date().toISOString(),
          },
        },
      })

      await tx.auditEvent.create({
        data: {
          eventType: 'SESSION_CLOSED',
          resourceType: 'DiningSession',
          resourceId: sessionId,
          restaurantId: diningSession.restaurantId,
          actorUserId: sessionUser!.sub,
          metadata: {
            closedAt: new Date().toISOString(),
            tableId: diningSession.tableId,
            tableGroupId: diningSession.tableGroupId,
          },
        },
      })

      await tx.auditEvent.create({
        data: {
          eventType: 'TABLE_GROUP_RELEASED',
          resourceType: diningSession.tableGroupId ? 'TableGroup' : 'Table',
          resourceId: diningSession.tableGroupId || diningSession.tableId || sessionId,
          restaurantId: diningSession.restaurantId,
          actorUserId: sessionUser!.sub,
          metadata: {
            sessionClosed: true,
            tableNumber: diningSession.table?.tableNumber,
            groupName: diningSession.tableGroup?.name,
          },
        },
      })

      return { confirmation, updatedSession }
    })

    return NextResponse.json({
      success: true,
      message: 'Payment confirmed successfully, bill finalized, session closed, and table released.',
      data: transactionResult,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    if (
      error.message === 'Payment already confirmed or bill closed' ||
      error.code === 'P2002' // Prisma Unique Constraint Violation
    ) {
      return NextResponse.json({ success: false, error: 'Payment has already been confirmed for this bill' }, { status: 400 })
    }
    console.error('Error in POST /api/staff/bills/[sessionId]/confirm-payment:', error)
    return NextResponse.json({ success: false, error: 'Failed to process payment confirmation' }, { status: 500 })
  }
}
