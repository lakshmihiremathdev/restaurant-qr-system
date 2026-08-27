import React from 'react'
import { LucideIcon } from 'lucide-react'

export interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  badgeText?: string
  badgeVariant?: 'success' | 'warning' | 'info' | 'neutral'
}

export function StatCard({ title, value, subtitle, icon: Icon, badgeText, badgeVariant = 'success' }: StatCardProps) {
  const badgeStyles = {
    success: 'bg-[#EAF7F2] text-[#2E9B72]',
    warning: 'bg-[#FFF7EC] text-[#D89B45]',
    info: 'bg-[#EEF4FD] text-[#4A7BC7]',
    neutral: 'bg-[#F7F7F5] text-[#6B6F76]',
  }

  return (
    <div className="bg-white border border-[#E8E8E6] rounded-2xl p-5 shadow-xs hover:border-[#DCDCDA] transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2.5 rounded-xl bg-[#FFF3EE] text-[#F15A3A]">
          <Icon className="w-5 h-5" />
        </div>
        {badgeText && (
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeStyles[badgeVariant]}`}>
            {badgeText}
          </span>
        )}
      </div>
      <div>
        <div className="text-2xl font-bold text-[#202124] tracking-tight mb-1">{value}</div>
        <div className="text-xs font-semibold text-[#6B6F76] uppercase tracking-wider">{title}</div>
        {subtitle && <div className="text-xs text-[#9A9DA3] mt-1">{subtitle}</div>}
      </div>
    </div>
  )
}
