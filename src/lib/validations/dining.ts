import { z } from 'zod'

export const createDiningSessionSchema = z.object({
  qrIdentifier: z.string().min(1, 'QR code identifier is required'),
})

export const createDiningGroupSchema = z.object({
  qrIdentifier: z.string().min(1, 'QR code identifier is required'),
  name: z.string().min(1, 'Group name cannot be empty').max(50, 'Group name too long').optional(),
})

export const joinDiningGroupSchema = z.object({
  joinCode: z
    .string()
    .min(4, 'Join code must be at least 4 characters')
    .max(10, 'Join code is too long')
    .transform((val) => val.trim().toUpperCase()),
  qrIdentifier: z.string().optional(),
})

export type CreateDiningSessionInput = z.infer<typeof createDiningSessionSchema>
export type CreateDiningGroupInput = z.infer<typeof createDiningGroupSchema>
export type JoinDiningGroupInput = z.infer<typeof joinDiningGroupSchema>
