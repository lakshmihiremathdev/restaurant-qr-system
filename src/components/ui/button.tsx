import React from 'react'
import { Loader2 } from 'lucide-react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#F15A3A] focus:ring-offset-2 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none disabled:transform-none cursor-pointer'

  const variantStyles = {
    primary: 'bg-[#F15A3A] hover:bg-[#D94829] text-white shadow-sm shadow-[#F15A3A]/20 hover:shadow-md hover:shadow-[#F15A3A]/30',
    secondary: 'bg-[#FFF3EE] hover:bg-[#FFE8DF] text-[#F15A3A] border border-[#FFE8DF]',
    ghost: 'bg-transparent hover:bg-[#FFF3EE] text-[#F15A3A]',
    danger: 'bg-[#FDEEEF] hover:bg-[#FCD8DA] text-[#D85C67] border border-[#FCD8DA]',
  }

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5 font-semibold',
  }

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Processing...</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}
