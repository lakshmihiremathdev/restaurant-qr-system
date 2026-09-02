import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import { createMenuItemSchema } from '@/lib/validations/menu'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Restaurant context missing' }, { status: 400 })
    }

    const { searchParams } = new URL(req.url)
    const categoryId = searchParams.get('categoryId')

    const menuItems = await prisma.menuItem.findMany({
      where: {
        restaurantId: session.restaurantId,
        ...(categoryId ? { categoryId } : {}),
      },
      include: {
        category: { select: { id: true, name: true } },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({
      success: true,
      menuItems,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to fetch menu items' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Restaurant context missing' }, { status: 400 })
    }

    const body = await req.json()
    const validation = createMenuItemSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input parameters', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { name, description, price, categoryId, imageUrl, isAvailable } = validation.data

    // Verify category belongs to this restaurant
    const category = await prisma.menuCategory.findUnique({
      where: { id: categoryId },
    })

    if (!category || category.restaurantId !== session.restaurantId) {
      return NextResponse.json(
        { success: false, error: 'Selected category does not exist in your restaurant' },
        { status: 400 }
      )
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        name,
        description: description || null,
        price: new Prisma.Decimal(price),
        categoryId,
        imageUrl: imageUrl || null,
        isAvailable,
        restaurantId: session.restaurantId,
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    })

    // Audit log
    await prisma.auditEvent.create({
      data: {
        eventType: 'MENU_UPDATED',
        resourceType: 'MenuItem',
        resourceId: menuItem.id,
        restaurantId: session.restaurantId,
        actorUserId: session.sub,
        metadata: { action: 'ITEM_CREATED', name: menuItem.name, price },
      },
    })

    return NextResponse.json({ success: true, menuItem }, { status: 201 })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to create menu item' }, { status: 500 })
  }
}
