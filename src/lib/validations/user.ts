import { z } from 'zod'

export const createAdminUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['MANAGER', 'STAFF', 'KITCHEN']),
  targetRestaurantId: z.string().uuid('Valid restaurant ID is required'),
})

export const createManagerUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['STAFF', 'KITCHEN']),
})

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  role: z.enum(['MANAGER', 'STAFF', 'KITCHEN']).optional(),
})

export type CreateAdminUserInput = z.infer<typeof createAdminUserSchema>
export type CreateManagerUserInput = z.infer<typeof createManagerUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
