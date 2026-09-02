import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    if (!sessionUser || sessionUser.role !== 'CUSTOMER') {
      return NextResponse.json({ success: false, error: 'Customer authentication required' }, { status: 401 })
    }

    // Find customer's active GroupMember record & restaurant context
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
        diningGroup: {
          select: {
            restaurantId: true,
            restaurant: {
              select: { id: true, name: true, currency: true, taxRate: true, isActive: true },
            },
          },
        },
      },
    })

    if (!memberRecord) {
      return NextResponse.json(
        { success: false, error: 'No active dining session found. Please join or start a dining session.' },
        { status: 403 }
      )
    }

    const { restaurant } = memberRecord.diningGroup

    if (!restaurant.isActive) {
      return NextResponse.json(
        { success: false, error: 'Restaurant is currently inactive or not accepting orders' },
        { status: 403 }
      )
    }

    // Fetch active categories and menu items
    const categories = await prisma.menuCategory.findMany({
      where: {
        restaurantId: restaurant.id,
        isActive: true,
      },
      include: {
        items: {
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { displayOrder: 'asc' },
    })

    return NextResponse.json({
      success: true,
      restaurant,
      categories,
    })
  } catch (error: any) {
    console.error('Error in GET /api/customer/menu:', error)
    return NextResponse.json({ success: false, error: 'Failed to load menu' }, { status: 500 })
  }
}
