'use client'

import React, { useState, useEffect } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { UserModal } from '@/components/modals/UserModal'
import { DollarSign, TrendingUp, Users, Utensils, Shield, Plus, Edit, Trash2, CheckCircle2 } from 'lucide-react'

export default function ManagerPage() {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'SETTINGS' | 'STAFF'>('OVERVIEW')
  const [restaurant, setRestaurant] = useState<any | null>(null)
  const [staffUsers, setStaffUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)

  // Edit settings state
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [taxRate, setTaxRate] = useState<number>(5.0)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [restRes, staffRes] = await Promise.all([
        fetch('/api/manager/restaurant'),
        fetch('/api/manager/users'),
      ])

      const restData = await restRes.json()
      const staffData = await staffRes.json()

      if (restData.success && restData.restaurant) {
        setRestaurant(restData.restaurant)
        setPhone(restData.restaurant.phone || '')
        setAddress(restData.restaurant.address || '')
        setTaxRate(Number(restData.restaurant.taxRate || 5.0))
      }
      if (staffData.success) {
        setStaffUsers(staffData.users || [])
      }
    } catch (err: any) {
      setError('Failed to load restaurant configuration')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaveSuccess(false)
    try {
      const res = await fetch('/api/manager/restaurant', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, address, taxRate }),
      })
      if (res.ok) {
        setSaveSuccess(true)
        fetchData()
      }
    } catch (err) {
      console.error('Update failed')
    }
  }

  const handleDeleteStaff = async (id: string) => {
    if (!confirm('Are you sure you want to delete this staff account?')) return
    try {
      const res = await fetch(`/api/manager/users/${id}`, { method: 'DELETE' })
      if (res.ok) fetchData()
    } catch (err) {
      console.error('Delete failed')
    }
  }

  return (
    <AppShell
      title="Manager Control Portal"
      subtitle="Comprehensive restaurant operations, settings & staff provisioning"
      role="MANAGER"
      userName="Manager Account"
      restaurantName={restaurant?.name || 'Your Restaurant'}
    >
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 bg-white p-1.5 rounded-2xl border border-[#E8E8E6] w-fit shadow-xs">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'OVERVIEW' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            Operational Overview
          </button>
          <button
            onClick={() => setActiveTab('SETTINGS')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'SETTINGS' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            Restaurant Settings
          </button>
          <button
            onClick={() => setActiveTab('STAFF')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'STAFF' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            Staff & Kitchen Roster ({staffUsers.length})
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                title="Daily Revenue"
                value="₹48,920.00"
                subtitle="32 Orders Completed"
                icon={DollarSign}
                badgeText="+18% vs Yesterday"
                badgeVariant="success"
              />
              <StatCard
                title="Table Turnover"
                value="42 Mins"
                subtitle="Optimal speed"
                icon={TrendingUp}
                badgeText="Target Met"
                badgeVariant="success"
              />
              <StatCard
                title="Staff Accounts"
                value={`${staffUsers.length} Active`}
                subtitle="Floor & Kitchen Roster"
                icon={Users}
                badgeText="Roster Active"
                badgeVariant="info"
              />
              <StatCard
                title="Menu Items Live"
                value={`${restaurant?._count?.menuItems || 68} Items`}
                subtitle="Configured in menu"
                icon={Utensils}
                badgeText="All Active"
                badgeVariant="neutral"
              />
            </div>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Recent Dining Sessions & Offline Settlement Audits</CardTitle>
                  <p className="text-xs text-[#6B6F76] mt-0.5">Verified session receipts and closure logs</p>
                </div>
                <Button size="sm" variant="secondary">Export Report</Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#202124]">
                    <thead>
                      <tr className="border-b border-[#E8E8E6] text-[#9A9DA3] uppercase font-bold text-[10px] tracking-wider">
                        <th className="py-3 px-4">Session ID</th>
                        <th className="py-3 px-4">Table</th>
                        <th className="py-3 px-4">Total Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Confirmed By</th>
                        <th className="py-3 px-4">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E8E6]/60 font-medium">
                      <tr className="hover:bg-[#F7F7F5] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#F15A3A]">#DS-8849</td>
                        <td className="py-3.5 px-4">Table #04</td>
                        <td className="py-3.5 px-4 font-bold">₹1,491.00</td>
                        <td className="py-3.5 px-4"><Badge variant="CLOSED">CLOSED & PAID</Badge></td>
                        <td className="py-3.5 px-4">Sarah Jenkins (Staff)</td>
                        <td className="py-3.5 px-4 text-[#9A9DA3]">10 mins ago</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab 2: Restaurant Settings */}
        {activeTab === 'SETTINGS' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Permitted Restaurant Configuration</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">Update contact phone, address, and tax rate for {restaurant?.name}</p>
              </div>
            </CardHeader>
            <CardContent>
              {saveSuccess && (
                <div className="mb-4 p-3.5 rounded-xl bg-[#EAF7F2] border border-[#2E9B72]/30 text-[#2E9B72] text-xs font-bold flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Restaurant details updated successfully!</span>
                </div>
              )}
              <form onSubmit={handleUpdateSettings} className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                    Contact Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                    Physical Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Fine Dining Street"
                    className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6F76] mb-1">
                    Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-[#F7F7F5] border border-[#E8E8E6] rounded-xl text-xs font-semibold text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#F15A3A]"
                  />
                </div>

                <div className="pt-2">
                  <Button type="submit" variant="primary">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Settings</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Tab 3: Staff Roster */}
        {activeTab === 'STAFF' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Staff & Kitchen Accounts Roster</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">Provision floor staff and kitchen accounts for your restaurant</p>
              </div>
              <Button size="sm" variant="primary" onClick={() => setIsUserModalOpen(true)}>
                <Plus className="w-4 h-4" />
                <span>Add Staff User</span>
              </Button>
            </CardHeader>
            <CardContent>
              {staffUsers.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#6B6F76]">No staff accounts found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#202124]">
                    <thead>
                      <tr className="border-b border-[#E8E8E6] text-[#9A9DA3] uppercase font-bold text-[10px] tracking-wider">
                        <th className="py-3 px-4">Staff Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Assigned Role</th>
                        <th className="py-3 px-4">Created Date</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E8E6]/60 font-medium">
                      {staffUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F7F7F5] transition-colors">
                          <td className="py-3.5 px-4 font-bold">{u.name || 'Unnamed'}</td>
                          <td className="py-3.5 px-4 text-[#6B6F76]">{u.email}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF]">
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[#9A9DA3]">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 px-4">
                            <Button size="sm" variant="danger" onClick={() => handleDeleteStaff(u.id)}>
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSuccess={fetchData}
        isSuperAdmin={false}
      />
    </AppShell>
  )
}
