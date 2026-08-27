import { z } from 'zod'

export const createTableSchema = z.object({
  tableNumber: z.string().min(1, 'Table number is required').max(20, 'Table number too long'),
  capacity: z.number().int().min(1, 'Capacity must be at least 1').max(50, 'Capacity cannot exceed 50').default(4),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'INACTIVE']).default('AVAILABLE'),
})

export const updateTableSchema = z.object({
  tableNumber: z.string().min(1).max(20).optional(),
  capacity: z.number().int().min(1).max(50).optional(),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'INACTIVE']).optional(),
})

export const createTableGroupSchema = z.object({
  name: z.string().min(2, 'Group name must be at least 2 characters'),
  tableIds: z.array(z.string().uuid()).min(2, 'At least 2 tables are required to create a group'),
})

export type CreateTableInput = z.infer<typeof createTableSchema>
export type UpdateTableInput = z.infer<typeof updateTableSchema>
export type CreateTableGroupInput = z.infer<typeof createTableGroupSchema>
