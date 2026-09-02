import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole, assertRestaurantAccess } from '@/lib/auth/authorization'
import { updateMenuCategorySchema } from '@/lib/validations/menu'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])
    const { id } = await params

    const existing = await prisma.menuCategory.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 })
    }

    await assertRestaurantAccess(session, existing.restaurantId)

    const body = await req.json()
    const validation = updateMenuCategorySchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { name, description, displayOrder, isActive } = validation.data

    if (name && name.toLowerCase() !== existing.name.toLowerCase()) {
      const duplicate = await prisma.menuCategory.findFirst({
        where: {
          restaurantId: existing.restaurantId,
          name: { equals: name, mode: 'insensitive' },
          id: { not: id },
        },
      })
      if (duplicate) {
        return NextResponse.json(
          { success: false, error: `A category named "${name}" already exists` },
          { status: 409 }
        )
      }
    }

    const updated = await prisma.menuCategory.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(displayOrder !== undefined && { displayOrder }),
        ...(isActive !== undefined && { isActive }),
      },
    })

    return NextResponse.json({ success: true, category: updated })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to update category' }, { status: 500 })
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

    const existing = await prisma.menuCategory.findUnique({
      where: { id },
      include: { _count: { select: { items: true } } },
    })

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 })
    }

    await assertRestaurantAccess(session, existing.restaurantId)

    if (existing._count.items > 0) {
      // Deactivate instead of deleting if items are associated
      await prisma.menuCategory.update({
        where: { id },
        data: { isActive: false },
      })
      return NextResponse.json({
        success: true,
        message: 'Category contains active items and was deactivated instead of deleted',
        deactivated: true,
      })
    }

    await prisma.menuCategory.delete({
      where: { id },
    })

    return NextResponse.json({ success: true, message: 'Category deleted successfully' })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to delete category' }, { status: 500 })
  }
}
