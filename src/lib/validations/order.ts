import { z } from 'zod'

export const orderItemInputSchema = z.object({
  menuItemId: z.string().uuid('Invalid menu item ID'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(50, 'Maximum 50 items per entry'),
  notes: z.string().max(200, 'Notes must be under 200 characters').optional(),
})

export const createOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1, 'Order must contain at least one item'),
  notes: z.string().max(500, 'Order notes must be under 500 characters').optional(),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED']),
})
