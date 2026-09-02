import { z } from 'zod'

export const confirmPaymentSchema = z.object({
  paymentMethod: z.enum(['CASH', 'CARD', 'OTHER']).default('CASH'),
  amount: z.number().positive('Payment amount must be positive').optional(),
  notes: z.string().optional(),
})

export type ConfirmPaymentInput = z.infer<typeof confirmPaymentSchema>
