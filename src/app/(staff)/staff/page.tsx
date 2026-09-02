'use client'

import React, { useState, useEffect } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TableGroupModal } from '@/components/modals/TableGroupModal'
import { PrintQrModal } from '@/components/modals/PrintQrModal'
import { PrintBillModal } from '@/components/modals/PrintBillModal'
import { EditBillModal } from '@/components/modals/EditBillModal'
import { ConfirmPaymentModal } from '@/components/modals/ConfirmPaymentModal'
import {
  UtensilsCrossed,
  Users,
  Clock,
  Layers,
  RefreshCw,
  Printer,
  Receipt,
  AlertTriangle,
  Sliders,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  Key,
} from 'lucide-react'

export default function StaffPage() {
  const [activeTab, setActiveTab] = useState<'FLOOR' | 'BILLING'>('FLOOR')
  const [tables, setTables] = useState<any[]>([])
  const [tableGroups, setTableGroups] = useState<any[]>([])
  const [billingSessions, setBillingSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('ALL')

  // Dev OTP monitoring state
  const [devOtps, setDevOtps] = useState<any[]>([])
  const [isDevEnvironment, setIsDevEnvironment] = useState(false)

  // Modals state
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false)
  const [selectedTableForQr, setSelectedTableForQr] = useState<any | null>(null)
  const [printBillSession, setPrintBillSession] = useState<any | null>(null)
  const [editBillSessionId, setEditBillSessionId] = useState<string | null>(null)
  const [editBillData, setEditBillData] = useState<any | null>(null)
  const [confirmPaymentSession, setConfirmPaymentSession] = useState<any | null>(null)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [tablesRes, groupsRes, billsRes] = await Promise.all([
        fetch('/api/staff/tables'),
        fetch('/api/staff/table-groups'),
        fetch('/api/staff/bills'),
      ])

      const tablesData = await tablesRes.json()
      const groupsData = await groupsRes.json()
      const billsData = await billsRes.json()

      if (tablesData.success) setTables(tablesData.tables || [])
      if (groupsData.success) setTableGroups(groupsData.tableGroups || [])
      if (billsData.success) setBillingSessions(billsData.sessions || [])
    } catch (err: any) {
      setError('Failed to fetch floor operations data')
    } finally {
      setLoading(false)
    }
  }

  const fetchDevOtps = async () => {
    try {
      const res = await fetch('/api/staff/customer-otps')
      const data = await res.json()
      if (data.success) {
        setIsDevEnvironment(Boolean(data.isDevMode))
        setDevOtps(data.otps || [])
      }
    } catch (err) {
      // Ignore in production
    }
  }

  useEffect(() => {
    fetchData()
    fetchDevOtps()
    const interval = setInterval(fetchDevOtps, 4000)
    return () => clearInterval(interval)
  }, [])

  const handleReleaseGroup = async (groupId: string) => {
    if (!confirm('Are you sure you want to release and disband this table group?')) return
    try {
      const res = await fetch(`/api/staff/table-groups/${groupId}/release`, {
        method: 'POST',
      })
      if (res.ok) fetchData()
    } catch (err) {
      console.error('Failed to release group')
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

  // Filtered tables
  const filteredTables = tables.filter((t) => {
    if (filterStatus === 'ALL') return true
    if (filterStatus === 'GROUPED') return Boolean(t.tableGroupId)
    return t.status === filterStatus
  })

  // Metrics
  const occupiedCount = tables.filter((t) => t.status === 'OCCUPIED' || t.sessions?.length > 0).length
  const availableCount = tables.filter((t) => t.status === 'AVAILABLE' && !t.sessions?.length).length
  const groupedCount = tableGroups.length
  const readyBillingCount = billingSessions.filter((s) => s.isReadyForBilling).length

  return (
    <AppShell
      title="Staff Floor Operations & Billing Portal"
      subtitle="Live table map, table grouping, order management, server-side billing & payment confirmation"
      role="STAFF"
      userName="Floor Staff Operator"
    >
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* DEV ONLY OTP MONITORING WIDGET */}
        {isDevEnvironment && devOtps.length > 0 && (
          <div className="p-4 rounded-2xl bg-[#FFF7EC] border-2 border-dashed border-[#D89B45] space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-md bg-[#D89B45] text-white text-[10px] font-extrabold uppercase">
                  Development Mode Only
                </span>
                <h4 className="font-extrabold text-xs text-[#202124]">
                  Active Customer Verification Codes ({devOtps.length})
                </h4>
              </div>
              <span className="text-[10px] text-[#6B6F76] font-mono">Auto-refreshes live</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {devOtps.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white border border-[#E8E8E6] space-y-1 shadow-xs">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#6B6F76] font-medium">+91 {item.phone}</span>
                    <span className="text-[10px] font-mono text-[#D89B45] font-bold">
                      {Math.floor(item.secondsRemaining / 60)}:
                      {String(item.secondsRemaining % 60).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] uppercase font-bold text-[#9A9DA3]">OTP Code:</span>
                    <span className="font-mono font-extrabold text-lg tracking-widest text-[#F15A3A]">
                      {item.code}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 bg-white p-1.5 rounded-2xl border border-[#E8E8E6] w-fit shadow-xs">
          <button
            onClick={() => setActiveTab('FLOOR')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'FLOOR' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            Floor Table Map
          </button>
          <button
            onClick={() => setActiveTab('BILLING')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'BILLING' ? 'bg-[#F15A3A] text-white shadow-xs' : 'text-[#6B6F76] hover:bg-[#F7F7F5]'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Staff Billing & Invoices ({readyBillingCount} Ready)</span>
          </button>
        </div>

        {/* Operational Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Available Tables"
            value={`${availableCount} Ready`}
            subtitle="Ready for walk-in seating"
            icon={UtensilsCrossed}
            badgeText="Available"
            badgeVariant="success"
          />
          <StatCard
            title="Occupied Tables"
            value={`${occupiedCount} Tables`}
            subtitle="Dining in progress"
            icon={Users}
            badgeText="In Service"
            badgeVariant="warning"
          />
          <StatCard
            title="Active Table Groups"
            value={`${groupedCount} Groups`}
            subtitle="Multi-table party seating"
            icon={Layers}
            badgeText="Combined"
            badgeVariant="info"
          />
          <StatCard
            title="Billing Ready Sessions"
            value={`${readyBillingCount} Sessions`}
            subtitle="All orders SERVED"
            icon={Receipt}
            badgeText={readyBillingCount > 0 ? 'Billing Ready' : 'Pending'}
            badgeVariant={readyBillingCount > 0 ? 'success' : 'info'}
          />
        </div>

        {/* TAB 1: FLOOR TABLE MAP */}
        {activeTab === 'FLOOR' && (
          <div className="space-y-8">
            {/* Top Control Bar */}
            <div className="p-5 rounded-2xl bg-white border border-[#E8E8E6] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#F15A3A] flex items-center justify-center font-bold border border-[#FFE8DF]">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#202124] text-sm">Dining Floor Map & Table Groups</h3>
                  <p className="text-xs text-[#6B6F76]">
                    Manage seating, create multi-table groups, and oversee live dining sessions.
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3 w-full md:w-auto">
                <Button size="sm" variant="secondary" onClick={fetchData} disabled={loading}>
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </Button>
                <Button size="sm" variant="primary" onClick={() => setIsGroupModalOpen(true)}>
                  <Layers className="w-4 h-4" />
                  <span>Group Tables</span>
                </Button>
              </div>
            </div>

            {/* Active Table Groups Bar */}
            {tableGroups.length > 0 && (
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Active Multi-Table Groups ({tableGroups.length})</CardTitle>
                    <p className="text-xs text-[#6B6F76] mt-0.5">Combined physical tables for large party seating</p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tableGroups.map((g) => (
                      <div
                        key={g.id}
                        className="p-4 rounded-xl border border-[#FFE8DF] bg-[#FFF3EE]/50 flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <Layers className="w-4 h-4 text-[#F15A3A]" />
                            <h4 className="font-bold text-xs text-[#202124]">{g.name}</h4>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {g.tables.map((t: any) => (
                              <span
                                key={t.id}
                                className="px-2 py-0.5 rounded-md bg-white border border-[#E8E8E6] text-[10px] font-bold text-[#F15A3A]"
                              >
                                {t.tableNumber} (Cap: {t.capacity})
                              </span>
                            ))}
                          </div>
                        </div>
                        <Button size="sm" variant="secondary" onClick={() => handleReleaseGroup(g.id)}>
                          <span>Release</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Floor Table Map Grid */}
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Floor Table Layout & Status Map</CardTitle>
                  <p className="text-xs text-[#6B6F76] mt-0.5">Click any table to view QR code or manage dining session</p>
                </div>
                {/* Status Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {['ALL', 'AVAILABLE', 'OCCUPIED', 'RESERVED', 'GROUPED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setFilterStatus(st)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        filterStatus === st
                          ? 'bg-[#F15A3A] text-white shadow-xs'
                          : 'bg-[#F7F7F5] text-[#6B6F76] hover:bg-[#E8E8E6]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="p-8 text-center text-xs text-[#6B6F76] font-semibold">
                    Loading live floor map data...
                  </div>
                ) : filteredTables.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#6B6F76]">No tables match the selected filter.</div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {filteredTables.map((t) => {
                      const hasActiveSession = t.sessions?.length > 0
                      const isGrouped = Boolean(t.tableGroupId)
                      const displayStatus = hasActiveSession ? 'OCCUPIED' : t.status

                      return (
                        <div
                          key={t.id}
                          className={`p-4 rounded-2xl border transition-all flex flex-col justify-between relative group ${
                            displayStatus === 'OCCUPIED'
                              ? 'border-[#FFE8DF] bg-[#FFF3EE]'
                              : displayStatus === 'RESERVED'
                              ? 'border-[#FEF3D6] bg-[#FFFBEB]'
                              : 'border-[#E8E8E6] bg-white hover:border-[#F15A3A]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-extrabold text-sm text-[#202124]">{t.tableNumber}</span>
                            <Badge
                              variant={
                                displayStatus === 'OCCUPIED'
                                  ? 'OCCUPIED'
                                  : displayStatus === 'RESERVED'
                                  ? 'RESERVED'
                                  : 'AVAILABLE'
                              }
                            >
                              {displayStatus}
                            </Badge>
                          </div>

                          <div className="space-y-1 my-2">
                            <div className="flex items-center space-x-1.5 text-xs text-[#6B6F76] font-medium">
                              <Users className="w-3.5 h-3.5" />
                              <span>Capacity: {t.capacity}</span>
                            </div>
                            {isGrouped && (
                              <div className="inline-flex items-center space-x-1 text-[10px] font-bold text-[#F15A3A] bg-white px-2 py-0.5 rounded-md border border-[#FFE8DF]">
                                <Layers className="w-3 h-3" />
                                <span>{t.tableGroup?.name || 'Grouped'}</span>
                              </div>
                            )}
                          </div>

                          <div className="pt-3 border-t border-[#E8E8E6]/60 flex items-center justify-between">
                            <button
                              onClick={() => setSelectedTableForQr(t)}
                              className="text-[11px] font-bold text-[#F15A3A] hover:underline flex items-center space-x-1 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>QR Card</span>
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 2: STAFF BILLING & INVOICE MANAGEMENT */}
        {activeTab === 'BILLING' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Staff Billing Operations ({billingSessions.length} Active Sessions)</CardTitle>
                <p className="text-xs text-[#6B6F76] mt-0.5">
                  Generate, edit, print invoices, and confirm payment to finalize sessions and release tables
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
                        {/* Header info */}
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

                          {/* Readiness Badge */}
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

                        {/* Included Orders & Items List */}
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

                        {/* Bill Breakdown (If Bill generated) */}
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

                            {/* Action Buttons for Bill */}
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
                          /* Action to Generate Bill */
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
      </div>

      {/* Modals */}
      <TableGroupModal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        onSuccess={fetchData}
        availableTables={tables}
      />

      <PrintQrModal
        isOpen={Boolean(selectedTableForQr)}
        onClose={() => setSelectedTableForQr(null)}
        table={selectedTableForQr}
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
