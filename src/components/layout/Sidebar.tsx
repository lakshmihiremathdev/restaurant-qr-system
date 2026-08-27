'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Utensils, LayoutDashboard, ChefHat, Users, ShieldCheck, LogOut } from 'lucide-react'

export interface SidebarProps {
  role: 'CUSTOMER' | 'STAFF' | 'KITCHEN' | 'MANAGER' | 'SUPER_ADMIN'
  userName?: string
  restaurantName?: string
}

export function Sidebar({ role, userName = 'Staff Member', restaurantName = 'The Grand Pavilion' }: SidebarProps) {
  const pathname = usePathname()

  const navItems = [
    { label: 'Staff Operations', href: '/staff', roles: ['STAFF', 'MANAGER'], icon: LayoutDashboard },
    { label: 'Kitchen View', href: '/kitchen', roles: ['KITCHEN', 'STAFF', 'MANAGER'], icon: ChefHat },
    { label: 'Manager Portal', href: '/manager', roles: ['MANAGER'], icon: Users },
    { label: 'Super Admin', href: '/admin', roles: ['SUPER_ADMIN'], icon: ShieldCheck },
  ]

  const filteredNav = navItems.filter((item) => item.roles.includes(role))

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  return (
    <aside className="w-64 bg-white border-r border-[#E8E8E6] flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-[#E8E8E6] flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#F15A3A] text-white flex items-center justify-center shadow-sm shadow-[#F15A3A]/20">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-[#202124] text-base tracking-tight leading-tight">DinePulse</h1>
            <p className="text-xs text-[#6B6F76] font-medium truncate max-w-[130px]">{restaurantName}</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#9A9DA3]">
            Main Menu
          </div>
          {filteredNav.map((item) => {
            const isActive = pathname.startsWith(item.href)
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#FFF0EB] text-[#F15A3A]'
                    : 'text-[#6B6F76] hover:bg-[#FFF3EE] hover:text-[#202124]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#F15A3A]' : 'text-[#6B6F76]'}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-[#E8E8E6] bg-[#F7F7F5]">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-[#FFF3EE] text-[#F15A3A] font-bold flex items-center justify-center text-xs border border-[#FFE8DF]">
              {userName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-bold text-[#202124] truncate max-w-[110px]">{userName}</p>
              <span className="inline-block text-[10px] font-semibold text-[#F15A3A] bg-[#FFF0EB] px-2 py-0.5 rounded-full uppercase">
                {role}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl text-xs font-semibold text-[#D85C67] hover:bg-[#FDEEEF] transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
