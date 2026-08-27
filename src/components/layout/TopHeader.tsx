'use client'

import React from 'react'
import { Search, Bell, Building2, User as UserIcon } from 'lucide-react'

export interface TopHeaderProps {
  title: string
  subtitle?: string
  restaurantName?: string
  userName?: string
  role?: string
}

export function TopHeader({
  title,
  subtitle = 'Operational Management System',
  restaurantName = 'The Grand Pavilion',
  userName = 'Staff User',
  role = 'STAFF',
}: TopHeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-[#E8E8E6] px-6 lg:px-8 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="text-lg font-bold text-[#202124] tracking-tight">{title}</h1>
        <p className="text-xs text-[#6B6F76] font-medium">{subtitle}</p>
      </div>

      <div className="flex items-center space-x-4">
        {/* Search */}
        <div className="relative hidden md:block w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9A9DA3]" />
          <input
            type="text"
            placeholder="Search tables, orders..."
            className="w-full pl-9 pr-4 py-1.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs text-[#202124] placeholder-[#9A9DA3] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
          />
        </div>

        {/* Restaurant Context */}
        <div className="hidden lg:flex items-center space-x-2 px-3 py-1 rounded-xl bg-[#FFF3EE] border border-[#FFE8DF] text-xs font-semibold text-[#F15A3A]">
          <Building2 className="w-3.5 h-3.5" />
          <span>{restaurantName}</span>
        </div>

        {/* Notifications */}
        <button className="p-2 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] text-[#6B6F76] hover:bg-[#FFF3EE] hover:text-[#F15A3A] transition-all relative cursor-pointer">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#F15A3A]" />
        </button>

        {/* User Info */}
        <div className="flex items-center space-x-2.5 pl-2 border-l border-[#E8E8E6]">
          <div className="w-8 h-8 rounded-lg bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold text-xs border border-[#FFE8DF]">
            <UserIcon className="w-4 h-4" />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-[#202124]">{userName}</p>
            <p className="text-[10px] font-semibold text-[#9A9DA3] uppercase tracking-wider">{role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
