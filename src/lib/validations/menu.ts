import { z } from 'zod'

export const createMenuCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(50, 'Name must be under 50 characters'),
  description: z.string().optional(),
  displayOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
})

export const updateMenuCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(50, 'Name must be under 50 characters').optional(),
  description: z.string().optional().nullable(),
  displayOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
})

export const createMenuItemSchema = z.object({
  name: z.string().min(1, 'Item name is required').max(100, 'Name must be under 100 characters'),
  description: z.string().optional(),
  price: z.number().positive('Price must be greater than 0'),
  categoryId: z.string().uuid('Invalid category selected'),
  imageUrl: z.string().url('Invalid image URL format').optional().or(z.literal('')),
  isAvailable: z.boolean().default(true),
})

export const updateMenuItemSchema = z.object({
  name: z.string().min(1, 'Item name is required').max(100, 'Name must be under 100 characters').optional(),
  description: z.string().optional().nullable(),
  price: z.number().positive('Price must be greater than 0').optional(),
  categoryId: z.string().uuid('Invalid category selected').optional(),
  imageUrl: z.string().url('Invalid image URL format').optional().or(z.literal('')).nullable(),
  isAvailable: z.boolean().optional(),
})
