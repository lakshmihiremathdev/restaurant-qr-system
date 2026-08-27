import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'
import { hashPassword } from '@/lib/auth/password'
import { createManagerUserSchema } from '@/lib/validations/user'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Manager is not assigned to a restaurant' }, { status: 403 })
    }

    const users = await prisma.user.findMany({
      where: {
        restaurantId: session.restaurantId,
        role: { in: ['STAFF', 'KITCHEN'] },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        restaurantId: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ success: true, users })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['MANAGER'])

    if (!session?.restaurantId) {
      return NextResponse.json({ success: false, error: 'Manager is not assigned to a restaurant' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = createManagerUserSchema.parse(body)

    // Check unique email
    const existing = await prisma.user.findUnique({
      where: { email: parsed.email },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Email '${parsed.email}' is already in use` },
        { status: 409 }
      )
    }

    const passwordHash = await hashPassword(parsed.password)

    const user = await prisma.user.create({
      data: {
        email: parsed.email,
        name: parsed.name,
        passwordHash,
        role: parsed.role,
        restaurantId: session.restaurantId, // Strictly scoped to Manager's restaurant
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        restaurantId: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ success: true, user }, { status: 201 })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { success: false, error: error.errors[0]?.message || 'Validation error' },
        { status: 400 }
      )
    }
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}
