import { z } from 'zod'

export const createRestaurantSchema = z.object({
  name: z.string().min(2, 'Restaurant name must be at least 2 characters'),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .max(50, 'Slug cannot exceed 50 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  address: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  taxRate: z.number().min(0, 'Tax rate must be >= 0').max(100, 'Tax rate cannot exceed 100%').default(0.0),
  currency: z.string().min(1).max(5).default('INR'),
})

export const updateRestaurantSchema = z.object({
  name: z.string().min(2, 'Restaurant name must be at least 2 characters').optional(),
  address: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  taxRate: z.number().min(0).max(100).optional(),
  currency: z.string().min(1).max(5).optional(),
  isActive: z.boolean().optional(),
})

export type CreateRestaurantInput = z.infer<typeof createRestaurantSchema>
export type UpdateRestaurantInput = z.infer<typeof updateRestaurantSchema>
