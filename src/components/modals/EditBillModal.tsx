'use client'

import React, { useState, useEffect } from 'react'
import { X, CheckCircle2, Sliders, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface EditBillModalProps {
  isOpen: boolean
  onClose: () => void
  sessionId: string | null
  billData: any | null
  onSuccess: () => void
}

export function EditBillModal({
  isOpen,
  onClose,
  sessionId,
  billData,
  onSuccess,
}: EditBillModalProps) {
  const [serviceCharge, setServiceCharge] = useState<number | string>(0)
  const [taxRate, setTaxRate] = useState<number | string>(5.0)
  const [discountAmount, setDiscountAmount] = useState<number | string>(0)
  const [otherCharge, setOtherCharge] = useState<number | string>(0)
  const [notes, setNotes] = useState('')

  // Item modifications state: array of { billItemId, menuItemId, name, quantity, unitPrice, notes }
  const [billItems, setBillItems] = useState<any[]>([])
  const [newItemName, setNewItemName] = useState('')
  const [newItemPrice, setNewItemPrice] = useState<number | string>('')
  const [newItemQty, setNewItemQty] = useState(1)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (billData) {
      setServiceCharge(Number(billData.serviceCharge || 0))
      setTaxRate(Number(billData.taxRate || 5.0))
      setDiscountAmount(Number(billData.discountAmount || 0))
      setOtherCharge(Number(billData.otherCharge || 0))
      setNotes(billData.notes || '')
      setBillItems(billData.items || [])
    }
    setNewItemName('')
    setNewItemPrice('')
    setNewItemQty(1)
    setError(null)
  }, [billData, isOpen])

  if (!isOpen || !sessionId || !billData) return null

  const handleUpdateItemQty = (billItemId: string, delta: number) => {
    setBillItems((prev) =>
      prev.map((item) => {
        if (item.id === billItemId) {
          const newQty = Math.max(0, item.quantity + delta)
          return { ...item, quantity: newQty, subtotal: Number(item.unitPrice) * newQty }
        }
        return item
      })
    )
  }

  const handleRemoveItem = (billItemId: string) => {
    setBillItems((prev) =>
      prev.map((item) => (item.id === billItemId ? { ...item, quantity: 0 } : item))
    )
  }

  const handleAddAdjustmentItem = () => {
    if (!newItemName || !newItemPrice || Number(newItemPrice) <= 0) {
      setError('Please enter a valid item name and positive price')
      return
    }

    setBillItems((prev) => [
      ...prev,
      {
        id: `temp_${Date.now()}`,
        name: newItemName,
        quantity: Number(newItemQty),
        unitPrice: Number(newItemPrice),
        subtotal: Number(newItemPrice) * Number(newItemQty),
        isAdjustment: true,
        isNew: true,
      },
    ])

    setNewItemName('')
    setNewItemPrice('')
    setNewItemQty(1)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    // Prepare item modifications array for API payload
    const itemModifications = billItems.map((item) => {
      if (item.isNew) {
        return {
          name: item.name,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
        }
      }
      return {
        billItemId: item.id,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
      }
    })

    try {
      const res = await fetch(`/api/staff/bills/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceCharge: Number(serviceCharge),
          taxRate: Number(taxRate),
          discountAmount: Number(discountAmount),
          otherCharge: Number(otherCharge),
          notes: notes || undefined,
          itemModifications,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to update bill adjustments')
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
      <div className="bg-white rounded-2xl border border-[#E8E8E6] shadow-xl w-full max-w-lg p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9A9DA3] hover:text-[#202124] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold border border-[#FFE8DF]">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#202124]">Edit Bill & Line Item Adjustments</h2>
            <p className="text-xs text-[#6B6F76] mt-0.5">
              Modify bill item quantities, add/remove items, or set service charge & discounts
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Line Item Adjustments */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B6F76]">
              Bill Line Items Correction ({billItems.filter((i) => i.quantity > 0).length})
            </h3>
            <div className="space-y-2 border border-[#E8E8E6] rounded-xl p-3 bg-[#F7F7F5]">
              {billItems.map((item) => {
                if (item.quantity === 0) return null
                return (
                  <div
                    key={item.id}
                    className="p-3 bg-white rounded-xl border border-[#E8E8E6] flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="font-bold text-[#202124]">
                        {item.name} {item.isAdjustment && '(Adjustment)'}
                      </p>
                      <p className="text-[11px] text-[#6B6F76]">
                        ₹{Number(item.unitPrice).toFixed(2)} / item
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-1 border border-[#E8E8E6] rounded-lg px-2 py-0.5 bg-[#F7F7F5]">
                        <button
                          type="button"
                          onClick={() => handleUpdateItemQty(item.id, -1)}
                          className="p-0.5 text-[#6B6F76] hover:text-[#202124] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-extrabold text-xs text-[#202124] min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateItemQty(item.id, 1)}
                          className="p-0.5 text-[#6B6F76] hover:text-[#202124] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-bold text-[#F15A3A] min-w-[60px] text-right">
                        ₹{(Number(item.unitPrice) * item.quantity).toFixed(2)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-[#9A9DA3] hover:text-[#D85C67] p-1 cursor-pointer"
                        title="Remove from bill"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}

              {/* Add Adjustment Line Item */}
              <div className="pt-3 border-t border-[#E8E8E6] space-y-2">
                <p className="text-[11px] font-bold text-[#6B6F76] uppercase">
                  Add Item Adjustment to Bill
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Item description..."
                    className="px-3 py-2 bg-white border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124]"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    placeholder="Price (₹)..."
                    className="px-3 py-2 bg-white border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124]"
                  />
                  <button
                    type="button"
                    onClick={handleAddAdjustmentItem}
                    className="px-3 py-2 bg-[#202124] hover:bg-black text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Bill Level Financial Adjustments */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B6F76]">
              Financial Adjustments & Fees
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                  Service Charge (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={serviceCharge}
                  onChange={(e) => setServiceCharge(e.target.value)}
                  placeholder="e.g. 100.00"
                  className="w-full px-3 py-2 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                  Govt. Tax Rate (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  placeholder="e.g. 5.0"
                  className="w-full px-3 py-2 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                  Discount / Concession (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                  placeholder="e.g. 50.00"
                  className="w-full px-3 py-2 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                  Other Charges (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={otherCharge}
                  onChange={(e) => setOtherCharge(e.target.value)}
                  placeholder="e.g. 20.00"
                  className="w-full px-3 py-2 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Adjustment Notes / Reason
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Guest complimentary discount..."
              className="w-full px-3 py-2 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
            />
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#E8E8E6]">
            <Button type="button" size="sm" variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" size="sm" variant="primary" disabled={loading}>
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Recalculating...' : 'Apply Adjustments'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
