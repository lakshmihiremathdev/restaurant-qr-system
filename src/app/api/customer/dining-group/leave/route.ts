import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionFromCookies } from '@/lib/auth/jwt'

export async function POST(req: NextRequest) {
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
        },
      },
    })

    if (!memberRecord) {
      return NextResponse.json({ success: true, message: 'Not currently in an active group' })
    }

    await prisma.groupMember.delete({
      where: { id: memberRecord.id },
    })

    return NextResponse.json({ success: true, message: 'Successfully left the dining group' })
  } catch (error: any) {
    console.error('Error in POST /api/customer/dining-group/leave:', error)
    return NextResponse.json({ success: false, error: 'Failed to leave dining group' }, { status: 500 })
  }
}
