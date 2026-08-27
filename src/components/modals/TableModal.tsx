'use client'

import React, { useState, useEffect } from 'react'
import { X, UtensilsCrossed, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface TableModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  initialData?: {
    id?: string
    tableNumber?: string
    capacity?: number
    status?: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'INACTIVE'
  } | null
}

export function TableModal({ isOpen, onClose, onSuccess, initialData }: TableModalProps) {
  const [tableNumber, setTableNumber] = useState('')
  const [capacity, setCapacity] = useState(4)
  const [status, setStatus] = useState<'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'INACTIVE'>('AVAILABLE')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEdit = Boolean(initialData?.id)

  useEffect(() => {
    if (initialData) {
      setTableNumber(initialData.tableNumber || '')
      setCapacity(initialData.capacity || 4)
      setStatus(initialData.status || 'AVAILABLE')
    } else {
      setTableNumber('')
      setCapacity(4)
      setStatus('AVAILABLE')
    }
    setError(null)
  }, [initialData, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const url = isEdit ? `/api/manager/tables/${initialData?.id}` : '/api/manager/tables'
      const method = isEdit ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableNumber, capacity: Number(capacity), status }),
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
      <div className="bg-white rounded-2xl border border-[#E8E8E6] shadow-xl w-full max-w-md p-6 sm:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9A9DA3] hover:text-[#202124] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold border border-[#FFE8DF]">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#202124]">
              {isEdit ? 'Edit Dining Table' : 'Create Physical Table'}
            </h2>
            <p className="text-xs text-[#6B6F76]">Configure table identifier and seating capacity</p>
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
              Table Number / Identifier
            </label>
            <input
              type="text"
              required
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="e.g. Table 05 or T-12"
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Seating Capacity (Guests)
            </label>
            <input
              type="number"
              min="1"
              max="50"
              required
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Table Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            >
              <option value="AVAILABLE">AVAILABLE (Ready for guests)</option>
              <option value="OCCUPIED">OCCUPIED (Dining in progress)</option>
              <option value="RESERVED">RESERVED (Pre-booked)</option>
              <option value="INACTIVE">INACTIVE (Out of service)</option>
            </select>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#E8E8E6]">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={loading}>
              <CheckCircle className="w-4 h-4" />
              <span>{isEdit ? 'Save Changes' : 'Create Table'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
