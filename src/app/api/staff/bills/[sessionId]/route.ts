import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole, assertRestaurantAccess } from '@/lib/auth/authorization'
import { updateBillSchema } from '@/lib/validations/bill'

export async function GET(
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
        restaurant: { select: { id: true, name: true, address: true, phone: true, currency: true } },
        table: { select: { id: true, tableNumber: true } },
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
          where: { status: { not: 'CANCELLED' } },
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
    })

    if (!diningSession) {
      return NextResponse.json({ success: false, error: 'Dining session not found' }, { status: 404 })
    }

    await assertRestaurantAccess(sessionUser, diningSession.restaurantId)

    // Check if session is ready for billing
    const nonServedOrder = diningSession.orders.find((o) => o.status !== 'SERVED')
    const isReadyForBilling = diningSession.orders.length > 0 && !nonServedOrder

    return NextResponse.json({
      success: true,
      session: diningSession,
      isReadyForBilling,
      unservedStatusReason: nonServedOrder ? `Order #${nonServedOrder.id.slice(0, 8)} is ${nonServedOrder.status}` : null,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    console.error('Error in GET /api/staff/bills/[sessionId]:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch bill details' }, { status: 500 })
  }
}

export async function PATCH(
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
        orders: {
          where: { status: { not: 'CANCELLED' } },
          include: {
            items: {
              include: {
                menuItem: { select: { id: true, price: true } },
              },
            },
          },
        },
        bill: {
          include: { items: true },
        },
      },
    })

    if (!diningSession) {
      return NextResponse.json({ success: false, error: 'Dining session not found' }, { status: 404 })
    }

    await assertRestaurantAccess(sessionUser, diningSession.restaurantId)

    const existingBill = diningSession.bill
    if (!existingBill) {
      return NextResponse.json(
        { success: false, error: 'Bill has not been generated for this session yet' },
        { status: 400 }
      )
    }

    if (existingBill.status === 'CLOSED') {
      return NextResponse.json(
        { success: false, error: 'Bill has already been finalized and paid. Further adjustments are no longer permitted.' },
        { status: 400 }
      )
    }

    const body = await req.json()
    const validation = updateBillSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid bill adjustment inputs', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { serviceCharge, taxRate, discountAmount, otherCharge, notes, itemModifications } = validation.data

    // Process item modifications if provided
    if (itemModifications && itemModifications.length > 0) {
      for (const mod of itemModifications) {
        if (mod.billItemId) {
          const targetItem = existingBill.items.find((bi) => bi.id === mod.billItemId)
          if (targetItem) {
            if (mod.quantity === 0) {
              // Delete or remove item from bill
              await prisma.billItem.delete({ where: { id: targetItem.id } })
              await prisma.auditEvent.create({
                data: {
                  eventType: 'BILL_ITEM_REMOVED',
                  resourceType: 'Bill',
                  resourceId: existingBill.id,
                  restaurantId: diningSession.restaurantId,
                  actorUserId: sessionUser!.sub,
                  metadata: {
                    sessionId,
                    billItemId: targetItem.id,
                    itemName: targetItem.name,
                    oldQuantity: targetItem.quantity,
                    newQuantity: 0,
                    timestamp: new Date().toISOString(),
                  },
                },
              })
            } else if (mod.quantity !== targetItem.quantity) {
              // Update quantity
              const newUnitPrice = mod.unitPrice !== undefined ? new Prisma.Decimal(mod.unitPrice) : targetItem.unitPrice
              const newSubtotal = newUnitPrice.mul(mod.quantity)

              await prisma.billItem.update({
                where: { id: targetItem.id },
                data: {
                  quantity: mod.quantity,
                  unitPrice: newUnitPrice,
                  subtotal: newSubtotal,
                  notes: mod.notes !== undefined ? mod.notes : targetItem.notes,
                },
              })

              await prisma.auditEvent.create({
                data: {
                  eventType: 'BILL_ITEM_QUANTITY_CHANGED',
                  resourceType: 'Bill',
                  resourceId: existingBill.id,
                  restaurantId: diningSession.restaurantId,
                  actorUserId: sessionUser!.sub,
                  metadata: {
                    sessionId,
                    billItemId: targetItem.id,
                    itemName: targetItem.name,
                    oldQuantity: targetItem.quantity,
                    newQuantity: mod.quantity,
                    oldSubtotal: targetItem.subtotal.toString(),
                    newSubtotal: newSubtotal.toString(),
                    timestamp: new Date().toISOString(),
                  },
                },
              })
            }
          }
        } else if (mod.menuItemId || mod.name) {
          // Add new adjustment dish item to bill
          let itemName = mod.name || 'Adjustment Item'
          let unitPriceDecimal = new Prisma.Decimal(mod.unitPrice || 0)

          if (mod.menuItemId) {
            const dbMenuItem = await prisma.menuItem.findUnique({
              where: { id: mod.menuItemId },
            })
            if (dbMenuItem && dbMenuItem.restaurantId === diningSession.restaurantId) {
              itemName = dbMenuItem.name
              if (mod.unitPrice === undefined) {
                unitPriceDecimal = new Prisma.Decimal(dbMenuItem.price)
              }
            }
          }

          const subtotalDecimal = unitPriceDecimal.mul(mod.quantity)

          const newBillItem = await prisma.billItem.create({
            data: {
              billId: existingBill.id,
              menuItemId: mod.menuItemId || null,
              name: itemName,
              quantity: mod.quantity,
              unitPrice: unitPriceDecimal,
              subtotal: subtotalDecimal,
              isAdjustment: true,
              notes: mod.notes || null,
            },
          })

          await prisma.auditEvent.create({
            data: {
              eventType: 'BILL_ITEM_ADDED',
              resourceType: 'Bill',
              resourceId: existingBill.id,
              restaurantId: diningSession.restaurantId,
              actorUserId: sessionUser!.sub,
              metadata: {
                sessionId,
                billItemId: newBillItem.id,
                itemName: newBillItem.name,
                quantity: newBillItem.quantity,
                unitPrice: unitPriceDecimal.toString(),
                subtotal: subtotalDecimal.toString(),
                timestamp: new Date().toISOString(),
              },
            },
          })
        }
      }
    }

    // Fetch updated bill items to calculate fresh Food Subtotal
    const updatedBillItems = await prisma.billItem.findMany({
      where: { billId: existingBill.id },
    })

    let foodSubtotal = new Prisma.Decimal(0.0)
    for (const bi of updatedBillItems) {
      if (bi.quantity > 0) {
        const sub = new Prisma.Decimal(bi.unitPrice).mul(bi.quantity)
        foodSubtotal = foodSubtotal.add(sub)
      }
    }

    const updatedServiceCharge = serviceCharge !== undefined ? new Prisma.Decimal(serviceCharge) : new Prisma.Decimal(existingBill.serviceCharge)
    const updatedTaxRate = taxRate !== undefined ? new Prisma.Decimal(taxRate) : new Prisma.Decimal(existingBill.taxRate)
    const updatedDiscount = discountAmount !== undefined ? new Prisma.Decimal(discountAmount) : new Prisma.Decimal(existingBill.discountAmount)
    const updatedOtherCharge = otherCharge !== undefined ? new Prisma.Decimal(otherCharge) : new Prisma.Decimal(existingBill.otherCharge)

    // Recalculate Tax & Grand Total
    const taxableBase = foodSubtotal.add(updatedServiceCharge).sub(updatedDiscount)
    const normalizedTaxable = taxableBase.isNegative() ? new Prisma.Decimal(0) : taxableBase
    const calculatedTaxAmount = normalizedTaxable.mul(updatedTaxRate).div(100)
    const grandTotal = foodSubtotal
      .add(updatedServiceCharge)
      .add(calculatedTaxAmount)
      .add(updatedOtherCharge)
      .sub(updatedDiscount)

    const finalGrandTotal = grandTotal.isNegative() ? new Prisma.Decimal(0) : grandTotal

    const updatedBill = await prisma.bill.update({
      where: { id: existingBill.id },
      data: {
        subtotal: foodSubtotal,
        serviceCharge: updatedServiceCharge,
        taxRate: updatedTaxRate,
        taxAmount: calculatedTaxAmount,
        discountAmount: updatedDiscount,
        otherCharge: updatedOtherCharge,
        grandTotal: finalGrandTotal,
        notes: notes !== undefined ? notes : existingBill.notes,
      },
      include: { items: true },
    })

    // Log financial adjustment audit events
    if (serviceCharge !== undefined && !new Prisma.Decimal(serviceCharge).equals(existingBill.serviceCharge)) {
      await prisma.auditEvent.create({
        data: {
          eventType: 'SERVICE_CHARGE_UPDATED',
          resourceType: 'Bill',
          resourceId: updatedBill.id,
          restaurantId: diningSession.restaurantId,
          actorUserId: sessionUser!.sub,
          metadata: {
            sessionId,
            oldValue: existingBill.serviceCharge.toString(),
            newValue: updatedServiceCharge.toString(),
            timestamp: new Date().toISOString(),
          },
        },
      })
    }

    if (taxRate !== undefined && !new Prisma.Decimal(taxRate).equals(existingBill.taxRate)) {
      await prisma.auditEvent.create({
        data: {
          eventType: 'TAX_UPDATED',
          resourceType: 'Bill',
          resourceId: updatedBill.id,
          restaurantId: diningSession.restaurantId,
          actorUserId: sessionUser!.sub,
          metadata: {
            sessionId,
            oldValue: existingBill.taxRate.toString(),
            newValue: updatedTaxRate.toString(),
            timestamp: new Date().toISOString(),
          },
        },
      })
    }

    if (discountAmount !== undefined && !new Prisma.Decimal(discountAmount).equals(existingBill.discountAmount)) {
      await prisma.auditEvent.create({
        data: {
          eventType: 'DISCOUNT_UPDATED',
          resourceType: 'Bill',
          resourceId: updatedBill.id,
          restaurantId: diningSession.restaurantId,
          actorUserId: sessionUser!.sub,
          metadata: {
            sessionId,
            oldValue: existingBill.discountAmount.toString(),
            newValue: updatedDiscount.toString(),
            timestamp: new Date().toISOString(),
          },
        },
      })
    }

    if (otherCharge !== undefined && !new Prisma.Decimal(otherCharge).equals(existingBill.otherCharge)) {
      await prisma.auditEvent.create({
        data: {
          eventType: 'OTHER_CHARGE_UPDATED',
          resourceType: 'Bill',
          resourceId: updatedBill.id,
          restaurantId: diningSession.restaurantId,
          actorUserId: sessionUser!.sub,
          metadata: {
            sessionId,
            oldValue: existingBill.otherCharge.toString(),
            newValue: updatedOtherCharge.toString(),
            timestamp: new Date().toISOString(),
          },
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Bill and line items adjusted successfully',
      bill: updatedBill,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    console.error('Error in PATCH /api/staff/bills/[sessionId]:', error)
    return NextResponse.json({ success: false, error: 'Failed to update bill' }, { status: 500 })
  }
}
