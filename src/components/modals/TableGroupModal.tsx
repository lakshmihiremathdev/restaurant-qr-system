'use client'

import React, { useState, useEffect } from 'react'
import { X, Layers, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface TableGroupModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  availableTables: Array<{ id: string; tableNumber: string; capacity: number; tableGroupId?: string | null }>
}

export function TableGroupModal({ isOpen, onClose, onSuccess, availableTables }: TableGroupModalProps) {
  const [name, setName] = useState('')
  const [selectedTableIds, setSelectedTableIds] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Filter out tables that are already in another group
  const unassignedTables = availableTables.filter((t) => !t.tableGroupId)

  useEffect(() => {
    setName('')
    setSelectedTableIds([])
    setError(null)
  }, [isOpen])

  if (!isOpen) return null

  const handleToggleTable = (id: string) => {
    if (selectedTableIds.includes(id)) {
      setSelectedTableIds(selectedTableIds.filter((tId) => tId !== id))
    } else {
      setSelectedTableIds([...selectedTableIds, id])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (selectedTableIds.length < 2) {
      setError('Please select at least 2 tables to form a table group.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/staff/table-groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name || `Group (${selectedTableIds.length} Tables)`,
          tableIds: selectedTableIds,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to create table group')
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
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#202124]">Combine & Group Tables</h2>
            <p className="text-xs text-[#6B6F76]">Join multiple physical tables for large party dining</p>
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
              Table Group Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. VIP Party Group (Table 04 + 05)"
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-2">
              Select 2 or More Tables ({selectedTableIds.length} Selected)
            </label>
            {unassignedTables.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] text-center text-xs text-[#6B6F76]">
                No unassigned tables available for grouping.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1">
                {unassignedTables.map((t) => {
                  const isSelected = selectedTableIds.includes(t.id)
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => handleToggleTable(t.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#F15A3A] bg-[#FFF3EE] text-[#F15A3A] ring-2 ring-[#F15A3A]/20'
                          : 'border-[#E8E8E6] bg-[#F7F7F5] text-[#202124] hover:border-[#9A9DA3]'
                      }`}
                    >
                      <span className="font-bold text-xs">{t.tableNumber}</span>
                      <span className="text-[10px] text-[#6B6F76] font-medium mt-1">Cap: {t.capacity} Guests</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#E8E8E6]">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={loading} disabled={selectedTableIds.length < 2}>
              <CheckCircle className="w-4 h-4" />
              <span>Create Table Group</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
