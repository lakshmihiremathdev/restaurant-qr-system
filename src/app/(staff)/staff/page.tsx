'use client'

import React, { useState, useEffect } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TableGroupModal } from '@/components/modals/TableGroupModal'
import { PrintQrModal } from '@/components/modals/PrintQrModal'
import {
  UtensilsCrossed,
  Users,
  Clock,
  Layers,
  RefreshCw,
  Printer,
} from 'lucide-react'

export default function StaffPage() {
  const [tables, setTables] = useState<any[]>([])
  const [tableGroups, setTableGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('ALL')

  // Modals state
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false)
  const [selectedTableForQr, setSelectedTableForQr] = useState<any | null>(null)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [tablesRes, groupsRes] = await Promise.all([
        fetch('/api/staff/tables'),
        fetch('/api/staff/table-groups'),
      ])

      const tablesData = await tablesRes.json()
      const groupsData = await groupsRes.json()

      if (tablesData.success) setTables(tablesData.tables || [])
      if (groupsData.success) setTableGroups(groupsData.tableGroups || [])
    } catch (err: any) {
      setError('Failed to fetch floor operations data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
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

  return (
    <AppShell
      title="Staff Floor Operations"
      subtitle="Live table map, table grouping, order management & bill settlement"
      role="STAFF"
      userName="Floor Operator"
    >
      <div className="space-y-8 max-w-7xl mx-auto">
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
            title="Bill Requests"
            value="2 Pending"
            subtitle="Cash settlement requested"
            icon={Clock}
            badgeText="Attention"
            badgeVariant="warning"
          />
        </div>

        {/* Active Table Groups Bar (If any exist) */}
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
                      {/* Top Badges */}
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

                      {/* Capacity & Group Info */}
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

                      {/* Action Bar */}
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
    </AppShell>
  )
}
