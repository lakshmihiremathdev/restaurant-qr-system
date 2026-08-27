'use client'

import React from 'react'
import { X, Printer, QrCode, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface PrintQrModalProps {
  isOpen: boolean
  onClose: () => void
  table: {
    id: string
    tableNumber: string
    qrCodeIdentifier: string
    capacity: number
  } | null
  restaurantName?: string
  onRegenerateQr?: (id: string) => void
}

export function PrintQrModal({ isOpen, onClose, table, restaurantName = 'DinePulse Restaurant', onRegenerateQr }: PrintQrModalProps) {
  if (!isOpen || !table) return null

  const targetUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/qr/${table.qrCodeIdentifier}`
    : `/qr/${table.qrCodeIdentifier}`

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-[#E8E8E6] shadow-xl w-full max-w-md p-6 sm:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9A9DA3] hover:text-[#202124] cursor-pointer print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6 print:mb-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FFF3EE] text-[#F15A3A] mb-2 border border-[#FFE8DF]">
            <QrCode className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-[#202124]">{restaurantName}</h2>
          <p className="text-xs text-[#6B6F76] font-medium">Printable Dining Table QR Code Card</p>
        </div>

        {/* Printable Card */}
        <div className="bg-[#F7F7F5] border-2 border-dashed border-[#E8E8E6] rounded-2xl p-6 text-center space-y-4 shadow-inner">
          <div className="bg-white p-4 rounded-xl border border-[#E8E8E6] inline-block shadow-xs">
            {/* SVG Visual Representation of QR */}
            <div className="w-44 h-44 mx-auto flex flex-col items-center justify-center bg-[#202124] text-white rounded-lg p-2 relative">
              <QrCode className="w-32 h-32 text-white" />
              <span className="text-[9px] font-mono tracking-widest text-[#FFF3EE] mt-1 uppercase">Scan to Order</span>
            </div>
          </div>

          <div>
            <div className="inline-block px-3 py-1 rounded-full bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF] font-bold text-xs uppercase tracking-wider mb-1">
              {table.tableNumber}
            </div>
            <p className="text-xs font-semibold text-[#202124]">Capacity: {table.capacity} Guests</p>
            <p className="text-[10px] font-mono text-[#9A9DA3] mt-1 break-all">
              ID: {table.qrCodeIdentifier}
            </p>
          </div>
        </div>

        <div className="pt-6 flex items-center justify-between border-t border-[#E8E8E6] mt-6 print:hidden">
          {onRegenerateQr && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                if (confirm('Regenerating QR will invalidate existing printed codes for this table. Continue?')) {
                  onRegenerateQr(table.id)
                }
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Regenerate QR</span>
            </Button>
          )}

          <div className="flex items-center space-x-2 ml-auto">
            <Button size="sm" variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button size="sm" variant="primary" onClick={handlePrint}>
              <Printer className="w-4 h-4" />
              <span>Print Card</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
