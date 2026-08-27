'use client'

import React, { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { QrCode, Loader2, Utensils, AlertTriangle, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function PublicQrResolverPage({ params }: { params: Promise<{ qrIdentifier: string }> }) {
  const { qrIdentifier } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tableData, setTableData] = useState<any | null>(null)

  useEffect(() => {
    async function resolveQr() {
      try {
        const res = await fetch(`/api/public/qr/${qrIdentifier}`)
        const data = await res.json()

        if (!res.ok || !data.success) {
          setError(data.error || 'Invalid or expired QR code')
          setLoading(false)
          return
        }

        setTableData(data.data)
        setLoading(false)

        // Automatically redirect to customer dining page after 1.5 seconds
        setTimeout(() => {
          router.push(data.data.customerRedirectUrl)
        }, 1500)
      } catch (err) {
        setError('Connection error. Please try scanning again.')
        setLoading(false)
      }
    }

    resolveQr()
  }, [qrIdentifier, router])

  return (
    <div className="min-h-screen w-full bg-[#F7F7F5] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#E8E8E6] shadow-xl w-full max-w-md p-8 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF] flex items-center justify-center mx-auto shadow-xs">
          <Utensils className="w-8 h-8" />
        </div>

        {loading ? (
          <div className="space-y-3 py-4">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#F15A3A]" />
            <h2 className="text-lg font-bold text-[#202124]">Connecting to Restaurant...</h2>
            <p className="text-xs text-[#6B6F76] font-medium">Resolving table QR code details</p>
          </div>
        ) : error ? (
          <div className="space-y-4 py-2">
            <div className="w-10 h-10 rounded-full bg-[#FDEEEF] text-[#D85C67] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[#202124]">QR Code Not Found</h2>
            <p className="text-xs text-[#6B6F76] font-medium">{error}</p>
            <Button variant="primary" onClick={() => router.push('/customer')}>
              <span>Go to Guest Dining</span>
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-2 animate-in fade-in duration-300">
            <h2 className="text-xl font-bold text-[#202124]">{tableData?.restaurant?.name}</h2>
            <div className="inline-block px-4 py-1.5 rounded-full bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF] font-bold text-sm">
              {tableData?.tableNumber}
            </div>
            <p className="text-xs text-[#6B6F76]">
              Seating Capacity: {tableData?.capacity} Guests
            </p>
            <div className="p-3 bg-[#EAF7F2] border border-[#2E9B72]/30 text-[#2E9B72] rounded-xl text-xs font-bold flex items-center justify-center space-x-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Redirecting to Menu & Order Entry...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
