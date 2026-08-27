'use client'

import React, { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Utensils, Users, Clock, CheckCircle2, DollarSign, Layers, ArrowRight } from 'lucide-react'

export default function StaffPage() {
  const [sessionClosed, setSessionClosed] = useState(false)
  const [tableGroupCreated, setTableGroupCreated] = useState(false)

  return (
    <AppShell
      title="Staff Operations Portal"
      subtitle="Live dining sessions, order processing & table management"
      role="STAFF"
      userName="Sarah Jenkins"
      restaurantName="The Grand Pavilion"
    >
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Metric Cards Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Active Sessions"
            value="14"
            subtitle="42 Guests Dining"
            icon={Users}
            badgeText="84% Capacity"
            badgeVariant="success"
          />
          <StatCard
            title="Pending Orders"
            value="5"
            subtitle="Avg wait: 4 mins"
            icon={Clock}
            badgeText="Needs Action"
            badgeVariant="warning"
          />
          <StatCard
            title="Ready To Serve"
            value="3"
            subtitle="Kitchen complete"
            icon={Utensils}
            badgeText="Hot Items"
            badgeVariant="info"
          />
          <StatCard
            title="Bills Requested"
            value="2"
            subtitle="Offline Payment Pending"
            icon={DollarSign}
            badgeText="Payment Ready"
            badgeVariant="warning"
          />
        </div>

        {/* Action Banners */}
        {tableGroupCreated && (
          <div className="p-4 rounded-xl bg-[#EAF7F2] border border-[#2E9B72]/30 text-[#2E9B72] text-sm font-semibold flex items-center justify-between animate-in fade-in duration-200">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>Table Group Created: Table 04 + Table 05 + Table 06 grouped for party of 12!</span>
            </div>
            <button onClick={() => setTableGroupCreated(false)} className="text-xs text-[#2E9B72] font-bold underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Live Orders & Table Management Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Queue: Live Orders */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Live Customer Orders</CardTitle>
                  <p className="text-xs text-[#6B6F76] mt-0.5">Realtime order stream across active tables</p>
                </div>
                <Button size="sm" variant="ghost">View Order History</Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Order Item 1 */}
                <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] hover:border-[#DCDCDA] transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold text-sm border border-[#FFE8DF]">
                        T-04
                      </div>
                      <div>
                        <h4 className="font-bold text-[#202124] text-sm">Order #ORD-204</h4>
                        <p className="text-xs text-[#6B6F76]">Table #04 • 2 Guests • 3 mins ago</p>
                      </div>
                    </div>
                    <Badge variant="READY">READY TO SERVE</Badge>
                  </div>
                  <div className="text-xs text-[#202124] space-y-1 mb-4 bg-white p-3 rounded-xl border border-[#E8E8E6]">
                    <div className="flex justify-between font-medium">
                      <span>2x Butter Chicken (Extra Spicy)</span>
                      <span>₹640.00</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>4x Garlic Naan</span>
                      <span>₹160.00</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-end space-x-3">
                    <Button size="sm" variant="primary">
                      <span>Mark As Served</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Order Item 2 */}
                <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] hover:border-[#DCDCDA] transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold text-sm border border-[#FFE8DF]">
                        T-08
                      </div>
                      <div>
                        <h4 className="font-bold text-[#202124] text-sm">Order #ORD-205</h4>
                        <p className="text-xs text-[#6B6F76]">Table #08 • 4 Guests • 8 mins ago</p>
                      </div>
                    </div>
                    <Badge variant="PREPARING">KITCHEN PREPARING</Badge>
                  </div>
                  <div className="text-xs text-[#202124] space-y-1 mb-4 bg-white p-3 rounded-xl border border-[#E8E8E6]">
                    <div className="flex justify-between font-medium">
                      <span>1x Paneer Tikka Platter</span>
                      <span>₹380.00</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>2x Mango Lassi</span>
                      <span>₹180.00</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-end space-x-3">
                    <Button size="sm" variant="secondary" disabled>
                      <span>Awaiting Kitchen</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Offline Bill Payment & Session Closure Workflow */}
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Bill Settlement & Offline Payment Confirmation</CardTitle>
                  <p className="text-xs text-[#6B6F76] mt-0.5">Confirm direct hotel cash/card payment and end dining sessions</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-5 rounded-xl bg-[#FFF7EC] border border-[#D89B45]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-[#202124] text-base">Table #02 — Grand Party</span>
                      <Badge variant="PENDING">BILL REQUESTED</Badge>
                    </div>
                    <p className="text-xs text-[#6B6F76] mt-1 font-medium">
                      Subtotal: ₹1,420.00 • Tax (5%): ₹71.00 • <span className="font-extrabold text-[#202124]">Grand Total: ₹1,491.00</span>
                    </p>
                    <p className="text-[11px] text-[#D89B45] font-semibold mt-1">
                      Customer requested bill. Hotel collects payment directly via cash/card.
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {!sessionClosed ? (
                      <Button
                        size="md"
                        variant="primary"
                        onClick={() => setSessionClosed(true)}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm Payment & End Session</span>
                      </Button>
                    ) : (
                      <div className="flex items-center space-x-2 text-[#2E9B72] font-bold text-xs bg-[#EAF7F2] px-3 py-2 rounded-xl border border-[#2E9B72]/20">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Payment Marked & Session Closed</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Multi-Table Grouping Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Multi-Table Dining Grouping</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-[#6B6F76]">
                  Group multiple physical tables into one logical party for large groups. Orders and bills combine automatically.
                </p>

                <div className="p-3.5 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-2">
                  <span className="text-xs font-bold text-[#202124]">Select Tables to Group:</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button className="py-2 rounded-lg bg-[#F15A3A] text-white text-xs font-bold shadow-xs">T-04</button>
                    <button className="py-2 rounded-lg bg-[#F15A3A] text-white text-xs font-bold shadow-xs">T-05</button>
                    <button className="py-2 rounded-lg bg-[#F15A3A] text-white text-xs font-bold shadow-xs">T-06</button>
                  </div>
                </div>

                <Button
                  size="md"
                  variant="secondary"
                  className="w-full"
                  onClick={() => setTableGroupCreated(true)}
                >
                  <Layers className="w-4 h-4 text-[#F15A3A]" />
                  <span>Create Table Group</span>
                </Button>
              </CardContent>
            </Card>

            {/* Table Overview Matrix */}
            <Card>
              <CardHeader>
                <CardTitle>Floor Tables (12 Total)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-2">
                  <div className="p-2.5 rounded-xl bg-[#EAF7F2] text-center border border-[#2E9B72]/20">
                    <span className="block font-bold text-xs text-[#2E9B72]">T-01</span>
                    <span className="text-[9px] text-[#2E9B72] font-semibold">FREE</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FFF3EE] text-center border border-[#FFE8DF]">
                    <span className="block font-bold text-xs text-[#F15A3A]">T-02</span>
                    <span className="text-[9px] text-[#F15A3A] font-semibold">BUSY</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#EAF7F2] text-center border border-[#2E9B72]/20">
                    <span className="block font-bold text-xs text-[#2E9B72]">T-03</span>
                    <span className="text-[9px] text-[#2E9B72] font-semibold">FREE</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FFF7EC] text-center border border-[#D89B45]/20">
                    <span className="block font-bold text-xs text-[#D89B45]">T-04</span>
                    <span className="text-[9px] text-[#D89B45] font-semibold">GROUP</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
