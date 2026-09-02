'use client'

import React from 'react'
import { X, Printer, CheckCircle, Receipt, AlertCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface PrintBillModalProps {
  isOpen: boolean
  onClose: () => void
  sessionData: any | null
  billData: any | null
  onLogPrint: (sessionId: string) => Promise<void>
}

export function PrintBillModal({
  isOpen,
  onClose,
  sessionData,
  billData,
  onLogPrint,
}: PrintBillModalProps) {
  if (!isOpen || !sessionData || !billData) return null

  const restaurant = sessionData.restaurant || {}
  const tableInfo = sessionData.tableGroup
    ? `Group: ${sessionData.tableGroup.name}`
    : sessionData.table
    ? `Table #${sessionData.table.tableNumber}`
    : 'Dining Seating'

  // Flatten all served order items
  const allOrderItems: Array<{
    name: string
    quantity: number
    unitPrice: number
    subtotal: number
    notes?: string
  }> = []

  sessionData.orders?.forEach((order: any) => {
    if (order.status !== 'CANCELLED') {
      order.items?.forEach((item: any) => {
        allOrderItems.push({
          name: item.menuItem?.name || 'Dish Item',
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          subtotal: Number(item.subtotal),
          notes: item.notes,
        })
      })
    }
  })

  const subtotal = Number(billData.subtotal || 0)
  const serviceCharge = Number(billData.serviceCharge || 0)
  const taxRate = Number(billData.taxRate || 5.0)
  const taxAmount = Number(billData.taxAmount || 0)
  const discountAmount = Number(billData.discountAmount || 0)
  const otherCharge = Number(billData.otherCharge || 0)
  const grandTotal = Number(billData.grandTotal || 0)

  const handlePrint = async () => {
    try {
      await onLogPrint(sessionData.id)
      window.print()
    } catch (err) {
      console.error('Print log failed')
      window.print()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-[#E8E8E6] shadow-2xl w-full max-w-lg p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:p-0 print:border-none">
        {/* Modal Close Button (hidden in print) */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9A9DA3] hover:text-[#202124] cursor-pointer print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Printable Bill Content */}
        <div id="printable-invoice" className="space-y-6">
          {/* Invoice Header */}
          <div className="text-center border-b border-[#E8E8E6] pb-4 space-y-1">
            <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mx-auto mb-2 print:hidden border border-[#FFE8DF]">
              <Receipt className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-[#202124] tracking-tight uppercase">
              {restaurant.name || 'Restaurant Dining'}
            </h2>
            {restaurant.address && <p className="text-xs text-[#6B6F76] font-medium">{restaurant.address}</p>}
            {restaurant.phone && <p className="text-xs text-[#6B6F76] font-medium">Ph: {restaurant.phone}</p>}
            <p className="text-[10px] font-bold text-[#F15A3A] uppercase tracking-wider pt-1">
              OFFICIAL TABLE DINING INVOICE
            </p>
          </div>

          {/* Reference Meta Info */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-[#F7F7F5] p-3.5 rounded-xl border border-[#E8E8E6]">
            <div>
              <p className="text-[#9A9DA3] font-bold text-[10px] uppercase">Dining Table Context</p>
              <p className="font-extrabold text-[#202124] mt-0.5">{tableInfo}</p>
            </div>
            <div>
              <p className="text-[#9A9DA3] font-bold text-[10px] uppercase">Bill Reference ID</p>
              <p className="font-mono font-bold text-[#202124] mt-0.5">{billData.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div>
              <p className="text-[#9A9DA3] font-bold text-[10px] uppercase">Session ID</p>
              <p className="font-mono text-[#6B6F76] mt-0.5">{sessionData.id.slice(0, 8)}...</p>
            </div>
            <div>
              <p className="text-[#9A9DA3] font-bold text-[10px] uppercase">Date & Time</p>
              <p className="font-semibold text-[#6B6F76] mt-0.5">
                {new Date(billData.updatedAt || billData.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          {/* Itemized Served Dishes Table */}
          <div className="space-y-2">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-[#6B6F76]">
              Itemized Served Dishes ({allOrderItems.length})
            </h3>
            <div className="border border-[#E8E8E6] rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F7F5] border-b border-[#E8E8E6] text-[#9A9DA3] uppercase text-[10px] font-bold">
                  <tr>
                    <th className="py-2.5 px-3">Item Dish</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Price</th>
                    <th className="py-2.5 px-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E8E6] text-[#202124]">
                  {allOrderItems.map((item, idx) => (
                    <tr key={idx} className="font-medium">
                      <td className="py-2.5 px-3">
                        <p className="font-bold">{item.name}</p>
                        {item.notes && <p className="text-[10px] text-[#6B6F76] italic">"{item.notes}"</p>}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-right text-[#6B6F76]">₹{item.unitPrice.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-right font-bold">₹{item.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Financial Totals Breakdown */}
          <div className="space-y-2 pt-2 text-xs border-t border-[#E8E8E6]">
            <div className="flex justify-between text-[#6B6F76]">
              <span>Food Subtotal</span>
              <span className="font-bold text-[#202124]">₹{subtotal.toFixed(2)}</span>
            </div>

            {serviceCharge > 0 && (
              <div className="flex justify-between text-[#6B6F76]">
                <span>Service Charge</span>
                <span className="font-bold text-[#202124]">₹{serviceCharge.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-[#6B6F76]">
              <span>GST / Govt Tax ({taxRate}%)</span>
              <span className="font-bold text-[#202124]">₹{taxAmount.toFixed(2)}</span>
            </div>

            {otherCharge > 0 && (
              <div className="flex justify-between text-[#6B6F76]">
                <span>Other Charges</span>
                <span className="font-bold text-[#202124]">₹{otherCharge.toFixed(2)}</span>
              </div>
            )}

            {discountAmount > 0 && (
              <div className="flex justify-between text-[#2E9B72]">
                <span>Discount / Concession</span>
                <span className="font-bold">-₹{discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between items-center text-base font-extrabold text-[#202124] pt-2 border-t-2 border-[#202124]">
              <span>GRAND TOTAL</span>
              <span className="text-[#F15A3A]">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Offline Payment Banner */}
          <div className="p-3.5 rounded-xl bg-[#FFF3EE] border border-[#FFE8DF] text-center space-y-1">
            <p className="text-xs font-extrabold text-[#F15A3A] uppercase tracking-wide">
              PAYMENT AT RESTAURANT
            </p>
            <p className="text-[11px] text-[#6B6F76] font-medium">
              Please pay cash, card, or UPI directly to your floor waiter/staff member.
            </p>
          </div>
        </div>

        {/* Action Controls (hidden in print) */}
        <div className="mt-6 pt-4 border-t border-[#E8E8E6] flex items-center justify-end space-x-3 print:hidden">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4" />
            <span>Print Invoice Bill</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
