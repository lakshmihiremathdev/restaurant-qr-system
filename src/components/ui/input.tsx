import React from 'react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = '', disabled, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B6F76] mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9A9DA3]">{icon}</div>}
          <input
            ref={ref}
            disabled={disabled}
            className={`w-full py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-[#202124] text-sm placeholder-[#9A9DA3] focus:outline-none focus:ring-2 focus:ring-[#F15A3A] focus:border-transparent transition-all disabled:opacity-60 ${
              icon ? 'pl-10 pr-4' : 'px-4'
            } ${error ? 'border-[#D85C67] focus:ring-[#D85C67]' : ''} ${className}`}
            {...props}
          />
        </div>
        {error && <p className="mt-1 text-xs text-[#D85C67] font-semibold">{error}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
