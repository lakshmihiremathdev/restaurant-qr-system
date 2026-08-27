import { SessionPayload } from '@/lib/auth/jwt'
import prisma from '@/lib/prisma'
import { Role } from '@prisma/client'

export class UnauthorizedError extends Error {
  constructor(message: string = 'Unauthorized') {
    super(message)
    this.name = 'UnauthorizedError'
  }
}

export class ForbiddenError extends Error {
  constructor(message: string = 'Forbidden: Access denied') {
    super(message)
    this.name = 'ForbiddenError'
  }
}

/**
 * Validates that the session role is explicitly listed in allowedRoles.
 * Note: Roles are NOT hierarchical. No "higher role automatically has lower permission".
 */
export function assertRole(session: SessionPayload | null, allowedRoles: Role[]): SessionPayload {
  if (!session) {
    throw new UnauthorizedError('Authentication required')
  }

  if (!allowedRoles.includes(session.role)) {
    throw new ForbiddenError(`Role ${session.role} is not authorized for this operation`)
  }

  return session
}

/**
 * Validates tenant isolation for STAFF, KITCHEN, and MANAGER roles.
 * - Customer: User.restaurantId is null.
 * - STAFF/KITCHEN/MANAGER: Must match resourceRestaurantId.
 * - SUPER_ADMIN: Must supply a valid targetRestaurantId which is validated against the database.
 */
export async function assertRestaurantAccess(
  session: SessionPayload | null,
  resourceRestaurantId: string
): Promise<void> {
  if (!session) {
    throw new UnauthorizedError('Authentication required')
  }

  if (session.role === 'SUPER_ADMIN') {
    // SUPER_ADMIN has restaurantId = null. Validate that resourceRestaurantId actually exists.
    const exists = await prisma.restaurant.findUnique({
      where: { id: resourceRestaurantId },
      select: { id: true },
    })

    if (!exists) {
      throw new ForbiddenError('Target restaurant does not exist')
    }

    return
  }

  if (session.role === 'CUSTOMER') {
    // Customer restaurant context comes from active DiningSession/Table, handled at session-level authorization
    return
  }

  // STAFF, KITCHEN, MANAGER must have matching restaurantId
  if (!session.restaurantId || session.restaurantId !== resourceRestaurantId) {
    throw new ForbiddenError('Cross-restaurant access denied')
  }
}

/**
 * Helper to validate a target restaurantId supplied by SUPER_ADMIN for operational tasks.
 */
export async function validateSuperAdminTargetRestaurant(
  session: SessionPayload | null,
  targetRestaurantId: string | undefined | null
): Promise<string> {
  if (!session || session.role !== 'SUPER_ADMIN') {
    throw new ForbiddenError('Super Admin authorization required')
  }

  if (!targetRestaurantId) {
    throw new ForbiddenError('Target restaurantId is required for Super Admin operational tasks')
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: targetRestaurantId },
    select: { id: true },
  })

  if (!restaurant) {
    throw new ForbiddenError('Specified target restaurant does not exist')
  }

  return restaurant.id
}
