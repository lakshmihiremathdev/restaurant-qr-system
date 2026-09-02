import { z } from 'zod'

export const updateBillItemSchema = z.object({
  billItemId: z.string().optional(),
  menuItemId: z.string().optional(),
  name: z.string().optional(),
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
  unitPrice: z.number().min(0, 'Unit price cannot be negative').optional(),
  notes: z.string().optional(),
})

export const updateBillSchema = z.object({
  serviceCharge: z.number().min(0, 'Service charge cannot be negative').optional(),
  taxRate: z.number().min(0, 'Tax rate cannot be negative').max(100, 'Tax rate cannot exceed 100%').optional(),
  discountAmount: z.number().min(0, 'Discount amount cannot be negative').optional(),
  otherCharge: z.number().min(0, 'Other charge cannot be negative').optional(),
  notes: z.string().optional(),
  itemModifications: z.array(updateBillItemSchema).optional(),
})

export type UpdateBillInput = z.infer<typeof updateBillSchema>
