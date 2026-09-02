'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Phone,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Utensils,
  CheckCircle,
  Clock,
  Users,
  Plus,
  Minus,
  Copy,
  LogOut,
  QrCode,
  AlertTriangle,
  UserCheck,
  ShoppingBag,
  ChefHat,
  ChevronRight,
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
      console.error('Failed to fetch menu:', err)
    }
  }

  // Fetch Active Customer Orders
  const fetchActiveOrders = async () => {
    try {
      const res = await fetch('/api/customer/orders')
      const data = await res.json()
      if (data.success && data.orders) {
        setPlacedOrders(data.orders)
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err)
    }
  }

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

  // Step 1: Request OTP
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

  // Step 2: Verify OTP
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

      // Check if user already belongs to an active group
      const groupRes = await fetch('/api/customer/dining-group')
      const groupJson = await groupRes.json()

      if (groupJson.success && groupJson.data) {
        setActiveGroupData(groupJson.data)
        setStep('ACTIVE_GROUP')
        fetchMenuData()
        fetchActiveOrders()
      } else {
        setStep('DINING_CHOICE')
      }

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

  // Step 3A: Create New Group
  const handleCreateGroup = async () => {
    if (!qrIdentifier) {
      setError('Missing QR Code context. Please scan a restaurant table QR code first.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/customer/dining-group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrIdentifier, name: groupNameInput || undefined }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to create dining group.')
        setLoading(false)
        return
      }

      setActiveGroupData(data.data)
      setStep('ACTIVE_GROUP')
      fetchMenuData()
      fetchActiveOrders()
      setLoading(false)
    } catch (err) {
      setError('Failed to create dining group. Please try again.')
      setLoading(false)
    }
  }

  // Step 3B: Join Existing Group
  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!joinCodeInput || joinCodeInput.trim().length < 4) {
      setError('Please enter a valid 6-character Join Code.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/customer/dining-group/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ joinCode: joinCodeInput.trim().toUpperCase(), qrIdentifier }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to join dining group.')
        setLoading(false)
        return
      }

      setActiveGroupData(data.data)
      setStep('ACTIVE_GROUP')
      fetchMenuData()
      fetchActiveOrders()
      setLoading(false)
    } catch (err) {
      setError('Failed to join group. Please check the code and try again.')
      setLoading(false)
    }
  }

  // Leave Group
  const handleLeaveGroup = async () => {
    if (!confirm('Are you sure you want to leave this dining group?')) return

    setLoading(true)
    try {
      await fetch('/api/customer/dining-group/leave', { method: 'POST' })
      setActiveGroupData(null)
      setCart([])
      setStep('DINING_CHOICE')
    } catch (err) {
      console.error('Failed to leave group')
    } finally {
      setLoading(false)
    }
  }

  // Copy join code to clipboard
  const handleCopyCode = () => {
    if (activeGroupData?.joinCode) {
      navigator.clipboard.writeText(activeGroupData.joinCode)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    }
  }

  // Refresh active group members & orders
  const refreshGroupData = async () => {
    setLoading(true)
    try {
      const [groupRes, ordersRes] = await Promise.all([
        fetch('/api/customer/dining-group'),
        fetch('/api/customer/orders'),
      ])
      const groupJson = await groupRes.json()
      const ordersJson = await ordersRes.json()

      if (groupJson.success && groupJson.data) setActiveGroupData(groupJson.data)
      if (ordersJson.success && ordersJson.orders) setPlacedOrders(ordersJson.orders)
    } catch (err) {
      console.error('Refresh failed')
    } finally {
      setLoading(false)
    }
  }

  // CART MANAGEMENT
  const handleAddToCart = (item: any) => {
    setCart((prev) => {
      const existing = prev.find((ci) => ci.menuItem.id === item.id)
      if (existing) {
        return prev.map((ci) =>
          ci.menuItem.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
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

  const handleUpdateCartQuantity = (menuItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) => {
          if (ci.menuItem.id === menuItemId) {
            const newQty = ci.quantity + delta
            return newQty > 0 ? { ...ci, quantity: newQty } : null
          }
          return ci
        })
        .filter(Boolean) as CartItem[]
    )
  }

  const handleRemoveFromCart = (menuItemId: string) => {
    setCart((prev) => prev.filter((ci) => ci.menuItem.id !== menuItemId))
  }

  const handleUpdateCartNotes = (menuItemId: string, notes: string) => {
    setCart((prev) =>
      prev.map((ci) => (ci.menuItem.id === menuItemId ? { ...ci, notes } : ci))
    )
  }

  const handleSubmitOrder = async (orderNotes?: string) => {
    if (cart.length === 0) return

    const orderPayload = {
      items: cart.map((ci) => ({
        menuItemId: ci.menuItem.id,
        quantity: ci.quantity,
        notes: ci.notes || undefined,
      })),
      notes: orderNotes,
    }

    const res = await fetch('/api/customer/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    })

    const data = await res.json()

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to submit order to kitchen')
    }

    // Clear cart and refresh order history
    setCart([])
    fetchActiveOrders()
    setActiveTab('ORDERS')
  }

  // Filtered menu items by category
  const filteredCategories = categories.filter((cat) => {
    if (selectedCategory === 'ALL') return true
    return cat.id === selectedCategory
  })

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartSubtotal = cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0)

  return (
    <div className="min-h-screen bg-[#F7F7F5] flex flex-col items-center justify-between p-4 sm:p-6 font-sans pb-24">
      {/* Top Bar Header */}
      <header className="w-full max-w-md flex items-center justify-between py-3 px-4 bg-white border border-[#E8E8E6] rounded-2xl shadow-xs mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#F15A3A] text-white flex items-center justify-center font-bold">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-[#202124] text-sm truncate">
              {activeGroupData?.restaurant?.name || qrResolvedData?.restaurant?.name || 'Restaurant Ordering'}
            </h1>
            <p className="text-xs text-[#6B6F76] font-medium truncate">
              {activeGroupData?.session?.tableGroup
                ? `Group: ${activeGroupData.session.tableGroup.name}`
                : activeGroupData?.session?.table
                ? `Table #${activeGroupData.session.table.tableNumber}`
                : qrResolvedData?.tableNumber
                ? `Table #${qrResolvedData.tableNumber}`
                : 'Guest Seating Entry'}
            </p>
          </div>
        </div>
        <Badge variant="AVAILABLE">
          {activeGroupData?.session?.table
            ? `TABLE #${activeGroupData.session.table.tableNumber}`
            : qrResolvedData?.tableNumber
            ? `TABLE #${qrResolvedData.tableNumber}`
            : 'TABLE'}
        </Badge>
      </header>

      {/* Main Content Body */}
      <main className="w-full max-w-md flex-1 flex flex-col justify-center my-2 space-y-4">
        {/* STEP 1: Phone Auth Entry */}
        {step === 'PHONE' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-[#E8E8E6]">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mx-auto mb-3 border border-[#FFE8DF]">
                <Phone className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-[#202124]">Guest Mobile Authentication</h2>
              <p className="text-xs text-[#6B6F76] mt-1 font-medium">
                Enter your mobile phone number to create or join a dining group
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
                <span>{loading ? 'Sending OTP...' : 'Continue to Dining Entry'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* STEP 2: OTP Code Verification */}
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
                <span>{loading ? 'Verifying...' : 'Verify & Proceed'}</span>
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

        {/* STEP 3: Dining Choice (Start New Group vs Join Group) */}
        {step === 'DINING_CHOICE' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#E8E8E6] text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mx-auto border border-[#FFE8DF]">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[#202124]">Select Dining Group Action</h2>
              <p className="text-xs text-[#6B6F76]">
                Create a new dining group for this table or enter a join code from someone in your group.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
                {error}
              </div>
            )}

            {!showJoinForm ? (
              <div className="space-y-3">
                {/* Option 1: Start New Group */}
                <button
                  onClick={handleCreateGroup}
                  disabled={loading}
                  className="w-full p-5 bg-white hover:bg-[#FFF3EE] border-2 border-[#F15A3A] rounded-2xl text-left transition-all shadow-xs group cursor-pointer disabled:opacity-60"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-extrabold text-sm text-[#F15A3A] flex items-center space-x-2">
                      <Plus className="w-4 h-4" />
                      <span>START NEW GROUP</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#F15A3A] group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-xs text-[#6B6F76] font-medium">
                    Create a new dining group session for this table & generate a shareable Join Code.
                  </p>
                </button>

                {/* Option 2: Join Existing Group */}
                <button
                  onClick={() => setShowJoinForm(true)}
                  disabled={loading}
                  className="w-full p-5 bg-white hover:bg-[#F7F7F5] border border-[#E8E8E6] hover:border-[#202124]/30 rounded-2xl text-left transition-all shadow-xs group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-extrabold text-sm text-[#202124] flex items-center space-x-2">
                      <QrCode className="w-4 h-4 text-[#6B6F76]" />
                      <span>JOIN A GROUP</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#9A9DA3] group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-xs text-[#6B6F76] font-medium">
                    Enter the 6-character Join Code provided by someone already at your table.
                  </p>
                </button>
              </div>
            ) : (
              /* Join Group Form */
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#E8E8E6] space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-3">
                  <h3 className="font-bold text-sm text-[#202124]">Enter Group Join Code</h3>
                  <button
                    onClick={() => setShowJoinForm(false)}
                    className="text-xs text-[#9A9DA3] hover:text-[#202124] font-semibold cursor-pointer"
                  >
                    Back to choices
                  </button>
                </div>

                <form onSubmit={handleJoinGroup} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1.5">
                      6-Character Join Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                      placeholder="e.g. A7K92P"
                      className="w-full px-4 py-3 text-center tracking-[0.3em] font-mono text-xl font-bold bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || joinCodeInput.trim().length < 4}
                    className="w-full py-3.5 bg-[#F15A3A] hover:bg-[#D94829] text-white font-semibold rounded-xl shadow-xs flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
                  >
                    <span>{loading ? 'Joining Group...' : 'Join Dining Group'}</span>
                    <CheckCircle className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: Active Session Portal & Digital Menu */}
        {step === 'ACTIVE_GROUP' && activeGroupData && (
          <div className="space-y-4">
            {/* View Navigation Tabs (Menu / Roster / Orders) */}
            <div className="flex items-center justify-around bg-white p-1 rounded-2xl border border-[#E8E8E6] shadow-xs text-xs font-bold">
              <button
                onClick={() => setActiveTab('MENU')}
                className={`py-2 px-4 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer ${
                  activeTab === 'MENU'
                    ? 'bg-[#F15A3A] text-white shadow-xs'
                    : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>Digital Menu</span>
              </button>
              <button
                onClick={() => setActiveTab('ORDERS')}
                className={`py-2 px-4 rounded-xl flex items-center space-x-1.5 transition-all relative cursor-pointer ${
                  activeTab === 'ORDERS'
                    ? 'bg-[#F15A3A] text-white shadow-xs'
                    : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
                }`}
              >
                <ChefHat className="w-3.5 h-3.5" />
                <span>My Orders ({placedOrders.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('ROSTER')}
                className={`py-2 px-4 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer ${
                  activeTab === 'ROSTER'
                    ? 'bg-[#F15A3A] text-white shadow-xs'
                    : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Table Party</span>
              </button>
            </div>

            {/* TAB 1: DIGITAL MENU */}
            {activeTab === 'MENU' && (
              <div className="space-y-4">
                {/* Category Filter Pills */}
                {categories.length > 0 && (
                  <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
                    <button
                      onClick={() => setSelectedCategory('ALL')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                        selectedCategory === 'ALL'
                          ? 'bg-[#202124] text-white shadow-xs'
                          : 'bg-white text-[#6B6F76] border border-[#E8E8E6] hover:bg-[#F7F7F5]'
                      }`}
                    >
                      All Items
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                          selectedCategory === cat.id
                            ? 'bg-[#F15A3A] text-white shadow-xs'
                            : 'bg-white text-[#6B6F76] border border-[#E8E8E6] hover:bg-[#F7F7F5]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                )}

                {/* Food Items Grid */}
                {filteredCategories.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-[#E8E8E6] text-xs text-[#6B6F76] space-y-2">
                    <Utensils className="w-8 h-8 mx-auto text-[#9A9DA3]" />
                    <p className="font-bold text-[#202124]">No menu items available</p>
                    <p>The restaurant has not added dishes to this category yet.</p>
                  </div>
                ) : (
                  filteredCategories.map((category) => (
                    <div key={category.id} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-extrabold text-sm text-[#202124] flex items-center space-x-2">
                          <span className="w-2 h-2 rounded-full bg-[#F15A3A]" />
                          <span>{category.name}</span>
                        </h3>
                        <span className="text-[10px] font-semibold text-[#9A9DA3]">
                          {category.items?.length || 0} dishes
                        </span>
                      </div>

                      <div className="space-y-3">
                        {category.items?.map((item: any) => {
                          const cartItem = cart.find((ci) => ci.menuItem.id === item.id)
                          const quantity = cartItem?.quantity || 0

                          return (
                            <div
                              key={item.id}
                              className={`bg-white rounded-2xl p-4 border transition-all flex items-start justify-between gap-3 ${
                                item.isAvailable
                                  ? 'border-[#E8E8E6] hover:border-[#F15A3A]/40 shadow-xs'
                                  : 'border-[#E8E8E6] bg-[#F7F7F5]/50 opacity-60'
                              }`}
                            >
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center space-x-2">
                                  <h4 className="font-bold text-sm text-[#202124]">{item.name}</h4>
                                  {!item.isAvailable && (
                                    <span className="text-[9px] font-extrabold text-[#D85C67] bg-[#FDEEEF] px-2 py-0.5 rounded-full border border-[#FCD8DA]">
                                      OUT OF STOCK
                                    </span>
                                  )}
                                </div>
                                {item.description && (
                                  <p className="text-xs text-[#6B6F76] line-clamp-2 leading-relaxed">
                                    {item.description}
                                  </p>
                                )}
                                <p className="font-extrabold text-sm text-[#F15A3A] pt-1">
                                  ₹{Number(item.price).toFixed(2)}
                                </p>
                              </div>

                              {/* Item Action Button / Stepper */}
                              <div className="shrink-0 pt-1">
                                {!item.isAvailable ? (
                                  <span className="text-xs text-[#9A9DA3] font-semibold">Unavailable</span>
                                ) : quantity > 0 ? (
                                  <div className="flex items-center space-x-1.5 bg-[#FFF3EE] border border-[#FFE8DF] rounded-xl px-2 py-1">
                                    <button
                                      onClick={() => handleUpdateCartQuantity(item.id, -1)}
                                      className="p-1 text-[#F15A3A] hover:bg-white rounded-lg cursor-pointer"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="font-extrabold text-xs text-[#F15A3A] min-w-[18px] text-center">
                                      {quantity}
                                    </span>
                                    <button
                                      onClick={() => handleUpdateCartQuantity(item.id, 1)}
                                      className="p-1 text-[#F15A3A] hover:bg-white rounded-lg cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleAddToCart(item)}
                                    className="px-3.5 py-2 bg-[#F15A3A] hover:bg-[#D94829] text-white font-bold text-xs rounded-xl shadow-xs flex items-center space-x-1 cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>ADD</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: ACTIVE ORDERS LIVE TRACKER */}
            {activeTab === 'ORDERS' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-[#E8E8E6] shadow-xs">
                  <div>
                    <h3 className="font-bold text-sm text-[#202124]">Table Session Orders</h3>
                    <p className="text-xs text-[#6B6F76]">Live status of dishes sent to the kitchen</p>
                  </div>
                  <button
                    onClick={refreshGroupData}
                    disabled={loading}
                    className="p-2 rounded-xl bg-[#F7F7F5] text-[#F15A3A] hover:bg-[#FFF3EE] cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {placedOrders.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-[#E8E8E6] text-xs text-[#6B6F76] space-y-2">
                    <ChefHat className="w-8 h-8 mx-auto text-[#9A9DA3]" />
                    <p className="font-bold text-[#202124]">No orders placed yet</p>
                    <p>Select items from the Digital Menu and send them to the kitchen.</p>
                  </div>
                ) : (
                  placedOrders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl p-5 border border-[#E8E8E6] shadow-xs space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-3">
                        <div>
                          <p className="text-[10px] font-bold text-[#9A9DA3] uppercase tracking-wider">
                            ORDER ID: {order.id.slice(0, 8)}...
                          </p>
                          <p className="text-xs font-bold text-[#202124] mt-0.5">
                            Placed by {order.user?.name || 'Guest'}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase border ${
                            order.status === 'PENDING'
                              ? 'bg-[#FEF3D6] text-[#D97706] border-[#FDE68A]'
                              : order.status === 'ACCEPTED'
                              ? 'bg-[#FFF3EE] text-[#F15A3A] border-[#FFE8DF]'
                              : order.status === 'PREPARING'
                              ? 'bg-[#EAF7F2] text-[#2E9B72] border-[#2E9B72]/30 animate-pulse'
                              : order.status === 'READY'
                              ? 'bg-[#2E9B72] text-white border-transparent'
                              : order.status === 'SERVED'
                              ? 'bg-[#F7F7F5] text-[#202124] border-[#E8E8E6]'
                              : 'bg-[#FDEEEF] text-[#D85C67] border-[#FCD8DA]'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      {/* Item Details */}
                      <div className="space-y-2 text-xs">
                        {order.items?.map((oi: any) => (
                          <div key={oi.id} className="flex justify-between font-medium">
                            <span className="text-[#202124]">
                              {oi.quantity}x {oi.menuItem?.name}
                            </span>
                            <span className="font-bold text-[#6B6F76]">
                              ₹{Number(oi.subtotal).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {order.notes && (
                        <p className="text-[11px] text-[#6B6F76] italic bg-[#F7F7F5] p-2 rounded-lg">
                          Note: "{order.notes}"
                        </p>
                      )}

                      <div className="flex justify-between items-center pt-2 border-t border-[#E8E8E6]/60 text-xs font-extrabold text-[#202124]">
                        <span>Order Total</span>
                        <span className="text-[#F15A3A] text-sm">
                          ₹{Number(order.totalAmount).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: TABLE PARTY ROSTER & JOIN CODE */}
            {activeTab === 'ROSTER' && (
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#E8E8E6] space-y-5">
                <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F15A3A] bg-[#FFF3EE] px-2.5 py-1 rounded-full border border-[#FFE8DF]">
                      ACTIVE DINING PARTY
                    </span>
                    <h2 className="text-lg font-extrabold text-[#202124] mt-2">
                      {activeGroupData.restaurant?.name || 'Restaurant Dining'}
                    </h2>
                    <p className="text-xs text-[#6B6F76] font-medium">
                      {activeGroupData.session?.tableGroup
                        ? `Table Group: ${activeGroupData.session.tableGroup.name}`
                        : activeGroupData.session?.table
                        ? `Table #${activeGroupData.session.table.tableNumber} (Cap: ${activeGroupData.session.table.capacity})`
                        : 'Table Seating'}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="ACTIVE">ACTIVE SESSION</Badge>
                  </div>
                </div>

                {/* Shareable Join Code Box */}
                <div className="p-4 rounded-xl bg-[#FFF3EE] border border-[#FFE8DF] text-center space-y-1.5 relative">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6F76]">
                    SHARE JOIN CODE WITH OTHERS AT YOUR TABLE
                  </span>
                  <div className="flex items-center justify-center space-x-3">
                    <span className="text-2xl font-mono font-extrabold tracking-[0.25em] text-[#F15A3A]">
                      {activeGroupData.joinCode}
                    </span>
                    <button
                      onClick={handleCopyCode}
                      className="p-2 rounded-lg bg-white border border-[#FFE8DF] text-[#F15A3A] hover:bg-[#F15A3A] hover:text-white transition-colors cursor-pointer"
                      title="Copy Join Code"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  {copiedCode && (
                    <p className="text-[11px] font-bold text-[#2E9B72] animate-in fade-in">
                      Copied to clipboard!
                    </p>
                  )}
                </div>

                {/* Group Members Roster */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-[#6B6F76] flex items-center space-x-1.5">
                      <Users className="w-4 h-4 text-[#F15A3A]" />
                      <span>Party Members ({activeGroupData.members?.length || 0})</span>
                    </h3>
                    <button
                      onClick={refreshGroupData}
                      disabled={loading}
                      className="text-xs text-[#F15A3A] font-bold flex items-center space-x-1 hover:underline cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {activeGroupData.members?.map((m: any) => (
                      <div
                        key={m.id}
                        className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                          m.isSelf
                            ? 'bg-[#FFF3EE]/60 border-[#FFE8DF]'
                            : 'bg-[#F7F7F5] border-[#E8E8E6]'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#F15A3A]/10 text-[#F15A3A] flex items-center justify-center font-bold">
                            <UserCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-[#202124]">
                              {m.name} {m.isSelf && '(You)'}
                            </p>
                            <p className="text-[11px] text-[#6B6F76] font-medium">
                              Joined {new Date(m.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        {m.isSelf && (
                          <span className="text-[10px] font-extrabold text-[#F15A3A] bg-white px-2 py-0.5 rounded-full border border-[#FFE8DF]">
                            YOU
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Leave Group Button */}
                <button
                  onClick={handleLeaveGroup}
                  disabled={loading}
                  className="w-full py-2.5 bg-[#F7F7F5] hover:bg-[#FDEEEF] text-[#D85C67] border border-[#E8E8E6] font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Leave Dining Group</span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating Bottom Cart Bar */}
      {step === 'ACTIVE_GROUP' && cartItemCount > 0 && (
        <div className="fixed bottom-4 left-0 right-0 z-40 px-4 max-w-md mx-auto animate-in slide-in-from-bottom duration-200">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 bg-[#F15A3A] hover:bg-[#D94829] text-white rounded-2xl shadow-lg flex items-center justify-between font-bold text-sm cursor-pointer"
          >
            <div className="flex items-center space-x-2.5">
              <span className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center font-extrabold text-xs">
                {cartItemCount}
              </span>
              <span>View Cart Order</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span>₹{cartSubtotal.toFixed(2)}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Cart Drawer Modal */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onUpdateNotes={handleUpdateCartNotes}
        onClearCart={() => setCart([])}
        onSubmitOrder={handleSubmitOrder}
        restaurantName={activeGroupData?.restaurant?.name}
        currency={activeGroupData?.restaurant?.currency || 'INR'}
        taxRate={Number(activeGroupData?.restaurant?.taxRate || 5.0)}
      />

      {/* Footer */}
      <footer className="w-full max-w-md text-center py-2 text-xs text-[#9A9DA3] font-medium">
        DinePulse QR Dining Technology • Phase 6 Digital Menu Active
      </footer>
    </div>
  )
}

export default function CustomerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center p-4">
          <div className="text-center space-y-2">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#F15A3A]" />
            <p className="text-xs text-[#6B6F76] font-bold">Loading digital menu...</p>
          </div>
        </div>
      }
    >
      <CustomerContent />
    </Suspense>
  )
}
