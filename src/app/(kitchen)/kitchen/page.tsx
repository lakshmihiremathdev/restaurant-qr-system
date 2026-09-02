'use client'

import React, { useState, useEffect } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, CheckCircle, Flame, ChefHat, Play, RefreshCw, XCircle } from 'lucide-react'

export default function KitchenPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/kitchen/orders')
      const data = await res.json()
      if (data.success && data.orders) {
        setOrders(data.orders)
      } else {
        setError(data.error || 'Failed to fetch orders')
      }
    } catch (err: any) {
      setError('Connection error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 10000) // Poll every 10 seconds for live order updates
    return () => clearInterval(interval)
  }, [])

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/kitchen/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        fetchOrders()
      } else {
        alert(data.error || 'Failed to update order status')
      }
    } catch (err) {
      console.error('Failed to update status')
    }
  }

  // Filter orders by column status
  const newOrders = orders.filter((o) => o.status === 'PENDING')
  const preparingOrders = orders.filter((o) => o.status === 'ACCEPTED' || o.status === 'PREPARING')
  const readyOrders = orders.filter((o) => o.status === 'READY')

  return (
    <AppShell
      title="Kitchen Operations Display"
      subtitle="High-priority live cooking queue & order prep management"
      role="KITCHEN"
      userName="Kitchen Staff"
    >
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Top Control Bar */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E6] shadow-xs flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold border border-[#FFE8DF]">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#202124] text-sm">Live Kitchen Order Display Queue</h3>
              <p className="text-xs text-[#6B6F76]">
                Orders automatically stream from customer table sessions
              </p>
            </div>
          </div>
          <Button size="sm" variant="secondary" onClick={fetchOrders} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Ticket Queue</span>
          </Button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[#FDEEEF] border border-[#FCD8DA] text-[#D85C67] text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Kitchen Status Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Column 1: New Incoming Orders (PENDING) */}
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FFF7EC] border border-[#D89B45]/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-[#D89B45]" />
                <span className="font-bold text-sm text-[#202124]">New Incoming ({newOrders.length})</span>
              </div>
              <Badge variant="PENDING">NEW</Badge>
            </div>

            {newOrders.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white border border-[#E8E8E6] text-center text-xs text-[#6B6F76]">
                No pending new orders
              </div>
            ) : (
              newOrders.map((order) => (
                <Card key={order.id} className="border-2 border-[#D89B45]/40 shadow-xs">
                  <CardHeader className="pb-3 border-b-0 mb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#D89B45] bg-[#FFF7EC] px-2.5 py-1 rounded-full border border-[#D89B45]/20">
                        {order.session?.tableGroup
                          ? `Group: ${order.session.tableGroup.name}`
                          : `Table #${order.session?.table?.tableNumber || 'N/A'}`}
                      </span>
                      <span className="text-xs font-semibold text-[#9A9DA3]">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <CardTitle className="mt-2 text-sm flex items-center justify-between">
                      <span>Order #{order.id.slice(0, 8)}</span>
                      <span className="text-xs font-bold text-[#202124] font-mono">
                        By {order.user?.name || 'Customer'}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-1.5 text-xs text-[#202124]">
                      {order.items?.map((item: any) => (
                        <div key={item.id} className="flex justify-between font-bold">
                          <span>{item.quantity}x {item.menuItem?.name}</span>
                          <span className="text-[#6B6F76]">Qty: {item.quantity}</span>
                        </div>
                      ))}
                      {order.notes && (
                        <p className="text-[11px] text-[#D85C67] font-semibold pt-1 italic border-t border-[#E8E8E6] mt-2">
                          Note: "{order.notes}"
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleUpdateStatus(order.id, 'CANCELLED')}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Accept & Cook</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Column 2: In Preparation (ACCEPTED / PREPARING) */}
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FFF3EE] border border-[#FFE8DF] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Flame className="w-5 h-5 text-[#F15A3A]" />
                <span className="font-bold text-sm text-[#202124]">In Prep / Cooking ({preparingOrders.length})</span>
              </div>
              <Badge variant="PREPARING">COOKING</Badge>
            </div>

            {preparingOrders.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white border border-[#E8E8E6] text-center text-xs text-[#6B6F76]">
                No orders currently cooking
              </div>
            ) : (
              preparingOrders.map((order) => (
                <Card key={order.id} className="border-2 border-[#F15A3A]/40 shadow-xs">
                  <CardHeader className="pb-3 border-b-0 mb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#F15A3A] bg-[#FFF3EE] px-2.5 py-1 rounded-full border border-[#FFE8DF]">
                        {order.session?.tableGroup
                          ? `Group: ${order.session.tableGroup.name}`
                          : `Table #${order.session?.table?.tableNumber || 'N/A'}`}
                      </span>
                      <span className="text-xs font-semibold text-[#9A9DA3]">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <CardTitle className="mt-2 text-sm">Order #{order.id.slice(0, 8)}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-1.5 text-xs text-[#202124]">
                      {order.items?.map((item: any) => (
                        <div key={item.id} className="flex justify-between font-bold">
                          <span>{item.quantity}x {item.menuItem?.name}</span>
                          <span className="text-[#6B6F76]">Qty: {item.quantity}</span>
                        </div>
                      ))}
                      {order.notes && (
                        <p className="text-[11px] text-[#D85C67] font-semibold pt-1 italic border-t border-[#E8E8E6] mt-2">
                          Note: "{order.notes}"
                        </p>
                      )}
                    </div>

                    <Button
                      size="md"
                      variant="primary"
                      className="w-full bg-[#2E9B72] hover:bg-[#25825f]"
                      onClick={() => handleUpdateStatus(order.id, 'READY')}
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Mark Ready To Serve</span>
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Column 3: Ready for Pickup (READY) */}
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#EAF7F2] border border-[#2E9B72]/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ChefHat className="w-5 h-5 text-[#2E9B72]" />
                <span className="font-bold text-sm text-[#202124]">Ready For Pickup ({readyOrders.length})</span>
              </div>
              <Badge variant="READY">READY</Badge>
            </div>

            {readyOrders.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white border border-[#E8E8E6] text-center text-xs text-[#6B6F76]">
                No orders waiting for pickup
              </div>
            ) : (
              readyOrders.map((order) => (
                <Card key={order.id} className="border-2 border-[#2E9B72]/40 shadow-xs">
                  <CardHeader className="pb-3 border-b-0 mb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#2E9B72] bg-[#EAF7F2] px-2.5 py-1 rounded-full border border-[#2E9B72]/20">
                        {order.session?.tableGroup
                          ? `Group: ${order.session.tableGroup.name}`
                          : `Table #${order.session?.table?.tableNumber || 'N/A'}`}
                      </span>
                      <span className="text-xs font-semibold text-[#9A9DA3]">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <CardTitle className="mt-2 text-sm">Order #{order.id.slice(0, 8)}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-1.5 text-xs text-[#202124]">
                      {order.items?.map((item: any) => (
                        <div key={item.id} className="flex justify-between font-bold">
                          <span>{item.quantity}x {item.menuItem?.name}</span>
                          <span className="text-[#6B6F76]">Qty: {item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    <Button
                      size="md"
                      variant="secondary"
                      className="w-full"
                      onClick={() => handleUpdateStatus(order.id, 'SERVED')}
                    >
                      <CheckCircle className="w-4 h-4 text-[#2E9B72]" />
                      <span>Mark Served to Table</span>
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
