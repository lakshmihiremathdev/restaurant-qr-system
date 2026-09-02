import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { createDiningGroupSchema } from '@/lib/validations/dining'
import { generateUniqueJoinCode } from '@/lib/auth/join-code'

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    if (!sessionUser || sessionUser.role !== 'CUSTOMER') {
      return NextResponse.json({ success: false, error: 'Customer authentication required' }, { status: 401 })
    }

    const body = await req.json()
    const validation = createDiningGroupSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input parameters', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { qrIdentifier, name } = validation.data

    // Resolve physical table from QR
    const table = await prisma.table.findUnique({
      where: { qrCodeIdentifier: qrIdentifier },
      include: {
        restaurant: { select: { id: true, name: true, isActive: true } },
        tableGroup: { select: { id: true, name: true } },
      },
    })

    if (!table) {
      return NextResponse.json({ success: false, error: 'Invalid or expired QR code' }, { status: 404 })
    }

    if (!table.restaurant.isActive) {
      return NextResponse.json(
        { success: false, error: 'Restaurant is currently inactive or not taking orders' },
        { status: 403 }
      )
    }

    // Find or create active DiningSession
    let diningSession = await prisma.diningSession.findFirst({
      where: {
        restaurantId: table.restaurantId,
        status: 'ACTIVE',
        OR: [
          ...(table.tableGroupId ? [{ tableGroupId: table.tableGroupId }] : []),
          { tableId: table.id },
        ],
      },
    })

    if (!diningSession) {
      diningSession = await prisma.diningSession.create({
        data: {
          restaurantId: table.restaurantId,
          tableId: table.tableGroupId ? null : table.id,
          tableGroupId: table.tableGroupId || null,
          status: 'ACTIVE',
        },
      })

      // Mark table OCCUPIED
      await prisma.table.update({
        where: { id: table.id },
        data: { status: 'OCCUPIED' },
      })
    }

    // Check if customer already belongs to an active group in ANY active session
    const existingMembership = await prisma.groupMember.findFirst({
      where: {
        userId: sessionUser.sub,
        diningGroup: {
          status: 'ACTIVE',
          session: { status: { in: ['ACTIVE', 'BILL_REQUESTED'] } },
        },
      },
      include: {
        diningGroup: {
          include: {
            session: {
              include: { table: true, tableGroup: true },
            },
          },
        },
      },
    })

    if (existingMembership) {
      // If customer is already in this session's group, return it
      if (existingMembership.diningGroup.sessionId === diningSession.id) {
        return NextResponse.json({
          success: true,
          message: 'Already member of an active group in this session',
          data: {
            groupId: existingMembership.diningGroup.id,
            joinCode: existingMembership.diningGroup.joinCode,
            sessionId: diningSession.id,
          },
        })
      }
    }

    // Generate unique Join Code
    const joinCode = await generateUniqueJoinCode()

    // Create DiningGroup
    const groupName = name || `Group (${table.tableGroup ? table.tableGroup.name : `Table ${table.tableNumber}`})`

    const newGroup = await prisma.diningGroup.create({
      data: {
        joinCode,
        status: 'ACTIVE',
        restaurantId: table.restaurantId,
        sessionId: diningSession.id,
        members: {
          create: {
            userId: sessionUser.sub,
          },
        },
      },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, phone: true } },
          },
        },
        session: {
          include: {
            table: { select: { id: true, tableNumber: true, capacity: true } },
            tableGroup: { select: { id: true, name: true } },
          },
        },
        restaurant: { select: { id: true, name: true } },
      },
    })

    // Audit Log
    await prisma.auditEvent.create({
      data: {
        eventType: 'TABLE_GROUP_CREATED',
        resourceType: 'DiningGroup',
        resourceId: newGroup.id,
        restaurantId: table.restaurantId,
        actorUserId: sessionUser.sub,
        metadata: { joinCode, name: groupName, tableNumber: table.tableNumber },
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: {
          groupId: newGroup.id,
          groupName,
          joinCode: newGroup.joinCode,
          status: newGroup.status,
          restaurant: newGroup.restaurant,
          session: newGroup.session,
          members: newGroup.members.map((m) => ({
            id: m.id,
            userId: m.userId,
            name: m.user.name || 'Guest Customer',
            phone: m.user.phone,
            joinedAt: m.joinedAt,
            isSelf: m.userId === sessionUser.sub,
          })),
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Error in POST /api/customer/dining-group:', error)
    return NextResponse.json({ success: false, error: 'Failed to create dining group' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    if (!sessionUser || sessionUser.role !== 'CUSTOMER') {
      return NextResponse.json({ success: false, error: 'Customer authentication required' }, { status: 401 })
    }

    const memberRecord = await prisma.groupMember.findFirst({
      where: {
        userId: sessionUser.sub,
        diningGroup: {
          status: 'ACTIVE',
          session: { status: { in: ['ACTIVE', 'BILL_REQUESTED'] } },
        },
      },
      include: {
        diningGroup: {
          include: {
            restaurant: { select: { id: true, name: true, slug: true, phone: true, currency: true } },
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
              orderBy: { joinedAt: 'asc' },
            },
          },
        },
      },
    })

    if (!memberRecord) {
      return NextResponse.json({ success: true, data: null })
    }

    const { diningGroup } = memberRecord

    return NextResponse.json({
      success: true,
      data: {
        groupId: diningGroup.id,
        joinCode: diningGroup.joinCode,
        status: diningGroup.status,
        restaurant: diningGroup.restaurant,
        session: {
          id: diningGroup.session.id,
          status: diningGroup.session.status,
          startTime: diningGroup.session.startTime,
          table: diningGroup.session.table,
          tableGroup: diningGroup.session.tableGroup,
        },
        members: diningGroup.members.map((m) => ({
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
    console.error('Error in GET /api/customer/dining-group:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
