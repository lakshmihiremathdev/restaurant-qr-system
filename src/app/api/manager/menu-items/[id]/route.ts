import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole, assertRestaurantAccess } from '@/lib/auth/authorization'
import { updateMenuItemSchema } from '@/lib/validations/menu'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])
    const { id } = await params

    const existing = await prisma.menuItem.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Menu item not found' }, { status: 404 })
    }

    await assertRestaurantAccess(session, existing.restaurantId)

    const body = await req.json()
    const validation = updateMenuItemSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input parameters', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { name, description, price, categoryId, imageUrl, isAvailable } = validation.data

    if (categoryId) {
      const category = await prisma.menuCategory.findUnique({
        where: { id: categoryId },
      })
      if (!category || category.restaurantId !== existing.restaurantId) {
        return NextResponse.json(
          { success: false, error: 'Selected category does not exist in your restaurant' },
          { status: 400 }
        )
      }
    }

    const updated = await prisma.menuItem.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: new Prisma.Decimal(price) }),
        ...(categoryId !== undefined && { categoryId }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(isAvailable !== undefined && { isAvailable }),
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json({ success: true, menuItem: updated })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to update menu item' }, { status: 500 })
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

    const existing = await prisma.menuItem.findUnique({
      where: { id },
      include: { _count: { select: { orderItems: true } } },
    })

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Menu item not found' }, { status: 404 })
    }

    await assertRestaurantAccess(session, existing.restaurantId)

    if (existing._count.orderItems > 0) {
      // Soft disable item if historical orders exist
      await prisma.menuItem.update({
        where: { id },
        data: { isAvailable: false },
      })
      return NextResponse.json({
        success: true,
        message: 'Item has existing historical orders and was marked unavailable instead of deleted',
        disabled: true,
      })
    }

    await prisma.menuItem.delete({
      where: { id },
    })

    return NextResponse.json({ success: true, message: 'Menu item deleted successfully' })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to delete menu item' }, { status: 500 })
  }
}
