import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { createDiningSessionSchema } from '@/lib/validations/dining'

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    if (!sessionUser || sessionUser.role !== 'CUSTOMER') {
      return NextResponse.json({ success: false, error: 'Customer authentication required' }, { status: 401 })
    }

    const body = await req.json()
    const validation = createDiningSessionSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { qrIdentifier } = validation.data

    // Resolve physical table & restaurant from QR
    const table = await prisma.table.findUnique({
      where: { qrCodeIdentifier: qrIdentifier },
      include: {
        restaurant: {
          select: { id: true, name: true, slug: true, isActive: true, currency: true, taxRate: true },
        },
        tableGroup: {
          select: { id: true, name: true, status: true },
        },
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

    // Check for existing active session for this table / tableGroup
    let activeSession = await prisma.diningSession.findFirst({
      where: {
        restaurantId: table.restaurantId,
        status: 'ACTIVE',
        OR: [
          ...(table.tableGroupId ? [{ tableGroupId: table.tableGroupId }] : []),
          { tableId: table.id },
        ],
      },
      include: {
        table: { select: { id: true, tableNumber: true, capacity: true } },
        tableGroup: { select: { id: true, name: true } },
        diningGroups: {
          where: { status: 'ACTIVE' },
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, phone: true } },
              },
            },
          },
        },
      },
    })

    // If no active session exists, create one
    if (!activeSession) {
      activeSession = await prisma.diningSession.create({
        data: {
          restaurantId: table.restaurantId,
          tableId: table.tableGroupId ? null : table.id,
          tableGroupId: table.tableGroupId || null,
          status: 'ACTIVE',
        },
        include: {
          table: { select: { id: true, tableNumber: true, capacity: true } },
          tableGroup: { select: { id: true, name: true } },
          diningGroups: {
            where: { status: 'ACTIVE' },
            include: {
              members: {
                include: {
                  user: { select: { id: true, name: true, phone: true } },
                },
              },
            },
          },
        },
      })

      // Update table status to OCCUPIED
      await prisma.table.update({
        where: { id: table.id },
        data: { status: 'OCCUPIED' },
      })

      // Audit event
      await prisma.auditEvent.create({
        data: {
          eventType: 'STAFF_ACTION',
          resourceType: 'DiningSession',
          resourceId: activeSession.id,
          restaurantId: table.restaurantId,
          actorUserId: sessionUser.sub,
          metadata: { action: 'SESSION_CREATED', tableNumber: table.tableNumber },
        },
      })
    }

    // Check if current user is already a member of a group in this session
    let userActiveGroup = null
    for (const dGroup of activeSession.diningGroups) {
      const isMember = dGroup.members.some((m) => m.userId === sessionUser.sub)
      if (isMember) {
        userActiveGroup = dGroup
        break
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        session: {
          id: activeSession.id,
          status: activeSession.status,
          startTime: activeSession.startTime,
        },
        table: {
          id: table.id,
          tableNumber: table.tableNumber,
          capacity: table.capacity,
          qrCodeIdentifier: table.qrCodeIdentifier,
        },
        tableGroup: table.tableGroup,
        restaurant: table.restaurant,
        userActiveGroup,
      },
    })
  } catch (error: any) {
    console.error('Error in POST /api/customer/dining-session:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getSessionFromCookies()
    if (!sessionUser || sessionUser.role !== 'CUSTOMER') {
      return NextResponse.json({ success: false, error: 'Customer authentication required' }, { status: 401 })
    }

    // Find active membership for the customer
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
          include: {
            restaurant: {
              select: { id: true, name: true, slug: true, phone: true, currency: true },
            },
            session: {
              include: {
                table: { select: { id: true, tableNumber: true, capacity: true } },
                tableGroup: {
                  select: { id: true, name: true, tables: { select: { id: true, tableNumber: true } } },
                },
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
      return NextResponse.json({
        success: true,
        data: null,
      })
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
    console.error('Error in GET /api/customer/dining-session:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
