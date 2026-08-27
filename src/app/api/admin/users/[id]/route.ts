import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromCookies } from '@/lib/auth/jwt'
import { assertRole } from '@/lib/auth/authorization'
import prisma from '@/lib/prisma'
import { hashPassword } from '@/lib/auth/password'
import { updateUserSchema } from '@/lib/validations/user'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['SUPER_ADMIN'])

    const { id } = await params
    const existing = await prisma.user.findUnique({ where: { id } })

    if (!existing) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    const body = await req.json()
    const parsed = updateUserSchema.parse(body)

    const updateData: any = {}
    if (parsed.name) updateData.name = parsed.name
    if (parsed.role) updateData.role = parsed.role
    if (parsed.email) {
      const emailTaken = await prisma.user.findFirst({
        where: { email: parsed.email, NOT: { id } },
      })
      if (emailTaken) {
        return NextResponse.json({ success: false, error: 'Email already taken' }, { status: 409 })
      }
      updateData.email = parsed.email
    }
    if (parsed.password) {
      updateData.passwordHash = await hashPassword(parsed.password)
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        restaurantId: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ success: true, user: updated })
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

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookies()
    assertRole(session, ['SUPER_ADMIN'])

    const { id } = await params
    const existing = await prisma.user.findUnique({ where: { id } })

    if (!existing) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    await prisma.user.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'User deleted successfully' })
  } catch (error: any) {
    const status = error.name === 'UnauthorizedError' ? 401 : error.name === 'ForbiddenError' ? 403 : 500
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status })
  }
}
