'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Phone,
  ArrowRight,
  ShieldCheck,
  Utensils,
  CheckCircle,
  Clock,
  Users,
  Plus,
  Minus,
  Copy,
  LogOut,
  QrCode,
  ShoppingBag,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { CartDrawer, CartItem } from '@/components/customer/CartDrawer'

function CustomerContent() {
  const searchParams = useSearchParams()
  const qrIdentifier = searchParams.get('qrIdentifier') || ''

  // Flow steps: 'PHONE' -> 'OTP' -> 'DINING_CHOICE' -> 'ACTIVE_GROUP'
  const [step, setStep] = useState<'PHONE' | 'OTP' | 'DINING_CHOICE' | 'ACTIVE_GROUP'>('PHONE')

  // Auth state
  const [phone, setPhone] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)

  // Dining context state
  const [qrResolvedData, setQrResolvedData] = useState<any | null>(null)
  const [activeGroupData, setActiveGroupData] = useState<any | null>(null)
  const [joinCodeInput, setJoinCodeInput] = useState('')
  const [groupNameInput, setGroupNameInput] = useState('')
  const [showJoinForm, setShowJoinForm] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  // Digital Menu & Cart state
  const [categories, setCategories] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [placedOrders, setPlacedOrders] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'MENU' | 'ROSTER' | 'ORDERS'>('MENU')

  // Initial check: if already authenticated & has active group
  useEffect(() => {
    async function checkCurrentSession() {
      try {
        // If qrIdentifier exists in URL, pre-fetch table/restaurant details
        if (qrIdentifier) {
          const qrRes = await fetch(`/api/public/qr/${qrIdentifier}`)
          const qrJson = await qrRes.json()
          if (qrJson.success) {
            setQrResolvedData(qrJson.data)
          }
        }

        const groupRes = await fetch('/api/customer/dining-group')
        const groupJson = await groupRes.json()

        if (groupRes.ok && groupJson.success) {
          if (groupJson.data) {
            setActiveGroupData(groupJson.data)
            setStep('ACTIVE_GROUP')
            fetchMenuData()
            fetchActiveOrders()
          } else {
            // Already authenticated customer without an active group
            setStep('DINING_CHOICE')
          }
        }
      } catch (err) {
        console.error('Failed to check existing session:', err)
      }
    }

    checkCurrentSession()
  }, [qrIdentifier])

  // Fetch Menu Data
  const fetchMenuData = async () => {
    try {
      const res = await fetch('/api/customer/menu')
      const data = await res.json()
      if (data.success && data.categories) {
        setCategories(data.categories)
      }
    } catch (err) {
      console.error('Failed to load menu')
    }
  }

  // Fetch Placed Orders
  const fetchActiveOrders = async () => {
    try {
      const res = await fetch('/api/customer/orders')
      const data = await res.json()
      if (data.success && data.orders) {
        setPlacedOrders(data.orders)
      }
    } catch (err) {
      console.error('Failed to load active orders')
    }
  }

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (step === 'OTP' && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1)
      }, 1000)
    } else if (countdown === 0) {
      setCanResend(true)
    }
    return () => clearInterval(timer)
  }, [step, countdown])

  // Cart operations matching CartDrawer types
  const handleAddToCart = (item: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.menuItem.id === item.id)
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      }
      return [
        ...prev,
        {
          menuItem: {
            id: item.id,
            name: item.name,
            price: Number(item.price),
            description: item.description,
          },
          quantity: 1,
        },
      ]
    })
  }

  const handleUpdateCartQty = (menuItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.menuItem.id === menuItemId) {
            const newQty = item.quantity + delta
            return newQty > 0 ? { ...item, quantity: newQty } : null
          }
          return item
        })
        .filter(Boolean) as CartItem[]
    )
  }

  const handleRemoveCartItem = (menuItemId: string) => {
    setCart((prev) => prev.filter((i) => i.menuItem.id !== menuItemId))
  }

  const handleUpdateItemNotes = (menuItemId: string, notes: string) => {
    setCart((prev) =>
      prev.map((i) => (i.menuItem.id === menuItemId ? { ...i, notes } : i))
    )
  }

  const handleClearCart = () => {
    setCart([])
  }

  const handlePlaceOrder = async (notes?: string) => {
    try {
      const res = await fetch('/api/customer/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({
            menuItemId: i.menuItem.id,
            quantity: i.quantity,
            notes: i.notes || undefined,
          })),
          notes: notes || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        alert(data.error || 'Failed to place order')
        return
      }

      setCart([])
      setIsCartOpen(false)
      fetchActiveOrders()
      setActiveTab('ORDERS')
      alert('Order placed successfully! Sent to kitchen display queue.')
    } catch (err) {
      alert('Connection error. Please try placing your order again.')
    }
  }

  // Auth Handlers
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/customer/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, qrIdentifier: qrIdentifier || undefined }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to send OTP')
        setLoading(false)
        return
      }

      setStep('OTP')
      setCountdown(60)
      setCanResend(false)
    } catch (err: any) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/customer/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code: otpCode, otp: otpCode }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid OTP code')
        setLoading(false)
        return
      }

      setStep('DINING_CHOICE')
    } catch (err: any) {
      setError('Verification failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Group Handlers
  const handleStartNewGroup = async () => {
    if (!qrIdentifier) {
      setError('Please scan a table QR code to start a dining session.')
      return
    }

    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/customer/dining-group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrIdentifier,
          name: groupNameInput || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to start dining group')
        setLoading(false)
        return
      }

      setActiveGroupData(data.data)
      setStep('ACTIVE_GROUP')
      fetchMenuData()
      fetchActiveOrders()
    } catch (err: any) {
      setError('Failed to start group session.')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinExistingGroup = async () => {
    if (!joinCodeInput || joinCodeInput.length !== 6) {
      setError('Please enter a valid 6-character Join Code.')
      return
    }

    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/customer/dining-group/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ joinCode: joinCodeInput }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid or expired Join Code')
        setLoading(false)
        return
      }

      setActiveGroupData(data.data)
      setStep('ACTIVE_GROUP')
      fetchMenuData()
      fetchActiveOrders()
    } catch (err: any) {
      setError('Failed to join dining group.')
    } finally {
      setLoading(false)
    }
  }

  const handleLeaveGroup = async () => {
    if (!confirm('Are you sure you want to leave this dining party?')) return

    try {
      const res = await fetch('/api/customer/dining-group/leave', { method: 'POST' })
      if (res.ok) {
        setActiveGroupData(null)
        setCart([])
        setPlacedOrders([])
        setStep('DINING_CHOICE')
      }
    } catch (err) {
      console.error('Failed to leave group')
    }
  }

  const copyJoinCode = () => {
    if (activeGroupData?.joinCode) {
      navigator.clipboard.writeText(activeGroupData.joinCode)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    }
  }

  // Filtered menu items
  const filteredCategories = categories.filter((c) => {
    if (selectedCategory === 'ALL') return true
    return c.id === selectedCategory
  })

  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="min-h-screen w-full bg-[#F7F7F5] flex flex-col justify-between text-[#202124] p-4 sm:p-6">
      {/* Top Header */}
      <header className="max-w-md sm:max-w-4xl mx-auto w-full flex items-center justify-between py-3 border-b border-[#E8E8E6] bg-white px-4 rounded-2xl shadow-xs mb-6">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#F15A3A] text-white flex items-center justify-center font-bold shadow-xs">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-[#202124] text-base tracking-tight">
              {activeGroupData?.restaurant?.name || qrResolvedData?.restaurant?.name || 'Contactless Guest Dining'}
            </h1>
            <p className="text-[11px] text-[#6B6F76] font-medium">
              {activeGroupData?.session?.tableGroup
                ? `Group: ${activeGroupData.session.tableGroup.name}`
                : activeGroupData?.session?.table
                ? `Table #${activeGroupData.session.table.tableNumber}`
                : qrResolvedData?.tableNumber
                ? `Table #${qrResolvedData.tableNumber}`
                : 'Mobile Ordering Portal'}
            </p>
          </div>
        </div>

        {step === 'ACTIVE_GROUP' && (
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2.5 rounded-xl bg-[#FFF3EE] text-[#F15A3A] hover:bg-[#FFE8DF] border border-[#FFE8DF] transition-all cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartTotalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#F15A3A] text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                {cartTotalItems}
              </span>
            )}
          </button>
        )}
      </header>

      {/* STEP 1: PHONE NUMBER INPUT */}
      {step === 'PHONE' && (
        <main className="max-w-md mx-auto w-full my-auto py-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl border border-[#E8E8E6] shadow-xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mx-auto border border-[#FFE8DF]">
                <Phone className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-extrabold text-[#202124] tracking-tight">Welcome to Dining</h2>
              <p className="text-xs text-[#6B6F76] font-medium">
                Enter your mobile phone number to receive a secure OTP code for table ordering.
              </p>
            </div>

            {qrResolvedData && (
              <div className="p-3.5 rounded-2xl bg-[#FFF3EE] border border-[#FFE8DF] flex items-center space-x-3 text-xs">
                <div className="w-8 h-8 rounded-xl bg-white text-[#F15A3A] flex items-center justify-center font-bold shadow-xs shrink-0">
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-extrabold text-[#202124]">
                    {qrResolvedData.restaurant.name} — Table #{qrResolvedData.tableNumber}
                  </p>
                  <p className="text-[11px] text-[#6B6F76]">Seating Capacity: {qrResolvedData.capacity} Guests</p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1.5">
                  Mobile Phone Number
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#6B6F76]">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full pl-12 pr-4 py-3 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-sm font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !phone}
                className="w-full py-3 px-4 bg-[#F15A3A] hover:bg-[#E04B2C] disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-[#F15A3A]/20 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>{loading ? 'Sending OTP...' : 'Continue with Phone OTP'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </main>
      )}

      {/* STEP 2: OTP VERIFICATION */}
      {step === 'OTP' && (
        <main className="max-w-md mx-auto w-full my-auto py-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl border border-[#E8E8E6] shadow-xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF7F2] text-[#2E9B72] flex items-center justify-center mx-auto border border-[#2E9B72]/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-extrabold text-[#202124] tracking-tight">Enter Verification Code</h2>
              <p className="text-xs text-[#6B6F76] font-medium">
                Sent 6-digit code to <span className="font-bold text-[#202124]">+91 {phone}</span>
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  className="w-full text-center tracking-[0.5em] text-2xl font-extrabold py-3 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                />
                <p className="text-[10px] text-center text-[#9A9DA3] mt-2">
                  (Check server terminal for 6-digit dev mode OTP code)
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full py-3 px-4 bg-[#F15A3A] hover:bg-[#E04B2C] disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-[#F15A3A]/20 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>{loading ? 'Verifying...' : 'Verify OTP & Access Menu'}</span>
                <CheckCircle className="w-4 h-4" />
              </button>
            </form>

            <div className="text-center pt-2">
              {canResend ? (
                <button
                  onClick={handleRequestOtp}
                  className="text-xs font-bold text-[#F15A3A] hover:underline cursor-pointer"
                >
                  Resend OTP Code
                </button>
              ) : (
                <p className="text-xs text-[#9A9DA3]">Resend code in {countdown}s</p>
              )}
            </div>
          </div>
        </main>
      )}

      {/* STEP 3: DINING CHOICE */}
      {step === 'DINING_CHOICE' && (
        <main className="max-w-md mx-auto w-full my-auto py-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl border border-[#E8E8E6] shadow-xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mx-auto border border-[#FFE8DF]">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-extrabold text-[#202124] tracking-tight">Table Dining Party</h2>
              <p className="text-xs text-[#6B6F76] font-medium">
                Start a new dining party for this table or enter a 6-character Join Code from a friend.
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
                {error}
              </div>
            )}

            {!showJoinForm ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-3">
                  <h3 className="font-bold text-xs text-[#202124] uppercase tracking-wider">Option A: Start New Party</h3>
                  <input
                    type="text"
                    value={groupNameInput}
                    onChange={(e) => setGroupNameInput(e.target.value)}
                    placeholder="Party Name (e.g. Rahul's Table)"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124]"
                  />
                  <button
                    onClick={handleStartNewGroup}
                    disabled={loading || !qrIdentifier}
                    className="w-full py-3 px-4 bg-[#F15A3A] hover:bg-[#E04B2C] disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-[#F15A3A]/20 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <span>{loading ? 'Starting...' : 'Start New Table Party'}</span>
                    <Plus className="w-4 h-4" />
                  </button>
                  {!qrIdentifier && (
                    <p className="text-[10px] text-[#D85C67] font-semibold text-center">
                      (Scan a valid table QR code to start a session)
                    </p>
                  )}
                </div>

                <div className="relative text-center my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E8E8E6]"></div>
                  </div>
                  <span className="relative px-3 bg-white text-[10px] font-bold uppercase tracking-wider text-[#9A9DA3]">
                    OR
                  </span>
                </div>

                <button
                  onClick={() => setShowJoinForm(true)}
                  className="w-full py-3 px-4 bg-[#F7F7F5] hover:bg-[#E8E8E6] text-[#202124] font-bold rounded-xl text-xs transition-all border border-[#E8E8E6] flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#F15A3A]" />
                  <span>Join Friend's Table Group via Code</span>
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-4">
                <h3 className="font-bold text-xs text-[#202124] uppercase tracking-wider">Option B: Join via Code</h3>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                    6-Character Join Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="e.g. AB12CD"
                    className="w-full text-center uppercase tracking-widest font-mono font-extrabold px-3.5 py-2.5 bg-white border border-[#E8E8E6] rounded-xl text-sm text-[#202124]"
                  />
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowJoinForm(false)}
                    className="w-1/3 py-2.5 px-3 bg-white text-[#6B6F76] font-bold rounded-xl text-xs border border-[#E8E8E6]"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleJoinExistingGroup}
                    disabled={loading || joinCodeInput.length !== 6}
                    className="w-2/3 py-2.5 px-4 bg-[#F15A3A] hover:bg-[#E04B2C] disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md shadow-[#F15A3A]/20"
                  >
                    {loading ? 'Joining...' : 'Join Party'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {/* STEP 4: ACTIVE DINING GROUP & MENU BROWSER */}
      {step === 'ACTIVE_GROUP' && (
        <main className="max-w-md sm:max-w-4xl mx-auto w-full space-y-6">
          {/* Active Dining Banner */}
          <div className="bg-white rounded-2xl border border-[#E8E8E6] p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF7F2] text-[#2E9B72] flex items-center justify-center font-bold border border-[#2E9B72]/30 shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-sm text-[#202124]">
                    {activeGroupData?.session?.tableGroup
                      ? `Group: ${activeGroupData.session.tableGroup.name}`
                      : `Table #${activeGroupData?.session?.table?.tableNumber || 'Seating'}`}
                  </span>
                  <Badge variant="OCCUPIED">SESSION ACTIVE</Badge>
                </div>
                <p className="text-xs text-[#6B6F76] font-medium mt-0.5">
                  {activeGroupData?.members?.length || 1} Guests in Party
                </p>
              </div>
            </div>

            {/* Join Code Box */}
            <div className="flex items-center space-x-3 bg-[#F7F7F5] p-2.5 rounded-xl border border-[#E8E8E6]">
              <div>
                <p className="text-[9px] font-bold text-[#9A9DA3] uppercase tracking-wider">Party Join Code</p>
                <p className="text-sm font-mono font-extrabold text-[#F15A3A]">
                  {activeGroupData?.joinCode}
                </p>
              </div>
              <button
                onClick={copyJoinCode}
                className="p-1.5 rounded-lg bg-white text-[#6B6F76] hover:text-[#202124] border border-[#E8E8E6] cursor-pointer"
                title="Copy Join Code"
              >
                <Copy className="w-4 h-4" />
              </button>
              {copiedCode && <span className="text-[10px] font-bold text-[#2E9B72]">Copied!</span>}
            </div>
          </div>

          {/* Navigation Bar: MENU vs PARTY ROSTER vs ORDERS */}
          <div className="flex items-center space-x-2 border-b border-[#E8E8E6] pb-2">
            <button
              onClick={() => setActiveTab('MENU')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'MENU' ? 'bg-[#F15A3A] text-white shadow-xs' : 'bg-white text-[#6B6F76] hover:bg-[#E8E8E6]'
              }`}
            >
              Digital Menu
            </button>
            <button
              onClick={() => setActiveTab('ORDERS')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeTab === 'ORDERS' ? 'bg-[#F15A3A] text-white shadow-xs' : 'bg-white text-[#6B6F76] hover:bg-[#E8E8E6]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Track Orders ({placedOrders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('ROSTER')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'ROSTER' ? 'bg-[#F15A3A] text-white shadow-xs' : 'bg-white text-[#6B6F76] hover:bg-[#E8E8E6]'
              }`}
            >
              Party Members ({activeGroupData?.members?.length || 0})
            </button>
          </div>

          {/* TAB 1: DIGITAL MENU */}
          {activeTab === 'MENU' && (
            <div className="space-y-6">
              {/* Category Filter Pills */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    selectedCategory === 'ALL'
                      ? 'bg-[#202124] text-white'
                      : 'bg-white text-[#6B6F76] border border-[#E8E8E6] hover:bg-[#F7F7F5]'
                  }`}
                >
                  All Categories ({categories.reduce((acc, c) => acc + c.items.length, 0)})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#202124] text-white'
                        : 'bg-white text-[#6B6F76] border border-[#E8E8E6] hover:bg-[#F7F7F5]'
                    }`}
                  >
                    {cat.name} ({cat.items.length})
                  </button>
                ))}
              </div>

              {/* Menu Categories & Items List */}
              {categories.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#6B6F76] bg-white rounded-2xl border border-[#E8E8E6]">
                  No menu categories available yet.
                </div>
              ) : (
                <div className="space-y-8">
                  {filteredCategories.map((cat) => (
                    <div key={cat.id} className="space-y-4">
                      <div className="border-b border-[#E8E8E6] pb-2">
                        <h3 className="font-extrabold text-base text-[#202124]">{cat.name}</h3>
                        {cat.description && <p className="text-xs text-[#6B6F76]">{cat.description}</p>}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {cat.items.map((item: any) => {
                          const cartItem = cart.find((i) => i.menuItem.id === item.id)
                          const qty = cartItem ? cartItem.quantity : 0

                          return (
                            <div
                              key={item.id}
                              className={`p-4 rounded-2xl bg-white border transition-all flex justify-between space-x-4 ${
                                item.isAvailable
                                  ? 'border-[#E8E8E6] hover:border-[#F15A3A]/40 shadow-xs'
                                  : 'border-[#E8E8E6]/60 opacity-60 bg-[#F7F7F5]'
                              }`}
                            >
                              <div className="space-y-1 flex-1">
                                <div className="flex items-center space-x-2">
                                  <h4 className="font-bold text-sm text-[#202124]">{item.name}</h4>
                                  {!item.isAvailable && (
                                    <span className="text-[9px] font-extrabold text-[#D85C67] bg-[#FDEEEF] px-1.5 py-0.5 rounded">
                                      OUT OF STOCK
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[#6B6F76] line-clamp-2 font-medium">
                                  {item.description || 'Freshly prepared dining delicacy.'}
                                </p>
                                <p className="font-extrabold text-sm text-[#F15A3A] pt-1">
                                  ₹{Number(item.price).toFixed(2)}
                                </p>
                              </div>

                              <div className="flex flex-col justify-end shrink-0">
                                {item.isAvailable && (
                                  <div>
                                    {qty === 0 ? (
                                      <button
                                        onClick={() => handleAddToCart(item)}
                                        className="px-3.5 py-1.5 rounded-xl bg-[#FFF3EE] text-[#F15A3A] hover:bg-[#FFE8DF] border border-[#FFE8DF] font-bold text-xs flex items-center space-x-1 cursor-pointer"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>ADD</span>
                                      </button>
                                    ) : (
                                      <div className="flex items-center space-x-2 bg-[#F15A3A] text-white px-2 py-1 rounded-xl shadow-xs">
                                        <button
                                          onClick={() => handleUpdateCartQty(item.id, -1)}
                                          className="p-0.5 hover:bg-black/20 rounded cursor-pointer"
                                        >
                                          <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="font-extrabold text-xs min-w-[16px] text-center">
                                          {qty}
                                        </span>
                                        <button
                                          onClick={() => handleUpdateCartQty(item.id, 1)}
                                          className="p-0.5 hover:bg-black/20 rounded cursor-pointer"
                                        >
                                          <Plus className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PLACED ORDERS */}
          {activeTab === 'ORDERS' && (
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-[#202124] uppercase tracking-wider">
                Placed Order Tickets ({placedOrders.length})
              </h3>
              {placedOrders.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#6B6F76] bg-white rounded-2xl border border-[#E8E8E6]">
                  No orders placed for this dining session yet. Add items from the menu and place your order!
                </div>
              ) : (
                <div className="space-y-4">
                  {placedOrders.map((ord) => (
                    <div key={ord.id} className="p-5 rounded-2xl bg-white border border-[#E8E8E6] shadow-xs space-y-3">
                      <div className="flex justify-between items-center border-b border-[#E8E8E6] pb-3">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-sm text-[#202124]">
                              Order #{ord.id.slice(0, 8)}
                            </span>
                            <span className="text-xs text-[#6B6F76] font-medium">({ord.user?.name || 'Guest'})</span>
                          </div>
                          <p className="text-[11px] text-[#9A9DA3] mt-0.5">
                            {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <Badge variant={ord.status}>{ord.status}</Badge>
                      </div>

                      <div className="space-y-2">
                        {ord.items?.map((it: any) => (
                          <div key={it.id} className="flex justify-between text-xs font-medium text-[#202124]">
                            <span>{it.quantity}x {it.menuItem?.name}</span>
                            <span className="font-bold">₹{Number(it.subtotal).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#E8E8E6] flex justify-between items-center text-xs">
                        <span className="font-bold text-[#6B6F76]">Total Ticket Amount</span>
                        <span className="font-extrabold text-sm text-[#F15A3A]">
                          ₹{Number(ord.totalAmount).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PARTY MEMBERS ROSTER */}
          {activeTab === 'ROSTER' && (
            <div className="p-5 bg-white rounded-2xl border border-[#E8E8E6] space-y-4 shadow-xs">
              <div className="flex justify-between items-center border-b border-[#E8E8E6] pb-3">
                <div>
                  <h3 className="font-bold text-sm text-[#202124]">Table Party Members</h3>
                  <p className="text-xs text-[#6B6F76]">All guests dining together in this session</p>
                </div>
                <button
                  onClick={handleLeaveGroup}
                  className="px-3 py-1.5 rounded-xl bg-[#FDEEEF] text-[#D85C67] hover:bg-[#FCD8DA] font-bold text-xs border border-[#FCD8DA] flex items-center space-x-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Leave Party</span>
                </button>
              </div>

              <div className="divide-y divide-[#E8E8E6]">
                {activeGroupData?.members?.map((m: any) => (
                  <div key={m.id} className="py-3 flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold border border-[#FFE8DF]">
                        {m.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-[#202124]">
                          {m.name} {m.isSelf && '(You)'}
                        </p>
                        <p className="text-[10px] text-[#6B6F76]">+91 {m.phone || 'Guest'}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-[#2E9B72] bg-[#EAF7F2] px-2 py-0.5 rounded border border-[#2E9B72]/30">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      )}

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onUpdateNotes={handleUpdateItemNotes}
        onClearCart={handleClearCart}
        onSubmitOrder={handlePlaceOrder}
        restaurantName={activeGroupData?.restaurant?.name || qrResolvedData?.restaurant?.name || 'Restaurant'}
      />

      {/* Footer */}
      <footer className="max-w-md sm:max-w-4xl mx-auto w-full text-center py-4 text-xs text-[#9A9DA3] font-medium border-t border-[#E8E8E6] mt-8">
        © 2026 DinePulse Guest Dining System. Multi-table grouping active.
      </footer>
    </div>
  )
}

export default function CustomerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs font-bold text-[#6B6F76]">
          Loading customer dining portal...
        </div>
      }
    >
      <CustomerContent />
    </Suspense>
  )
}
