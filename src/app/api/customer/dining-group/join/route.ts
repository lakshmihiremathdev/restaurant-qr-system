import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { joinDiningGroupSchema } from '@/lib/validations/dining'

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    if (!sessionUser || sessionUser.role !== 'CUSTOMER') {
      return NextResponse.json({ success: false, error: 'Customer authentication required' }, { status: 401 })
    }

    const body = await req.json()
    const validation = joinDiningGroupSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid join code format', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { joinCode, qrIdentifier } = validation.data

    // Find active dining group matching join code
    const group = await prisma.diningGroup.findFirst({
      where: {
        joinCode,
        status: 'ACTIVE',
        session: {
          status: { in: ['ACTIVE', 'BILL_REQUESTED'] },
        },
      },
      include: {
        restaurant: { select: { id: true, name: true, isActive: true, currency: true } },
        session: {
          include: {
            table: { select: { id: true, tableNumber: true, capacity: true } },
            tableGroup: { select: { id: true, name: true } },
          },
        },
        members: {
          include: {
            user: { select: { id: true, name: true, phone: true } },
          },
        },
      },
    })

    if (!group) {
      return NextResponse.json(
        { success: false, error: 'Invalid, expired, or closed group join code' },
        { status: 404 }
      )
    }

    if (!group.restaurant.isActive) {
      return NextResponse.json(
        { success: false, error: 'Restaurant is currently inactive or not taking orders' },
        { status: 403 }
      )
    }

    // Optional QR identifier check to ensure table context compatibility
    if (qrIdentifier) {
      const table = await prisma.table.findUnique({
        where: { qrCodeIdentifier: qrIdentifier },
      })

      if (table && table.restaurantId !== group.restaurantId) {
        return NextResponse.json(
          { success: false, error: 'This join code belongs to a different restaurant' },
          { status: 403 }
        )
      }
    }

    // Check if customer is already a member
    const existingMember = group.members.find((m) => m.userId === sessionUser.sub)
    if (existingMember) {
      return NextResponse.json({
        success: true,
        message: 'You are already a member of this dining group',
        data: {
          groupId: group.id,
          joinCode: group.joinCode,
          status: group.status,
          restaurant: group.restaurant,
          session: group.session,
          members: group.members.map((m) => ({
            id: m.id,
            userId: m.userId,
            name: m.user.name || 'Guest Customer',
            phone: m.user.phone,
            joinedAt: m.joinedAt,
            isSelf: m.userId === sessionUser.sub,
          })),
        },
      })
    }

    // Add user as GroupMember
    const newMember = await prisma.groupMember.create({
      data: {
        diningGroupId: group.id,
        userId: sessionUser.sub,
      },
      include: {
        user: { select: { id: true, name: true, phone: true } },
      },
    })

    // Fetch updated members
    const updatedMembers = await prisma.groupMember.findMany({
      where: { diningGroupId: group.id },
      include: {
        user: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { joinedAt: 'asc' },
    })

    // Audit Event
    await prisma.auditEvent.create({
      data: {
        eventType: 'STAFF_ACTION',
        resourceType: 'GroupMember',
        resourceId: newMember.id,
        restaurantId: group.restaurantId,
        actorUserId: sessionUser.sub,
        metadata: { action: 'MEMBER_JOINED', joinCode: group.joinCode },
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        groupId: group.id,
        joinCode: group.joinCode,
        status: group.status,
        restaurant: group.restaurant,
        session: group.session,
        members: updatedMembers.map((m) => ({
          id: m.id,
          userId: m.userId,
          name: m.user.name || 'Guest Customer',
          phone: m.user.phone,
          joinedAt: m.joinedAt,
          isSelf: m.userId === sessionUser.sub,
        })),
      },
    })
  } catch (error: any) {
    console.error('Error in POST /api/customer/dining-group/join:', error)
    return NextResponse.json({ success: false, error: 'Failed to join dining group' }, { status: 500 })
  }
}
