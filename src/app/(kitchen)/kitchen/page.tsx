'use client'

import React, { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, CheckCircle, Flame, ChefHat, Play } from 'lucide-react'

export default function KitchenPage() {
  const [orderState, setOrderState] = useState<'PENDING' | 'PREPARING' | 'READY'>('PENDING')

  return (
    <AppShell
      title="Kitchen Operations Display"
      subtitle="High-priority live cooking queue & order prep management"
      role="KITCHEN"
      userName="Chef Antonio"
      restaurantName="The Grand Pavilion"
    >
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Kitchen Status Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Column 1: New Incoming Orders */}
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FFF7EC] border border-[#D89B45]/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-[#D89B45]" />
                <span className="font-bold text-sm text-[#202124]">New Incoming (1)</span>
              </div>
              <Badge variant="PENDING">NEW</Badge>
            </div>

            <Card className="border-2 border-[#D89B45]/40">
              <CardHeader className="pb-3 border-b-0 mb-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#D89B45] bg-[#FFF7EC] px-2.5 py-1 rounded-full border border-[#D89B45]/20">
                    Table #08
                  </span>
                  <span className="text-xs font-semibold text-[#9A9DA3]">5 mins ago</span>
                </div>
                <CardTitle className="mt-2 text-base">Order #ORD-208</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-1.5 text-xs text-[#202124]">
                  <div className="flex justify-between font-bold">
                    <span>2x Tandoori Roti</span>
                    <span>Qty: 2</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>1x Dal Makhani (Less Oil)</span>
                    <span>Qty: 1</span>
                  </div>
                  <p className="text-[11px] text-[#D85C67] font-semibold pt-1 italic">
                    Note: Make Dal Makhani mild spicy.
                  </p>
                </div>

                {orderState === 'PENDING' ? (
                  <Button
                    size="md"
                    variant="primary"
                    className="w-full"
                    onClick={() => setOrderState('PREPARING')}
                  >
                    <Play className="w-4 h-4" />
                    <span>Accept & Start Cooking</span>
                  </Button>
                ) : (
                  <div className="text-center py-2 text-xs font-bold text-[#F15A3A] bg-[#FFF3EE] rounded-xl border border-[#FFE8DF]">
                    Accepted & Cooking
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Column 2: In Preparation */}
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FFF3EE] border border-[#FFE8DF] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Flame className="w-5 h-5 text-[#F15A3A]" />
                <span className="font-bold text-sm text-[#202124]">In Prep / Cooking (1)</span>
              </div>
              <Badge variant="PREPARING">COOKING</Badge>
            </div>

            <Card className="border-2 border-[#F15A3A]/40">
              <CardHeader className="pb-3 border-b-0 mb-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#F15A3A] bg-[#FFF3EE] px-2.5 py-1 rounded-full border border-[#FFE8DF]">
                    Table #04
                  </span>
                  <span className="text-xs font-semibold text-[#9A9DA3]">8 mins ago</span>
                </div>
                <CardTitle className="mt-2 text-base">Order #ORD-204</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-1.5 text-xs text-[#202124]">
                  <div className="flex justify-between font-bold">
                    <span>2x Butter Chicken</span>
                    <span>Qty: 2</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>4x Garlic Naan</span>
                    <span>Qty: 4</span>
                  </div>
                </div>

                {orderState !== 'READY' ? (
                  <Button
                    size="md"
                    variant="primary"
                    className="w-full bg-[#2E9B72] hover:bg-[#25825f]"
                    onClick={() => setOrderState('READY')}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Mark Ready To Serve</span>
                  </Button>
                ) : (
                  <div className="text-center py-2 text-xs font-bold text-[#2E9B72] bg-[#EAF7F2] rounded-xl border border-[#2E9B72]/20">
                    Ready for Pickup
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Column 3: Ready for Pickup */}
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#EAF7F2] border border-[#2E9B72]/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ChefHat className="w-5 h-5 text-[#2E9B72]" />
                <span className="font-bold text-sm text-[#202124]">Ready For Pickup (1)</span>
              </div>
              <Badge variant="READY">READY</Badge>
            </div>

            <Card className="border-2 border-[#2E9B72]/40">
              <CardHeader className="pb-3 border-b-0 mb-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2E9B72] bg-[#EAF7F2] px-2.5 py-1 rounded-full border border-[#2E9B72]/20">
                    Table #11
                  </span>
                  <span className="text-xs font-semibold text-[#9A9DA3]">Just Now</span>
                </div>
                <CardTitle className="mt-2 text-base">Order #ORD-201</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-1.5 text-xs text-[#202124]">
                  <div className="flex justify-between font-bold">
                    <span>1x Veg Biryani (Large)</span>
                    <span>Qty: 1</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>2x Raita</span>
                    <span>Qty: 2</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#EAF7F2] text-[#2E9B72] font-bold text-xs text-center flex items-center justify-center space-x-1.5 border border-[#2E9B72]/20">
                  <CheckCircle className="w-4 h-4" />
                  <span>Notified Floor Staff</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
