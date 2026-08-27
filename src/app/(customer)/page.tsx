'use client'

import React, { useState, useEffect } from 'react'
import { Phone, ArrowRight, ShieldCheck, RefreshCw, Utensils, ShoppingBag, Receipt, CheckCircle, Clock, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default function CustomerPage() {
  const [step, setStep] = useState<'PHONE' | 'OTP' | 'SESSION'>('PHONE')
  const [phone, setPhone] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [cartCount, setCartCount] = useState(2)

  // Timer for OTP resend
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (step === 'OTP' && countdown > 0) {
      timer = setInterval(() => setCountdown((prev) => prev - 1), 1000)
    } else if (countdown === 0) {
      setCanResend(true)
    }
    return () => clearInterval(timer)
  }, [step, countdown])

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!phone || phone.length < 8) {
      setError('Please enter a valid phone number.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/customer/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to send OTP. Please try again.')
        setLoading(false)
        return
      }

      setStep('OTP')
      setCountdown(60)
      setCanResend(false)
      setLoading(false)
    } catch (err) {
      setError('Connection error. Please try again.')
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (otpCode.length !== 6) {
      setError('Please enter the 6-digit OTP code.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/customer/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code: otpCode }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid OTP code. Please try again.')
        setLoading(false)
        return
      }

      setStep('SESSION')
      setLoading(false)
    } catch (err) {
      setError('Verification failed. Please try again.')
      setLoading(false)
    }
  }

  const handleResend = () => {
    setOtpCode('')
    setCountdown(60)
    setCanResend(false)
    setError(null)
    handleRequestOtp(new Event('submit') as any)
  }

  const menuItems = [
    {
      id: 'm1',
      name: 'Paneer Tikka Platter',
      category: 'STARTERS',
      price: '₹380.00',
      description: 'Marinated cottage cheese cubes grilled over charcoal with bell peppers.',
      badge: 'Bestseller',
    },
    {
      id: 'm2',
      name: 'Butter Chicken Special',
      category: 'MAIN_COURSE',
      price: '₹640.00',
      description: 'Tender chicken slow-cooked in rich tomato butter gravy.',
      badge: 'Chef Choice',
    },
    {
      id: 'm3',
      name: 'Garlic Butter Naan',
      category: 'BREADS',
      price: '₹80.00',
      description: 'Leavened flatbread brushed with fresh garlic and melted butter.',
      badge: 'Popular',
    },
    {
      id: 'm4',
      name: 'Mango Lassi Chilled',
      category: 'BEVERAGES',
      price: '₹140.00',
      description: 'Traditional yogurt smoothie blended with sweet Alphonso mango pulp.',
      badge: 'Refreshing',
    },
  ]

  const filteredMenu = selectedCategory === 'ALL'
    ? menuItems
    : menuItems.filter((i) => i.category === selectedCategory)

  return (
    <div className="min-h-screen bg-[#F7F7F5] flex flex-col items-center justify-between p-4 sm:p-6">
      {/* Header */}
      <header className="w-full max-w-md flex items-center justify-between py-4 border-b border-[#E8E8E6] bg-white px-4 rounded-2xl shadow-xs mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#F15A3A] text-white flex items-center justify-center font-bold">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-[#202124] text-sm">DinePulse Ordering</h1>
            <p className="text-xs text-[#6B6F76] font-medium">Table #04 • The Grand Pavilion</p>
          </div>
        </div>
        <Badge variant="AVAILABLE">TABLE #04</Badge>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-md flex-1 flex flex-col justify-center my-2 space-y-4">
        {step === 'PHONE' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-[#E8E8E6]">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mx-auto mb-3 border border-[#FFE8DF]">
                <Phone className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-[#202124]">Guest Mobile Authentication</h2>
              <p className="text-xs text-[#6B6F76] mt-1 font-medium">
                Enter your phone number to access digital menu & place orders
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1.5">
                  Mobile Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-[#202124] text-base font-semibold focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#F15A3A] hover:bg-[#D94829] text-white font-semibold rounded-xl shadow-sm shadow-[#F15A3A]/20 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? 'Sending OTP...' : 'Continue to Menu'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {step === 'OTP' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-[#E8E8E6]">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mx-auto mb-3 border border-[#FFE8DF]">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-[#202124]">Enter OTP Verification Code</h2>
              <p className="text-xs text-[#6B6F76] mt-1 font-medium">
                Sent verification code to <span className="font-bold text-[#202124]">{phone}</span>
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit code"
                  className="w-full px-4 py-3.5 text-center tracking-[0.5em] text-2xl font-bold bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full py-3.5 bg-[#F15A3A] hover:bg-[#D94829] text-white font-semibold rounded-xl shadow-sm flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? 'Verifying...' : 'Verify & Browse Menu'}</span>
                <CheckCircle className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 text-center">
              {canResend ? (
                <button
                  onClick={handleResend}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#F15A3A] hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Resend OTP Code</span>
                </button>
              ) : (
                <p className="text-xs text-[#9A9DA3] font-medium flex items-center justify-center space-x-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Resend available in {countdown}s</span>
                </p>
              )}
            </div>
          </div>
        )}

        {step === 'SESSION' && (
          <div className="space-y-4">
            {/* Category Navigation Pills */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
              {['ALL', 'STARTERS', 'MAIN_COURSE', 'BREADS', 'BEVERAGES'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#F15A3A] text-white shadow-xs'
                      : 'bg-white text-[#6B6F76] border border-[#E8E8E6] hover:bg-[#FFF3EE]'
                  }`}
                >
                  {cat.replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Food Menu Item List */}
            <div className="space-y-3">
              {filteredMenu.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl p-4 border border-[#E8E8E6] shadow-xs flex items-center justify-between">
                  <div className="pr-3 flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-bold text-[#202124] text-sm">{item.name}</h4>
                      <span className="text-[10px] font-bold text-[#F15A3A] bg-[#FFF3EE] px-2 py-0.5 rounded-full border border-[#FFE8DF]">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6F76] line-clamp-2 mb-2">{item.description}</p>
                    <p className="text-sm font-bold text-[#F15A3A]">{item.price}</p>
                  </div>
                  <button
                    onClick={() => setCartCount((prev) => prev + 1)}
                    className="p-2.5 bg-[#FFF3EE] text-[#F15A3A] hover:bg-[#F15A3A] hover:text-white rounded-xl font-bold transition-all border border-[#FFE8DF] shrink-0 cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Order Tracking & Bill Trigger Widget */}
            <div className="bg-white rounded-2xl p-5 border border-[#E8E8E6] shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-[#202124] text-sm">Active Order #ORD-102</h4>
                  <p className="text-xs text-[#6B6F76]">2x Paneer Tikka, 1x Naan</p>
                </div>
                <Badge variant="PREPARING">PREPARING</Badge>
              </div>

              <div className="pt-3 border-t border-[#E8E8E6] flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#9A9DA3] font-medium">Cart Total:</span>
                  <span className="text-sm font-extrabold text-[#202124] ml-1.5">₹480.00</span>
                </div>
                <button className="px-4 py-2 bg-[#FFF3EE] hover:bg-[#FFE8DF] text-[#F15A3A] text-xs font-semibold rounded-xl border border-[#FFE8DF] flex items-center space-x-1.5 cursor-pointer">
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Request Bill</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Bottom Cart Bar (when in session) */}
      {step === 'SESSION' && (
        <div className="w-full max-w-md bg-white border border-[#E8E8E6] p-3 rounded-2xl shadow-lg flex items-center justify-between mb-2">
          <div className="flex items-center space-x-3 pl-2">
            <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold relative">
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#F15A3A] text-white rounded-full text-[10px] flex items-center justify-center font-bold">
                {cartCount}
              </span>
            </div>
            <div>
              <p className="text-xs font-bold text-[#202124]">{cartCount} Items Selected</p>
              <p className="text-xs text-[#F15A3A] font-extrabold">₹480.00</p>
            </div>
          </div>
          <button className="px-5 py-2.5 bg-[#F15A3A] hover:bg-[#D94829] text-white font-semibold text-xs rounded-xl shadow-xs flex items-center space-x-1.5 cursor-pointer">
            <span>View Cart</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full max-w-md text-center py-2 text-xs text-[#9A9DA3] font-medium">
        DinePulse QR Dining Technology
      </footer>
    </div>
  )
}
