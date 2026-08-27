import React from 'react'
import { Sidebar } from './Sidebar'
import { TopHeader } from './TopHeader'

export interface AppShellProps {
  children: React.ReactNode
  title: string
  subtitle?: string
  role: 'CUSTOMER' | 'STAFF' | 'KITCHEN' | 'MANAGER' | 'SUPER_ADMIN'
  userName?: string
  restaurantName?: string
}

export function AppShell({
  children,
  title,
  subtitle,
  role,
  userName = 'Operational Staff',
  restaurantName = 'The Grand Pavilion',
}: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-[#F7F7F5] text-[#202124]">
      <Sidebar role={role} userName={userName} restaurantName={restaurantName} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          title={title}
          subtitle={subtitle}
          restaurantName={restaurantName}
          userName={userName}
          role={role}
        />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
