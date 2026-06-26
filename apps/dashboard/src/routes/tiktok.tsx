import React, { Suspense, useState } from 'react'
import { createFileRoute, defer, Await, useRouter } from '@tanstack/react-router'
import { fetchTikTokData } from '#/lib/api'
import type { TikTokAlert, TikTokData, AlertSeverity, AlertType } from '#/lib/types'
import { cn } from '#/lib/utils'
import {
  Zap,
  AlertTriangle,
  Info,
  Bell,
  BellOff,
  Search,
  Filter,
  RefreshCw,
  CheckCheck,
  Clock,
  ChevronRight,
  TrendingUp,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Route — TikTok data is deferred (may take up to 5 s or fail)
// ---------------------------------------------------------------------------

export const Route = createFileRoute('/tiktok')({
  loader: async () => {
    const tiktokPromise = fetchTikTokData()
    return { tiktok: defer(tiktokPromise) }
  },
  component: TikTokShopPage,
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const severityConfig: Record<
  AlertSeverity,
  {
    icon: React.ComponentType<{ className?: string }>
    iconColor: string
    iconBg: string
    border: string
    rowBg: string
    badge: string
    label: string
    pulse: boolean
  }
> = {
  critical: {
    icon: Zap,
    iconColor: 'text-red-500',
    iconBg: 'bg-red-50',
    border: 'border-red-200',
    rowBg: 'bg-red-50/40',
    badge: 'bg-red-50 text-red-600 border-red-200',
    label: 'Critical',
    pulse: true,
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
    iconBg: 'bg-amber-50',
    border: 'border-amber-200',
    rowBg: 'bg-amber-50/30',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    label: 'Warning',
    pulse: false,
  },
  info: {
    icon: Info,
    iconColor: 'text-[#5b9bd5]',
    iconBg: 'bg-[#5b9bd5]/10',
    border: 'border-[#5b9bd5]/20',
    rowBg: '',
    badge: 'bg-[#5b9bd5]/10 text-[#3a7abf] border-[#5b9bd5]/30',
    label: 'Info',
    pulse: false,
  },
}

const typeLabels: Record<AlertType, string> = {
  inventory_sync: 'Inventory Sync',
  price_mismatch: 'Price Mismatch',
  low_stock: 'Low Stock',
  fulfillment_delay: 'Fulfillment Delay',
}

const typeBadgeColors: Record<AlertType, string> = {
  inventory_sync: 'bg-purple-50 text-purple-600 border-purple-200',
  price_mismatch: 'bg-orange-50 text-orange-600 border-orange-200',
  low_stock: 'bg-amber-50 text-amber-700 border-amber-200',
  fulfillment_delay: 'bg-blue-50 text-blue-600 border-blue-200',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

// ---------------------------------------------------------------------------
// Stat card
// ---------------------------------------------------------------------------

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
  pulse,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  sub?: string
  color: string
  pulse?: boolean
}) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm flex items-center gap-4">
      <div className={cn('relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', color)}>
        {icon}
        {pulse && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-60" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="mt-0.5 text-2xl font-bold text-gray-900 tabular-nums">{value}</p>
        {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Alert card
// ---------------------------------------------------------------------------

function AlertCard({ alert }: { alert: TikTokAlert }) {
  const config = severityConfig[alert.severity]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'rounded-2xl border p-5 transition-all duration-200 hover:shadow-md',
        config.border,
        config.rowBg,
        alert.acknowledged && 'opacity-60',
      )}
    >
      <div className="flex items-start gap-4">
        {/* Severity icon */}
        <div className={cn('relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', config.iconBg)}>
          <Icon className={cn('h-4.5 w-4.5', config.iconColor)} />
          {config.pulse && !alert.acknowledged && (
            <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                config.badge,
              )}
            >
              {config.label}
            </span>
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                typeBadgeColors[alert.type],
              )}
            >
              {typeLabels[alert.type]}
            </span>
            {alert.acknowledged && (
              <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-gray-400">
                <CheckCheck className="h-3 w-3" />
                Acknowledged
              </span>
            )}
            <span className="ml-auto flex items-center gap-1 text-xs text-gray-400">
              <Clock className="h-3 w-3" />
              {timeAgo(alert.createdAt)}
            </span>
          </div>

          {/* Message */}
          <p className="text-sm font-medium text-gray-800 leading-snug">{alert.message}</p>

          {/* Product + suggested action */}
          <div className="mt-2.5 flex flex-wrap items-start gap-x-4 gap-y-1">
            <span className="text-xs text-gray-500">
              <span className="font-medium text-gray-600">Product:</span>{' '}
              {alert.productName}
            </span>
          </div>
          <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-gray-100 bg-white/60 px-3 py-2">
            <ChevronRight className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#8bc34a]" />
            <p className="text-xs text-gray-600">
              <span className="font-semibold text-gray-700">Suggested Action: </span>
              {alert.suggestedAction}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function TikTokSkeleton() {
  return (
    <div className="space-y-5 max-w-[1200px]">
      {/* Header skeleton */}
      <div className="h-14 rounded-2xl bg-gray-100 animate-pulse" />
      {/* Stat cards skeleton */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />
        ))}
      </div>
      {/* Alert cards skeleton */}
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-gray-100 animate-pulse"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Error panel (TikTok-specific inline)
// ---------------------------------------------------------------------------

function TikTokErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-200 bg-white">
        <Bell className="h-6 w-6 text-red-400" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-red-700">TikTok data unavailable</h3>
      <p className="mt-2 text-sm text-red-500">{message}</p>
      <button
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
      >
        <RefreshCw className="h-4 w-4" />
        Retry
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Error boundary for deferred TikTok
// ---------------------------------------------------------------------------

interface EBState { hasError: boolean; error: Error | null }
interface EBProps { children: React.ReactNode; onRetry: () => void; retryKey: number }

class TikTokErrorBoundary extends React.Component<EBProps, EBState> {
  constructor(props: EBProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  static getDerivedStateFromError(error: Error): EBState {
    return { hasError: true, error }
  }
  componentDidUpdate(prevProps: EBProps) {
    if (prevProps.retryKey !== this.props.retryKey) {
      this.setState({ hasError: false, error: null })
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <TikTokErrorPanel
          message={this.state.error?.message ?? 'TikTok API is temporarily unavailable.'}
          onRetry={this.props.onRetry}
        />
      )
    }
    return this.props.children
  }
}

// ---------------------------------------------------------------------------
// Inner page — receives resolved TikTok data
// ---------------------------------------------------------------------------

type FilterSeverity = 'all' | AlertSeverity | 'unacknowledged'

function TikTokShopContent({ data }: { data: TikTokData }) {
  const { stats, alerts } = data

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterSeverity>('all')

  // Sort: critical first, then unacknowledged, then by time
  const severityOrder: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 }
  const sorted = [...alerts].sort((a, b) => {
    if (a.acknowledged !== b.acknowledged) return a.acknowledged ? 1 : -1
    return severityOrder[a.severity] - severityOrder[b.severity]
  })

  // Filter
  const filtered = sorted.filter((a) => {
    const matchSearch =
      a.message.toLowerCase().includes(search.toLowerCase()) ||
      a.productName.toLowerCase().includes(search.toLowerCase()) ||
      typeLabels[a.type].toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      filter === 'all' ||
      (filter === 'unacknowledged' ? !a.acknowledged : a.severity === filter)
    return matchSearch && matchFilter
  })

  const filterOptions: { key: FilterSeverity; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: alerts.length },
    { key: 'critical', label: 'Critical', count: stats.critical },
    { key: 'warning', label: 'Warning', count: stats.warning },
    { key: 'info', label: 'Info', count: stats.info },
    { key: 'unacknowledged', label: 'Unread', count: stats.unacknowledged },
  ]

  return (
    <div className="space-y-5 max-w-[1200px]">
      {/* ---- Page header ---- */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">TikTok Shop</h1>
          <p className="mt-1 text-sm text-gray-500">
            Live alert feed · {alerts.length} total alerts · {stats.unacknowledged} unread
          </p>
        </div>
        <div className="flex items-center gap-2">
          {stats.critical > 0 && (
            <span className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
              </span>
              {stats.critical} Critical
            </span>
          )}
          <span className="flex items-center gap-1.5 rounded-full border border-[#8bc34a]/30 bg-[#8bc34a]/10 px-3 py-1.5 text-xs font-medium text-[#5a9e1a]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8bc34a] animate-pulse" />
            Live
          </span>
        </div>
      </div>

      {/* ---- Stat cards ---- */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard
          icon={<Bell className="h-5 w-5 text-gray-500" />}
          label="Total Alerts"
          value={stats.totalAlerts}
          color="bg-gray-100"
        />
        <StatCard
          icon={<Zap className="h-5 w-5 text-red-500" />}
          label="Critical"
          value={stats.critical}
          sub="Immediate action"
          color="bg-red-50"
          pulse={stats.critical > 0}
        />
        <StatCard
          icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
          label="Warnings"
          value={stats.warning}
          sub="Review needed"
          color="bg-amber-50"
        />
        <StatCard
          icon={<Info className="h-5 w-5 text-[#5b9bd5]" />}
          label="Info"
          value={stats.info}
          sub="For awareness"
          color="bg-[#5b9bd5]/12"
        />
        <StatCard
          icon={<BellOff className="h-5 w-5 text-purple-500" />}
          label="Unacknowledged"
          value={stats.unacknowledged}
          sub={`of ${stats.totalAlerts} total`}
          color="bg-purple-50"
        />
      </div>

      {/* ---- Alert severity distribution bar ---- */}
      <div className="rounded-2xl border border-black/5 bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-700">Alert Severity Distribution</h2>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-red-400" />Critical</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-amber-400" />Warning</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-[#5b9bd5]" />Info</span>
          </div>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
          {stats.totalAlerts > 0 && (
            <>
              <div
                className="h-full bg-red-400 transition-all duration-700"
                style={{ width: `${(stats.critical / stats.totalAlerts) * 100}%` }}
              />
              <div
                className="h-full bg-amber-400 transition-all duration-700"
                style={{ width: `${(stats.warning / stats.totalAlerts) * 100}%` }}
              />
              <div
                className="h-full bg-[#5b9bd5] transition-all duration-700"
                style={{ width: `${(stats.info / stats.totalAlerts) * 100}%` }}
              />
            </>
          )}
        </div>
        <div className="mt-2 flex gap-4 text-xs text-gray-400">
          <span>{stats.critical} critical ({Math.round((stats.critical / stats.totalAlerts) * 100)}%)</span>
          <span>{stats.warning} warning ({Math.round((stats.warning / stats.totalAlerts) * 100)}%)</span>
          <span>{stats.info} info ({Math.round((stats.info / stats.totalAlerts) * 100)}%)</span>
        </div>
      </div>

      {/* ---- Alert feed ---- */}
      <div className="space-y-3">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-black/5 bg-white px-5 py-3.5 shadow-sm">
          {/* Search */}
          <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-gray-400" />
            <input
              type="text"
              placeholder="Search alerts, products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none"
            />
          </div>

          {/* Filter chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Filter className="h-3.5 w-3.5 text-gray-400 shrink-0" />
            {filterOptions.map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium transition-all flex items-center gap-1',
                  filter === key
                    ? key === 'critical'
                      ? 'bg-red-500 text-white shadow-sm'
                      : key === 'warning'
                        ? 'bg-amber-400 text-white shadow-sm'
                        : key === 'info'
                          ? 'bg-[#5b9bd5] text-white shadow-sm'
                          : key === 'unacknowledged'
                            ? 'bg-purple-500 text-white shadow-sm'
                            : 'bg-[#8bc34a] text-white shadow-sm'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
                )}
              >
                {label}
                <span
                  className={cn(
                    'inline-flex items-center justify-center rounded-full text-[9px] font-bold min-w-[14px] h-3.5 px-1',
                    filter === key ? 'bg-white/25 text-white' : 'bg-gray-200 text-gray-500',
                  )}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>

          {/* Result count */}
          <span className="ml-auto text-xs text-gray-400">
            {filtered.length} of {alerts.length} alerts
          </span>
        </div>

        {/* Alert cards */}
        {filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-black/5 bg-white py-16 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100">
              <BellOff className="h-5 w-5 text-gray-300" />
            </div>
            <p className="mt-3 text-sm font-medium text-gray-400">No alerts found</p>
            <p className="text-xs text-gray-300 mt-1">Try adjusting your search or filter</p>
          </div>
        )}

        {/* Footer summary */}
        {filtered.length > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-black/5 bg-white/60 px-5 py-3 text-xs text-gray-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-[#8bc34a]" />
                {alerts.filter((a) => !a.acknowledged).length} unacknowledged
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCheck className="h-3.5 w-3.5 text-gray-300" />
                {alerts.filter((a) => a.acknowledged).length} acknowledged
              </span>
            </div>
            <span>Showing {filtered.length} alerts</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page wrapper — handles deferred loading
// ---------------------------------------------------------------------------

function TikTokShopPage() {
  const { tiktok } = Route.useLoaderData()
  const router = useRouter()
  const [retryKey, setRetryKey] = useState(0)

  const handleRetry = () => {
    setRetryKey((k) => k + 1)
    router.invalidate()
  }

  return (
    <TikTokErrorBoundary onRetry={handleRetry} retryKey={retryKey}>
      <Suspense fallback={<TikTokSkeleton />}>
        <Await promise={tiktok} fallback={<TikTokSkeleton />}>
          {(data: TikTokData) => <TikTokShopContent data={data} />}
        </Await>
      </Suspense>
    </TikTokErrorBoundary>
  )
}
