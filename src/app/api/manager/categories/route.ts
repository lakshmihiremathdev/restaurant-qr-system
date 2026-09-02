import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import { createMenuCategorySchema } from '@/lib/validations/menu'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Restaurant context missing' }, { status: 400 })
    }

    const categories = await prisma.menuCategory.findMany({
      where: { restaurantId: session.restaurantId },
      include: {
        _count: {
          select: { items: true },
        },
      },
      orderBy: { displayOrder: 'asc' },
    })

    return NextResponse.json({
      success: true,
      categories,
    })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to fetch categories' }, { status: 500 })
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
    const validation = createMenuCategorySchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { name, description, displayOrder, isActive } = validation.data

    // Check for duplicate category name within this restaurant
    const existing = await prisma.menuCategory.findFirst({
      where: {
        restaurantId: session.restaurantId,
        name: { equals: name, mode: 'insensitive' },
      },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: `A category named "${name}" already exists` },
        { status: 409 }
      )
    }

    const category = await prisma.menuCategory.create({
      data: {
        name,
        description: description || null,
        displayOrder,
        isActive,
        restaurantId: session.restaurantId,
      },
    })

    // Audit log
    await prisma.auditEvent.create({
      data: {
        eventType: 'MENU_UPDATED',
        resourceType: 'MenuCategory',
        resourceId: category.id,
        restaurantId: session.restaurantId,
        actorUserId: session.sub,
        metadata: { action: 'CATEGORY_CREATED', name: category.name },
      },
    })

    return NextResponse.json({ success: true, category }, { status: 201 })
  } catch (error: any) {
    if (error.name === 'UnauthorizedError' || error.name === 'ForbiddenError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 })
    }
    return NextResponse.json({ success: false, error: 'Failed to create category' }, { status: 500 })
  }
}
