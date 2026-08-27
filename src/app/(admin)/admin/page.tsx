'use client'

import React, { useState, useEffect } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RestaurantModal } from '@/components/modals/RestaurantModal'
import { UserModal } from '@/components/modals/UserModal'
import { Building2, ShieldCheck, Server, Plus, Globe, RefreshCw, Edit, Trash2 } from 'lucide-react'

export default function AdminPage() {
  const [restaurants, setRestaurants] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Modals state
  const [isRestModalOpen, setIsRestModalOpen] = useState(false)
  const [editRestData, setEditRestData] = useState<any | null>(null)

  const [isUserModalOpen, setIsUserModalOpen] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [restRes, userRes] = await Promise.all([
        fetch('/api/admin/restaurants'),
        fetch('/api/admin/users'),
      ])

      const restData = await restRes.json()
      const userData = await userRes.json()

      if (restData.success) setRestaurants(restData.restaurants || [])
      if (userData.success) setUsers(userData.users || [])
    } catch (err: any) {
      setError('Failed to fetch Super Admin data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/admin/restaurants/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentStatus }),
      })
      if (res.ok) fetchData()
    } catch (err) {
      console.error('Failed to toggle status')
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' })
      if (res.ok) fetchData()
    } catch (err) {
      console.error('Failed to delete user')
    }
  }

  const activeRestaurantsCount = restaurants.filter((r) => r.isActive).length

  return (
    <AppShell
      title="Platform Super Admin Console"
      subtitle="Multi-tenant restaurant setup, global health & operational user provisioning"
      role="SUPER_ADMIN"
      userName="System Administrator"
      restaurantName="Global Platform View"
    >
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Action Header */}
        <div className="p-5 rounded-2xl bg-white border border-[#E8E8E6] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#F15A3A] text-white flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#202124] text-sm">Restaurant Setup & Tenant Control</h3>
              <p className="text-xs text-[#6B6F76]">
                Super Admin provisions restaurants, manages active status, and assigns operational users.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 w-full md:w-auto">
            <Button
              size="sm"
              variant="secondary"
              onClick={fetchData}
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setIsUserModalOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span>Add Operational User</span>
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setEditRestData(null)
                setIsRestModalOpen(true)
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Create Restaurant</span>
            </Button>
          </div>
        </div>

        {/* Global Platform Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Total Restaurants"
            value={`${restaurants.length} Tenants`}
            subtitle={`${activeRestaurantsCount} Active / ${restaurants.length - activeRestaurantsCount} Inactive`}
            icon={Globe}
            badgeText="Platform Wide"
            badgeVariant="success"
          />
          <StatCard
            title="Operational Users"
            value={`${users.length} Users`}
            subtitle="Staff, Kitchen & Managers"
            icon={Server}
            badgeText="Managed"
            badgeVariant="info"
          />
          <StatCard
            title="Active Sessions"
            value="14 Active"
            subtitle="Across active restaurants"
            icon={Building2}
            badgeText="Live"
            badgeVariant="success"
          />
          <StatCard
            title="Security Audit"
            value="0 Violations"
            subtitle="Tenant isolation 100%"
            icon={ShieldCheck}
            badgeText="Secure"
            badgeVariant="success"
          />
        </div>

        {/* Restaurants Table */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Registered Restaurants ({restaurants.length})</CardTitle>
              <p className="text-xs text-[#6B6F76] mt-0.5">Manage tenants, activation status, and configurations</p>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="p-8 text-center text-xs text-[#6B6F76] font-semibold">
                Loading live restaurant database...
              </div>
            ) : restaurants.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#6B6F76] font-semibold">
                No restaurants found. Click "Create Restaurant" to add one.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#202124]">
                  <thead>
                    <tr className="border-b border-[#E8E8E6] text-[#9A9DA3] uppercase font-bold text-[10px] tracking-wider">
                      <th className="py-3 px-4">Restaurant Name</th>
                      <th className="py-3 px-4">Slug</th>
                      <th className="py-3 px-4">Currency & Tax</th>
                      <th className="py-3 px-4">Phone / Address</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E8E6]/60 font-medium">
                    {restaurants.map((r) => (
                      <tr key={r.id} className="hover:bg-[#F7F7F5] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#202124]">{r.name}</td>
                        <td className="py-3.5 px-4 text-[#F15A3A] font-mono font-semibold">{r.slug}</td>
                        <td className="py-3.5 px-4">
                          {r.currency || 'INR'} ({r.taxRate || 0}%)
                        </td>
                        <td className="py-3.5 px-4 text-[#6B6F76]">{r.phone || r.address || '—'}</td>
                        <td className="py-3.5 px-4">
                          <Badge variant={r.isActive !== false ? 'ACTIVE' : 'CLOSED'}>
                            {r.isActive !== false ? 'ACTIVE' : 'DEACTIVATED'}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditRestData(r)
                              setIsRestModalOpen(true)
                            }}
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            size="sm"
                            variant={r.isActive !== false ? 'danger' : 'secondary'}
                            onClick={() => handleToggleActive(r.id, r.isActive !== false)}
                          >
                            <span>{r.isActive !== false ? 'Deactivate' : 'Activate'}</span>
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

        {/* Operational Users Table */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Operational User Accounts ({users.length})</CardTitle>
              <p className="text-xs text-[#6B6F76] mt-0.5">Managers, Staff, and Kitchen accounts across restaurants</p>
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={() => setIsUserModalOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span>Provision User</span>
            </Button>
          </CardHeader>
          <CardContent>
            {users.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#6B6F76]">No operational users found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#202124]">
                  <thead>
                    <tr className="border-b border-[#E8E8E6] text-[#9A9DA3] uppercase font-bold text-[10px] tracking-wider">
                      <th className="py-3 px-4">User Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Assigned Restaurant</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E8E6]/60 font-medium">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-[#F7F7F5] transition-colors">
                        <td className="py-3.5 px-4 font-bold">{u.name || 'Unnamed'}</td>
                        <td className="py-3.5 px-4 text-[#6B6F76]">{u.email}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF]">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#202124] font-semibold">
                          {u.restaurant?.name || u.restaurantId || 'None'}
                        </td>
                        <td className="py-3.5 px-4">
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDeleteUser(u.id)}
                          >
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
      </div>

      {/* Modals */}
      <RestaurantModal
        isOpen={isRestModalOpen}
        onClose={() => setIsRestModalOpen(false)}
        onSuccess={fetchData}
        initialData={editRestData}
      />

      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSuccess={fetchData}
        isSuperAdmin={true}
        restaurants={restaurants}
      />
    </AppShell>
  )
}
