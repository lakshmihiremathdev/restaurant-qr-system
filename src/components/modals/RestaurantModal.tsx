'use client'

import React, { useState, useEffect } from 'react'
import { X, Building2, Loader2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface RestaurantModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  initialData?: {
    id?: string
    name?: string
    slug?: string
    address?: string | null
    phone?: string | null
    taxRate?: number | string
    currency?: string
    isActive?: boolean
  } | null
}

export function RestaurantModal({ isOpen, onClose, onSuccess, initialData }: RestaurantModalProps) {
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [taxRate, setTaxRate] = useState<number>(5.0)
  const [currency, setCurrency] = useState('INR')
  const [isActive, setIsActive] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEdit = Boolean(initialData?.id)

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '')
      setSlug(initialData.slug || '')
      setAddress(initialData.address || '')
      setPhone(initialData.phone || '')
      setTaxRate(Number(initialData.taxRate || 5.0))
      setCurrency(initialData.currency || 'INR')
      setIsActive(initialData.isActive !== false)
    } else {
      setName('')
      setSlug('')
      setAddress('')
      setPhone('')
      setTaxRate(5.0)
      setCurrency('INR')
      setIsActive(true)
    }
    setError(null)
  }, [initialData, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const url = isEdit ? `/api/admin/restaurants/${initialData?.id}` : '/api/admin/restaurants'
      const method = isEdit ? 'PATCH' : 'POST'

      const payload: any = {
        name,
        address: address || null,
        phone: phone || null,
        taxRate: Number(taxRate),
        currency,
      }

      if (isEdit) {
        payload.isActive = isActive
      } else {
        payload.slug = slug
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Operation failed')
        setLoading(false)
        return
      }

      setLoading(false)
      onSuccess()
      onClose()
    } catch (err: any) {
      setError('Connection error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-[#E8E8E6] shadow-xl w-full max-w-lg p-6 sm:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9A9DA3] hover:text-[#202124] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold border border-[#FFE8DF]">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#202124]">
              {isEdit ? 'Edit Restaurant Setup' : 'Create New Restaurant Tenant'}
            </h2>
            <p className="text-xs text-[#6B6F76]">Configure operational details & tax rates</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Restaurant Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (!isEdit && !slug) {
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'))
                }
              }}
              placeholder="e.g. The Grand Pavilion"
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          {!isEdit && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                Unique URL Slug
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="e.g. grand-pavilion"
                className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-mono font-semibold text-[#F15A3A] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                Tax Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                required
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Contact Phone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 00000"
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Fine Dining Street"
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          {isEdit && (
            <div className="flex items-center space-x-3 pt-2">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-[#F15A3A] rounded border-[#E8E8E6] focus:ring-[#F15A3A]"
              />
              <label htmlFor="isActive" className="text-xs font-bold text-[#202124] cursor-pointer">
                Restaurant Active (Operational Access Allowed)
              </label>
            </div>
          )}

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#E8E8E6]">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={loading}>
              <CheckCircle className="w-4 h-4" />
              <span>{isEdit ? 'Save Changes' : 'Create Restaurant'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
