'use client'

import React, { useState, useEffect } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { UserModal } from '@/components/modals/UserModal'
import { TableModal } from '@/components/modals/TableModal'
import { PrintQrModal } from '@/components/modals/PrintQrModal'
import { CategoryModal } from '@/components/modals/CategoryModal'
import { MenuItemModal } from '@/components/modals/MenuItemModal'
import { PrintBillModal } from '@/components/modals/PrintBillModal'
import { EditBillModal } from '@/components/modals/EditBillModal'
import { ConfirmPaymentModal } from '@/components/modals/ConfirmPaymentModal'
import {
  DollarSign,
  TrendingUp,
  Users,
  Utensils,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  QrCode,
  Printer,
  RefreshCw,
  UtensilsCrossed,
  Layers,
  BookOpen,
  Receipt,
  AlertTriangle,
  Sliders,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react'

export default function ManagerPage() {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TABLES' | 'CATEGORIES' | 'MENU_ITEMS' | 'BILLING' | 'SETTINGS' | 'STAFF'>('OVERVIEW')
  const [restaurant, setRestaurant] = useState<any | null>(null)
  const [staffUsers, setStaffUsers] = useState<any[]>([])
  const [tables, setTables] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [billingSessions, setBillingSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Modals state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [isTableModalOpen, setIsTableModalOpen] = useState(false)
  const [editTableData, setEditTableData] = useState<any | null>(null)
  const [printQrTable, setPrintQrTable] = useState<any | null>(null)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [editCategoryData, setEditCategoryData] = useState<any | null>(null)
  const [isMenuItemModalOpen, setIsMenuItemModalOpen] = useState(false)
  const [editMenuItemData, setEditMenuItemData] = useState<any | null>(null)
  const [printBillSession, setPrintBillSession] = useState<any | null>(null)
  const [editBillSessionId, setEditBillSessionId] = useState<string | null>(null)
  const [editBillData, setEditBillData] = useState<any | null>(null)
  const [confirmPaymentSession, setConfirmPaymentSession] = useState<any | null>(null)

  // Edit settings state
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [taxRate, setTaxRate] = useState<number>(5.0)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [restRes, staffRes, tablesRes, catRes, itemsRes, billsRes] = await Promise.all([
        fetch('/api/manager/restaurant'),
        fetch('/api/manager/users'),
        fetch('/api/manager/tables'),
        fetch('/api/manager/categories'),
        fetch('/api/manager/menu-items'),
        fetch('/api/staff/bills'),
      ])

      const restData = await restRes.json()
      const staffData = await staffRes.json()
      const tablesData = await tablesRes.json()
      const catData = await catRes.json()
      const itemsData = await itemsRes.json()
      const billsData = await billsRes.json()

      if (restData.success && restData.restaurant) {
        setRestaurant(restData.restaurant)
        setPhone(restData.restaurant.phone || '')
        setAddress(restData.restaurant.address || '')
        setTaxRate(Number(restData.restaurant.taxRate || 5.0))
      }
      if (staffData.success) setStaffUsers(staffData.users || [])
      if (tablesData.success) setTables(tablesData.tables || [])
      if (catData.success) setCategories(catData.categories || [])
      if (itemsData.success) setMenuItems(itemsData.menuItems || [])
      if (billsData.success) setBillingSessions(billsData.sessions || [])
    } catch (err: any) {
      console.error('Failed to load manager data')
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

  const handleDeleteTable = async (id: string) => {
    if (!confirm('Are you sure you want to delete this table?')) return
    try {
      const res = await fetch(`/api/manager/tables/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || 'Failed to delete table')
        return
      }
      fetchData()
    } catch (err) {
      console.error('Delete failed')
    }
  }

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu category?')) return
    try {
      const res = await fetch(`/api/manager/categories/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (res.ok) {
        if (data.deactivated) alert(data.message)
        fetchData()
      }
    } catch (err) {
      console.error('Delete category failed')
    }
  }

  const handleDeleteMenuItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return
    try {
      const res = await fetch(`/api/manager/menu-items/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (res.ok) {
        if (data.disabled) alert(data.message)
        fetchData()
      }
    } catch (err) {
      console.error('Delete menu item failed')
    }
  }

  const handleGenerateBill = async (sessionId: string) => {
    try {
      const res = await fetch('/api/staff/bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        fetchData()
      } else {
        alert(data.error || 'Failed to generate bill')
      }
    } catch (err) {
      alert('Error connecting to billing server')
    }
  }

  const handleLogPrint = async (sessionId: string) => {
    try {
      await fetch(`/api/staff/bills/${sessionId}/print`, { method: 'POST' })
      fetchData()
    } catch (err) {
      console.error('Failed to log print')
    }
  }

  const handleRegenerateQr = async (id: string) => {
    try {
      const res = await fetch(`/api/manager/tables/${id}/regenerate-qr`, { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        fetchData()
        if (printQrTable?.id === id) {
          setPrintQrTable(data.table)
        }
      }
    } catch (err) {
      console.error('Regenerate failed')
    }
  }

  const readyBillingCount = billingSessions.filter((s) => s.isReadyForBilling).length

  return (
    <AppShell
      title="Manager Control Portal"
      subtitle="Comprehensive restaurant operations, tables setup, digital menu, staff billing & roster"
      role="MANAGER"
      userName="Manager Account"
      restaurantName={restaurant?.name || 'Your Restaurant'}
    >
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-[#E8E8E6] w-fit shadow-xs">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'OVERVIEW' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('TABLES')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'TABLES' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            Tables & QR Setup ({tables.length})
          </button>
          <button
            onClick={() => setActiveTab('CATEGORIES')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'CATEGORIES' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            Menu Categories ({categories.length})
          </button>
          <button
            onClick={() => setActiveTab('MENU_ITEMS')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'MENU_ITEMS' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            Digital Menu Items ({menuItems.length})
          </button>
          <button
            onClick={() => setActiveTab('BILLING')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
              activeTab === 'BILLING' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Billing & Invoices ({readyBillingCount} Ready)</span>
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
            Staff Roster ({staffUsers.length})
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                title="Billing Ready Sessions"
                value={`${readyBillingCount} Sessions`}
                subtitle="All orders SERVED"
                icon={Receipt}
                badgeText={readyBillingCount > 0 ? 'Billing Ready' : 'In Service'}
                badgeVariant={readyBillingCount > 0 ? 'success' : 'info'}
              />
              <StatCard
                title="Physical Tables"
                value={`${tables.length} Tables`}
                subtitle="Configured dining tables"
                icon={UtensilsCrossed}
                badgeText="Configured"
                badgeVariant="info"
              />
              <StatCard
                title="Active Menu Items"
                value={`${menuItems.length} Dishes`}
                subtitle={`${categories.length} Categories`}
                icon={BookOpen}
                badgeText="Digital Menu"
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
            </div>
          </div>
        )}

        {/* Tab 2: Tables & QR Setup */}
        {activeTab === 'TABLES' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Physical Tables & QR Code Management ({tables.length})</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">
                  Configure dining tables, regenerate QR identifiers, and print table QR cards
                </p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setEditTableData(null)
                  setIsTableModalOpen(true)
                }}
              >
                <Plus className="w-4 h-4" />
                <span>Create Table</span>
              </Button>
            </CardHeader>
            <CardContent>
              {tables.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#6B6F76]">
                  No tables created yet. Click "Create Table" to add physical dining tables.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#202124]">
                    <thead>
                      <tr className="border-b border-[#E8E8E6] text-[#9A9DA3] uppercase font-bold text-[10px] tracking-wider">
                        <th className="py-3 px-4">Table Number</th>
                        <th className="py-3 px-4">Capacity</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">QR Identifier</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E8E6]/60 font-medium">
                      {tables.map((t) => (
                        <tr key={t.id} className="hover:bg-[#F7F7F5] transition-colors">
                          <td className="py-3.5 px-4 font-bold text-[#202124]">{t.tableNumber}</td>
                          <td className="py-3.5 px-4">{t.capacity} Guests</td>
                          <td className="py-3.5 px-4">
                            <Badge variant={t.status}>{t.status}</Badge>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-[#6B6F76]">
                            {t.qrCodeIdentifier.slice(0, 8)}...
                          </td>
                          <td className="py-3.5 px-4 flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setPrintQrTable(t)}
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Print QR</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditTableData(t)
                                setIsTableModalOpen(true)
                              }}
                            >
                              <Edit className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteTable(t.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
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

        {/* Tab 3: Menu Categories */}
        {activeTab === 'CATEGORIES' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Menu Categories ({categories.length})</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">
                  Organize dishes into menu sections (Starters, Mains, Desserts, Beverages)
                </p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setEditCategoryData(null)
                  setIsCategoryModalOpen(true)
                }}
              >
                <Plus className="w-4 h-4" />
                <span>Create Category</span>
              </Button>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#6B6F76]">
                  No categories created yet. Click "Create Category" to set up menu sections.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#202124]">
                    <thead>
                      <tr className="border-b border-[#E8E8E6] text-[#9A9DA3] uppercase font-bold text-[10px] tracking-wider">
                        <th className="py-3 px-4">Display Order</th>
                        <th className="py-3 px-4">Category Name</th>
                        <th className="py-3 px-4">Description</th>
                        <th className="py-3 px-4">Dishes Count</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E8E6]/60 font-medium">
                      {categories.map((c) => (
                        <tr key={c.id} className="hover:bg-[#F7F7F5] transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#6B6F76]">#{c.displayOrder}</td>
                          <td className="py-3.5 px-4 font-bold text-[#202124]">{c.name}</td>
                          <td className="py-3.5 px-4 text-[#6B6F76] max-w-xs truncate">{c.description || '—'}</td>
                          <td className="py-3.5 px-4 font-semibold">{c._count?.items || 0} items</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                c.isActive
                                  ? 'bg-[#EAF7F2] text-[#2E9B72] border border-[#2E9B72]/30'
                                  : 'bg-[#F7F7F5] text-[#9A9DA3] border border-[#E8E8E6]'
                              }`}
                            >
                              {c.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditCategoryData(c)
                                setIsCategoryModalOpen(true)
                              }}
                            >
                              <Edit className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteCategory(c.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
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

        {/* Tab 4: Digital Menu Items */}
        {activeTab === 'MENU_ITEMS' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Digital Menu Items ({menuItems.length})</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">
                  Configure food dishes, prices, and availability flags for customer ordering
                </p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setEditMenuItemData(null)
                  setIsMenuItemModalOpen(true)
                }}
              >
                <Plus className="w-4 h-4" />
                <span>Create Menu Item</span>
              </Button>
            </CardHeader>
            <CardContent>
              {menuItems.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#6B6F76]">
                  No menu items added yet. Click "Create Menu Item" to populate your digital menu.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#202124]">
                    <thead>
                      <tr className="border-b border-[#E8E8E6] text-[#9A9DA3] uppercase font-bold text-[10px] tracking-wider">
                        <th className="py-3 px-4">Dish Name</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Description</th>
                        <th className="py-3 px-4">Availability</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E8E6]/60 font-medium">
                      {menuItems.map((item) => (
                        <tr key={item.id} className="hover:bg-[#F7F7F5] transition-colors">
                          <td className="py-3.5 px-4 font-bold text-[#202124]">{item.name}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-md bg-[#FFF3EE] text-[#F15A3A] border border-[#FFE8DF] font-bold text-[10px]">
                              {item.category?.name || 'Uncategorized'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-[#F15A3A]">
                            ₹{Number(item.price).toFixed(2)}
                          </td>
                          <td className="py-3.5 px-4 text-[#6B6F76] max-w-xs truncate">{item.description || '—'}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                item.isAvailable
                                  ? 'bg-[#EAF7F2] text-[#2E9B72] border border-[#2E9B72]/30'
                                  : 'bg-[#FDEEEF] text-[#D85C67] border border-[#FCD8DA]'
                              }`}
                            >
                              {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditMenuItemData(item)
                                setIsMenuItemModalOpen(true)
                              }}
                            >
                              <Edit className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteMenuItem(item.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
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

        {/* Tab 5: Billing & Invoices */}
        {activeTab === 'BILLING' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Manager Billing Portal ({billingSessions.length} Active Sessions)</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">
                  Oversee server-side bill calculations, adjustments, invoice printing & payment confirmation
                </p>
              </div>
              <Button size="sm" variant="secondary" onClick={fetchData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Bills</span>
              </Button>
            </CardHeader>
            <CardContent>
              {billingSessions.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#6B6F76]">
                  No active dining sessions found for billing.
                </div>
              ) : (
                <div className="space-y-6">
                  {billingSessions.map((session) => {
                    const bill = session.bill
                    const isReady = session.isReadyForBilling
                    const unservedReason = session.unservedStatusReason

                    return (
                      <div
                        key={session.id}
                        className={`p-5 rounded-2xl border transition-all space-y-4 ${
                          isReady
                            ? 'border-[#2E9B72]/40 bg-white shadow-xs'
                            : 'border-[#E8E8E6] bg-[#F7F7F5]/60'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E8E6] pb-3">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-sm text-[#202124]">
                                {session.tableGroup
                                  ? `Table Group: ${session.tableGroup.name}`
                                  : session.table
                                  ? `Table #${session.table.tableNumber} (Cap: ${session.table.capacity})`
                                  : 'Dining Seating'}
                              </span>
                              <span className="text-[10px] font-mono text-[#9A9DA3] bg-[#F7F7F5] px-2 py-0.5 rounded border border-[#E8E8E6]">
                                SESSION #{session.id.slice(0, 8)}
                              </span>
                            </div>
                            <p className="text-xs text-[#6B6F76] font-medium mt-0.5">
                              Started {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {session.orders?.length || 0} order ticket(s)
                            </p>
                          </div>

                          <div className="flex items-center space-x-2">
                            {isReady ? (
                              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#EAF7F2] text-[#2E9B72] border border-[#2E9B72]/30 flex items-center space-x-1">
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>READY FOR BILLING</span>
                              </span>
                            ) : (
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FFF7EC] text-[#D89B45] border border-[#D89B45]/30 flex items-center space-x-1">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>{unservedReason || 'BILL NOT READY'}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Included Orders */}
                        <div className="space-y-2">
                          <h4 className="font-bold text-xs uppercase tracking-wider text-[#6B6F76]">
                            Served Dining Orders ({session.orders?.length || 0})
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {session.orders?.map((ord: any) => (
                              <div
                                key={ord.id}
                                className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                                  ord.status === 'SERVED'
                                    ? 'bg-[#F7F7F5] border-[#E8E8E6]'
                                    : 'bg-[#FFF7EC]/50 border-[#D89B45]/30'
                                }`}
                              >
                                <div className="flex justify-between items-center font-bold">
                                  <span>Order #{ord.id.slice(0, 8)} ({ord.user?.name || 'Guest'})</span>
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                      ord.status === 'SERVED'
                                        ? 'bg-[#2E9B72] text-white'
                                        : 'bg-[#D89B45] text-white'
                                    }`}
                                  >
                                    {ord.status}
                                  </span>
                                </div>
                                <div className="space-y-1 pt-1">
                                  {ord.items?.map((it: any) => (
                                    <div key={it.id} className="flex justify-between text-[#6B6F76] font-medium">
                                      <span>{it.quantity}x {it.menuItem?.name}</span>
                                      <span className="font-bold text-[#202124]">₹{Number(it.subtotal).toFixed(2)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Bill Summary Card */}
                        {bill ? (
                          <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E8E8E6] space-y-3">
                            <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-2">
                              <span className="font-bold text-xs text-[#202124] flex items-center space-x-1.5">
                                <Receipt className="w-4 h-4 text-[#F15A3A]" />
                                <span>Calculated Server Invoice</span>
                              </span>
                              <span className="font-mono text-xs font-bold text-[#6B6F76]">
                                BILL ID: #{bill.id.slice(0, 8).toUpperCase()}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                              <div>
                                <span className="text-[#9A9DA3] font-bold text-[10px] uppercase">Food Subtotal</span>
                                <p className="font-extrabold text-[#202124]">₹{Number(bill.subtotal).toFixed(2)}</p>
                              </div>
                              <div>
                                <span className="text-[#9A9DA3] font-bold text-[10px] uppercase">Service Charge</span>
                                <p className="font-extrabold text-[#202124]">₹{Number(bill.serviceCharge).toFixed(2)}</p>
                              </div>
                              <div>
                                <span className="text-[#9A9DA3] font-bold text-[10px] uppercase">Govt Tax ({bill.taxRate}%)</span>
                                <p className="font-extrabold text-[#202124]">₹{Number(bill.taxAmount).toFixed(2)}</p>
                              </div>
                              <div>
                                <span className="text-[#9A9DA3] font-bold text-[10px] uppercase">Grand Total</span>
                                <p className="font-extrabold text-[#F15A3A] text-sm">₹{Number(bill.grandTotal).toFixed(2)}</p>
                              </div>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-[#E8E8E6]">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  setEditBillSessionId(session.id)
                                  setEditBillData(bill)
                                }}
                              >
                                <Sliders className="w-3.5 h-3.5" />
                                <span>Adjust Charges</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  setPrintBillSession({
                                    ...session,
                                    bill,
                                  })
                                }}
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Print Bill</span>
                              </Button>
                              <button
                                onClick={() => {
                                  setConfirmPaymentSession({
                                    ...session,
                                    bill,
                                  })
                                }}
                                disabled={!isReady}
                                className="px-3.5 py-1.5 rounded-xl bg-[#2E9B72] hover:bg-[#25825F] disabled:opacity-50 text-white font-extrabold text-xs transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
                              >
                                <ShieldCheck className="w-4 h-4" />
                                <span>Confirm Payment</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-2 flex items-center justify-between">
                            {!isReady && (
                              <p className="text-xs text-[#D89B45] font-semibold flex items-center space-x-1">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>Bill generation blocked: All orders must be SERVED first.</span>
                              </p>
                            )}
                            <div className="ml-auto">
                              <Button
                                size="sm"
                                variant="primary"
                                disabled={!isReady}
                                onClick={() => handleGenerateBill(session.id)}
                              >
                                <Receipt className="w-3.5 h-3.5" />
                                <span>Generate Bill Invoice</span>
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tab 6: Restaurant Settings */}
        {activeTab === 'SETTINGS' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Restaurant Configuration</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">Update contact phone, address, and tax rate</p>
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

        {/* Tab 7: Staff Roster */}
        {activeTab === 'STAFF' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Staff & Kitchen Accounts Roster</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">Provision floor staff and kitchen accounts</p>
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

      {/* Modals */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSuccess={fetchData}
        isSuperAdmin={false}
      />

      <TableModal
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
        onSuccess={fetchData}
        initialData={editTableData}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSuccess={fetchData}
        initialData={editCategoryData}
      />

      <MenuItemModal
        isOpen={isMenuItemModalOpen}
        onClose={() => setIsMenuItemModalOpen(false)}
        onSuccess={fetchData}
        categories={categories}
        initialData={editMenuItemData}
      />

      <PrintQrModal
        isOpen={Boolean(printQrTable)}
        onClose={() => setPrintQrTable(null)}
        table={printQrTable}
        restaurantName={restaurant?.name}
        onRegenerateQr={handleRegenerateQr}
      />

      <PrintBillModal
        isOpen={Boolean(printBillSession)}
        onClose={() => setPrintBillSession(null)}
        sessionData={printBillSession}
        billData={printBillSession?.bill}
        onLogPrint={handleLogPrint}
      />

      <EditBillModal
        isOpen={Boolean(editBillSessionId)}
        onClose={() => {
          setEditBillSessionId(null)
          setEditBillData(null)
        }}
        sessionId={editBillSessionId}
        billData={editBillData}
        onSuccess={fetchData}
      />

      <ConfirmPaymentModal
        isOpen={Boolean(confirmPaymentSession)}
        onClose={() => setConfirmPaymentSession(null)}
        sessionData={confirmPaymentSession}
        billData={confirmPaymentSession?.bill}
        onSuccess={fetchData}
      />
    </AppShell>
  )
}
