import React from 'react'

export type BadgeVariant =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'RESERVED'
  | 'ACTIVE'
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'CANCELLED'
  | 'PAID'
  | 'CLOSED'
  | 'INFO'
  | 'NEUTRAL'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children: React.ReactNode
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string; dot: string }> = {
  AVAILABLE: { bg: '#EAF7F2', text: '#2E9B72', dot: '#2E9B72' },
  ACTIVE: { bg: '#EAF7F2', text: '#2E9B72', dot: '#2E9B72' },
  READY: { bg: '#EAF7F2', text: '#2E9B72', dot: '#2E9B72' },
  SERVED: { bg: '#EAF7F2', text: '#2E9B72', dot: '#2E9B72' },
  PAID: { bg: '#EAF7F2', text: '#2E9B72', dot: '#2E9B72' },
  OCCUPIED: { bg: '#FFF3EE', text: '#F15A3A', dot: '#F15A3A' },
  RESERVED: { bg: '#FFF3EE', text: '#F15A3A', dot: '#F15A3A' },
  ACCEPTED: { bg: '#EEF4FD', text: '#4A7BC7', dot: '#4A7BC7' },
  PREPARING: { bg: '#FFF7EC', text: '#D89B45', dot: '#D89B45' },
  PENDING: { bg: '#FFF7EC', text: '#D89B45', dot: '#D89B45' },
  CANCELLED: { bg: '#FDEEEF', text: '#D85C67', dot: '#D85C67' },
  CLOSED: { bg: '#F7F7F5', text: '#6B6F76', dot: '#9A9DA3' },
  INFO: { bg: '#EEF4FD', text: '#4A7BC7', dot: '#4A7BC7' },
  NEUTRAL: { bg: '#F7F7F5', text: '#6B6F76', dot: '#9A9DA3' },
}

export function Badge({ variant = 'NEUTRAL', children, className = '', ...props }: BadgeProps) {
  const style = variantStyles[variant] || variantStyles.NEUTRAL

  return (
    <span
      style={{ backgroundColor: style.bg, color: style.text }}
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide border border-black/5 ${className}`}
      {...props}
    >
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: style.dot }} />
      {children}
    </span>
  )
}
