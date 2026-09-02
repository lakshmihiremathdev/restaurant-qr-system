'use client'

import React, { useState } from 'react'
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, UtensilsCrossed } from 'lucide-react'

export interface CartItem {
  menuItem: {
    id: string
    name: string
    price: number
    description?: string
  }
  quantity: number
  notes?: string
}

export interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
  cart: CartItem[]
  onUpdateQuantity: (menuItemId: string, delta: number) => void
  onRemoveItem: (menuItemId: string) => void
  onUpdateNotes: (menuItemId: string, notes: string) => void
  onClearCart: () => void
  onSubmitOrder: (orderNotes?: string) => Promise<void>
  restaurantName?: string
  currency?: string
  taxRate?: number
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateNotes,
  onClearCart,
  onSubmitOrder,
  restaurantName = 'Restaurant',
  currency = 'INR',
  taxRate = 5.0,
}: CartDrawerProps) {
  const [orderNotes, setOrderNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const subtotal = cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0)
  const taxAmount = (subtotal * taxRate) / 100
  const grandTotal = subtotal + taxAmount

  const handleSubmit = async () => {
    setError(null)
    if (cart.length === 0) return

    setLoading(true)
    try {
      await onSubmitOrder(orderNotes || undefined)
      setOrderNotes('')
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to submit order to kitchen')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-t-3xl border-t border-[#E8E8E6] shadow-2xl w-full max-w-md mx-auto max-h-[85vh] flex flex-col relative overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#E8E8E6] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold border border-[#FFE8DF]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#202124]">Your Table Order Cart</h3>
              <p className="text-xs text-[#6B6F76] font-medium">{cart.length} unique item(s)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#9A9DA3] hover:text-[#202124] hover:bg-[#F7F7F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="m-4 p-3 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#6B6F76] space-y-2">
              <UtensilsCrossed className="w-8 h-8 mx-auto text-[#9A9DA3]" />
              <p className="font-bold text-[#202124]">Your cart is empty</p>
              <p>Add food items from the digital menu to place an order</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.menuItem.id}
                className="p-3.5 rounded-2xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-2.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-xs text-[#202124]">{item.menuItem.name}</h4>
                    <p className="text-xs font-bold text-[#F15A3A] mt-0.5">
                      ₹{(item.menuItem.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.menuItem.id)}
                    className="text-[#9A9DA3] hover:text-[#D85C67] p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1">
                  {/* Quantity Stepper */}
                  <div className="flex items-center space-x-2 bg-white border border-[#E8E8E6] rounded-xl px-2 py-1">
                    <button
                      onClick={() => onUpdateQuantity(item.menuItem.id, -1)}
                      className="p-1 text-[#6B6F76] hover:text-[#202124] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-extrabold text-xs text-[#202124] min-w-[20px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity(item.menuItem.id, 1)}
                      className="p-1 text-[#6B6F76] hover:text-[#202124] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-[10px] text-[#9A9DA3] font-medium">
                    ₹{item.menuItem.price.toFixed(2)} / item
                  </span>
                </div>
              </div>
            ))
          )}

          {cart.length > 0 && (
            <div className="pt-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                Order Special Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="e.g. Less spicy, extra cutlery..."
                className="w-full px-3 py-2 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
              />
            </div>
          )}
        </div>

        {/* Footer & Checkout */}
        {cart.length > 0 && (
          <div className="p-4 bg-white border-t border-[#E8E8E6] space-y-3 shrink-0">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#6B6F76]">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#202124]">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#6B6F76]">
                <span>Govt. Tax ({taxRate}%)</span>
                <span className="font-semibold text-[#202124]">₹{taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm text-[#202124] pt-1.5 border-t border-[#E8E8E6]">
                <span>Estimated Total</span>
                <span className="text-[#F15A3A]">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3.5 bg-[#F15A3A] hover:bg-[#D94829] text-white font-semibold rounded-xl shadow-sm flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'Sending Order...' : 'Send Order to Kitchen'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
