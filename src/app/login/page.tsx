'use client'

import React, { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Utensils, Mail, Lock, ShieldAlert, ArrowRight, Loader2 } from 'lucide-react'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawRedirect = searchParams.get('redirectTo')
  const explicitRedirect = rawRedirect && rawRedirect.startsWith('/') && rawRedirect !== '/login' ? rawRedirect : null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getRoleDefaultRoute = (role: string): string => {
    switch (role) {
      case 'CUSTOMER':
        return '/customer'
      case 'STAFF':
        return '/staff'
      case 'KITCHEN':
        return '/kitchen'
      case 'MANAGER':
        return '/manager'
      case 'SUPER_ADMIN':
        return '/admin'
      default:
        return '/staff'
    }
  }

  const isPathAllowedForRole = (path: string, role: string): boolean => {
    if (path.startsWith('/customer')) return role === 'CUSTOMER'
    if (path.startsWith('/staff')) return ['STAFF', 'MANAGER'].includes(role)
    if (path.startsWith('/kitchen')) return ['KITCHEN', 'STAFF', 'MANAGER'].includes(role)
    if (path.startsWith('/manager')) return role === 'MANAGER'
    if (path.startsWith('/admin')) return role === 'SUPER_ADMIN'
    return false
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email || !password) {
      setError('Please provide both email and password.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid email or password. Please try again.')
        setLoading(false)
        return
      }

      const role = data.user?.role
      const targetRoute =
        explicitRedirect && isPathAllowedForRole(explicitRedirect, role)
          ? explicitRedirect
          : getRoleDefaultRoute(role)

      router.push(targetRoute)
      router.refresh()
    } catch (err) {
      setError('Connection error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-[#E8E8E6] p-8 sm:p-10 relative z-10 transition-all duration-300">
      {/* Brand Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#FFF3EE] border border-[#FFE8DF] text-[#F15A3A] shadow-sm mb-4">
          <Utensils className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[#202124]">Portal Login</h1>
        <p className="text-sm text-[#6B6F76] mt-1 font-medium">
          DinePulse Restaurant Management System
        </p>
      </div>

      {/* Role Badges */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 mb-6 text-xs font-semibold text-[#6B6F76]">
        <span className="px-3 py-1 rounded-full bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF]">Staff</span>
        <span className="px-3 py-1 rounded-full bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF]">Kitchen</span>
        <span className="px-3 py-1 rounded-full bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF]">Manager</span>
        <span className="px-3 py-1 rounded-full bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF]">Super Admin</span>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-sm flex items-start space-x-3">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 font-semibold">{error}</div>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-2">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9DA3]" />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@restaurant.com"
              disabled={loading}
              className="w-full pl-11 pr-4 py-3 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-[#202124] text-sm placeholder-[#9A9DA3] focus:outline-none focus:ring-2 focus:ring-[#F15A3A] transition-all disabled:opacity-60 font-medium"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-2">
            Password
          </label>
          <div className="relative">
            <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9DA3]" />
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              className="w-full pl-11 pr-4 py-3 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-[#202124] text-sm placeholder-[#9A9DA3] focus:outline-none focus:ring-2 focus:ring-[#F15A3A] transition-all disabled:opacity-60 font-medium"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 bg-[#F15A3A] hover:bg-[#D94829] text-white font-semibold rounded-xl shadow-sm shadow-[#F15A3A]/20 focus:outline-none focus:ring-2 focus:ring-[#F15A3A] transition-all flex items-center justify-center space-x-2 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <span>Sign In to Portal</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-[#9A9DA3] font-medium">
        Secure operational access. Unauthorized entry attempts are logged.
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full bg-[#F7F7F5] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Soft Warm Glow Effects */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#F15A3A]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#FFF3EE] rounded-full blur-3xl pointer-events-none" />

      <Suspense
        fallback={
          <div className="w-full max-w-md bg-white rounded-2xl p-10 text-center border border-[#E8E8E6] text-[#6B6F76]">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-[#F15A3A]" />
            <p className="font-semibold text-sm">Loading authentication portal...</p>
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  )
}
