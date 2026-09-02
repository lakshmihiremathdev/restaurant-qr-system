'use client'

import React, { useState, useEffect } from 'react'
import { X, CheckCircle2, DollarSign, CreditCard, ShieldCheck, AlertCircle, Receipt, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface ConfirmPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  sessionData: any | null
  billData: any | null
  onSuccess: () => void
}

export function ConfirmPaymentModal({
  isOpen,
  onClose,
  sessionData,
  billData,
  onSuccess,
}: ConfirmPaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'OTHER'>('CASH')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  useEffect(() => {
    setPaymentMethod('CASH')
    setNotes('')
    setError(null)
    setSuccessMsg(null)
  }, [isOpen, billData])

  if (!isOpen || !sessionData || !billData) return null

  const restaurant = sessionData.restaurant || {}
  const tableInfo = sessionData.tableGroup
    ? `Group: ${sessionData.tableGroup.name}`
    : sessionData.table
    ? `Table #${sessionData.table.tableNumber}`
    : 'Dining Seating'

  const grandTotal = Number(billData.grandTotal || 0)

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch(`/api/staff/bills/${sessionData.id}/confirm-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethod,
          amount: grandTotal,
          notes: notes || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to confirm payment')
        setLoading(false)
        return
      }

      setSuccessMsg('Payment Confirmed ✓ Session Closed ✓ Table Released ✓')
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 1500)
    } catch (err: any) {
      setError('Connection error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-[#E8E8E6] shadow-2xl w-full max-w-md p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9A9DA3] hover:text-[#202124] cursor-pointer"
          disabled={loading}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 flex items-center space-x-3 border-b border-[#E8E8E6] pb-4">
          <div className="w-10 h-10 rounded-xl bg-[#EAF7F2] text-[#2E9B72] flex items-center justify-center font-bold border border-[#2E9B72]/30 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#202124]">Offline Payment Confirmation</h2>
            <p className="text-xs text-[#6B6F76] font-medium mt-0.5">
              Confirm offline guest payment, finalize bill, and release table seating
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-4 rounded-xl bg-[#EAF7F2] border border-[#2E9B72]/30 text-[#2E9B72] text-xs font-extrabold flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleConfirm} className="space-y-5">
          {/* Summary Box */}
          <div className="bg-[#F7F7F5] border border-[#E8E8E6] rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#9A9DA3] font-bold uppercase tracking-wider text-[10px]">Context</span>
              <span className="font-extrabold text-[#202124]">{tableInfo}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#9A9DA3] font-bold uppercase tracking-wider text-[10px]">Bill ID</span>
              <span className="font-mono font-bold text-[#6B6F76]">#{billData.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#9A9DA3] font-bold uppercase tracking-wider text-[10px]">Session Ref</span>
              <span className="font-mono text-[#6B6F76]">{sessionData.id.slice(0, 8)}...</span>
            </div>

            <div className="pt-3 border-t border-[#E8E8E6] flex justify-between items-center text-base font-extrabold text-[#202124]">
              <span>Final Server Grand Total</span>
              <span className="text-[#F15A3A] text-xl">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-2">
              Payment Method Received
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['CASH', 'CARD', 'OTHER'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                    paymentMethod === method
                      ? 'bg-[#202124] text-white border-[#202124] shadow-xs'
                      : 'bg-white text-[#6B6F76] border-[#E8E8E6] hover:bg-[#F7F7F5]'
                  }`}
                >
                  {method === 'CASH' && <DollarSign className="w-3.5 h-3.5" />}
                  {method === 'CARD' && <CreditCard className="w-3.5 h-3.5" />}
                  {method === 'OTHER' && <Receipt className="w-3.5 h-3.5" />}
                  <span>{method}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Reference Notes */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
              Payment Notes / Transaction Ref (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. POS Terminal Ref #9928"
              className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#2E9B72]"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#FFF7EC] border border-[#D89B45]/30 text-[11px] text-[#6B6F76] font-medium flex items-start space-x-2">
            <Lock className="w-4 h-4 text-[#D89B45] shrink-0 mt-0.5" />
            <span>
              Confirming payment will finalize this bill, close the dining session, and release physical table seating for new walk-in guests.
            </span>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#E8E8E6]">
            <Button type="button" size="sm" variant="ghost" onClick={onClose} disabled={loading || Boolean(successMsg)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" variant="primary" disabled={loading || Boolean(successMsg)}>
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Processing...' : `Confirm ₹${grandTotal.toFixed(2)} Payment`}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
