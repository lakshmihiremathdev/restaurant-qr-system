'use client'

import React, { useState, useEffect } from 'react'
import { X, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface MenuItemModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  categories: any[]
  initialData?: any | null
}

export function MenuItemModal({ isOpen, onClose, onSuccess, categories, initialData }: MenuItemModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState<number | string>('')
  const [categoryId, setCategoryId] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '')
      setDescription(initialData.description || '')
      setPrice(Number(initialData.price) || '')
      setCategoryId(initialData.categoryId || (categories[0]?.id || ''))
      setImageUrl(initialData.imageUrl || '')
      setIsAvailable(initialData.isAvailable !== false)
    } else {
      setName('')
      setDescription('')
      setPrice('')
      setCategoryId(categories[0]?.id || '')
      setImageUrl('')
      setIsAvailable(true)
    }
    setError(null)
  }, [initialData, isOpen, categories])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!categoryId) {
      setError('Please select a menu category')
      return
    }

    if (!price || Number(price) <= 0) {
      setError('Please enter a valid positive price')
      return
    }

    setLoading(true)

    try {
      const url = initialData ? `/api/manager/menu-items/${initialData.id}` : '/api/manager/menu-items'
      const method = initialData ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description: description || undefined,
          price: Number(price),
          categoryId,
          imageUrl: imageUrl || undefined,
          isAvailable,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to save menu item')
        setLoading(false)
        return
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError('Connection error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-[#E8E8E6] shadow-xl w-full max-w-md p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9A9DA3] hover:text-[#202124] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#202124]">
            {initialData ? 'Edit Menu Item' : 'Create Menu Item'}
          </h2>
          <p className="text-xs text-[#6B6F76] mt-0.5">
            Add or edit food dishes available for customer ordering
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Category
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            >
              <option value="" disabled>Select category...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Item Dish Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Truffle Mushroom Pasta"
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Price (INR / Currency)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 350.00"
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ingredients, preparation description..."
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Image URL (Optional)
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="checkbox"
              id="isAvailable"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="w-4 h-4 text-[#F15A3A] rounded border-[#E8E8E6] focus:ring-[#F15A3A]"
            />
            <label htmlFor="isAvailable" className="text-xs font-semibold text-[#202124] cursor-pointer">
              Available for Ordering (In Stock)
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#E8E8E6] mt-6">
            <Button type="button" size="sm" variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" size="sm" variant="primary" disabled={loading}>
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Saving...' : initialData ? 'Update Menu Item' : 'Create Menu Item'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
