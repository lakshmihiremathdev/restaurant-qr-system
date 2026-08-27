import React from 'react'
import { LucideIcon } from 'lucide-react'

export interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="p-8 sm:p-12 text-center bg-white border border-[#E8E8E6] rounded-2xl flex flex-col items-center justify-center">
      <div className="w-14 h-14 rounded-2xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-base font-bold text-[#202124] mb-1">{title}</h3>
      <p className="text-xs text-[#6B6F76] max-w-sm mb-5 font-medium">{description}</p>
      {action && <div>{action}</div>}
    </div>
  )
}
