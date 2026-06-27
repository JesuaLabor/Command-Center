import React, { Suspense, useState } from 'react'
import { createFileRoute, defer, Await, useRouter } from '@tanstack/react-router'
import { fetchTikTokData, fetchShopifyData } from '#/lib/api'
import type { TikTokAlert, TikTokData, AlertSeverity, AlertType, ShopifyData, ShopifyProduct, ProductStatus } from '#/lib/types'
import { useNotifications } from '#/context/NotificationContext'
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
  Package,
  TrendingDown,
  ArrowUpDown,
  Eye,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Route — TikTok data is deferred (may take up to 5 s or fail)
// ---------------------------------------------------------------------------

export const Route = createFileRoute('/tiktok')({
  loader: async () => {
    const shopifyPromise = fetchShopifyData()
    const tiktokPromise = fetchTikTokData()
    return {
      shopify: defer(shopifyPromise),
      tiktok: defer(tiktokPromise),
    }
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
  const { acknowledgeAlert } = useNotifications()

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
            {alert.acknowledged ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-gray-400">
                <CheckCheck className="h-3 w-3" />
                Acknowledged
              </span>
            ) : (
              <button
                onClick={() => acknowledgeAlert(alert.id)}
                className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 hover:bg-green-100 transition-colors px-2.5 py-0.5 text-xs font-semibold text-green-700 cursor-pointer"
              >
                <CheckCheck className="h-3 w-3" />
                Acknowledge
              </button>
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
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-44 bg-gray-200/60 rounded-xl animate-pulse" />
          <div className="h-4 w-64 bg-gray-200/40 rounded-lg animate-pulse" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 bg-gray-200/50 rounded-full animate-pulse" />
          <div className="h-8 w-16 bg-gray-200/50 rounded-full animate-pulse" />
          <div className="h-8 w-24 bg-gray-200/50 rounded-xl animate-pulse" />
        </div>
      </div>

      {/* Stat cards skeleton */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm flex items-center gap-4 animate-pulse"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="h-12 w-12 shrink-0 rounded-xl bg-gray-200/50" />
            <div className="flex-1 space-y-2 min-w-0">
              <div className="h-3 w-16 bg-gray-200/60 rounded" />
              <div className="h-6 w-12 bg-gray-200/80 rounded" />
              <div className="h-2.5 w-20 bg-gray-200/40 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Alert severity distribution bar skeleton */}
      <div className="rounded-2xl border border-black/5 bg-white px-6 py-4 shadow-sm space-y-3 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-4 w-44 bg-gray-200/60 rounded" />
          <div className="flex gap-4">
            <div className="h-3.5 w-16 bg-gray-200/40 rounded" />
            <div className="h-3.5 w-16 bg-gray-200/40 rounded" />
            <div className="h-3.5 w-16 bg-gray-200/40 rounded" />
          </div>
        </div>
        <div className="h-3 w-full rounded-full bg-gray-100" />
        <div className="flex gap-4">
          <div className="h-3 w-28 bg-gray-200/40 rounded" />
          <div className="h-3 w-28 bg-gray-200/40 rounded" />
          <div className="h-3 w-28 bg-gray-200/40 rounded" />
        </div>
      </div>

      {/* Toolbar skeleton */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-black/5 bg-white px-5 py-3.5 shadow-sm animate-pulse">
        <div className="h-9 w-64 bg-gray-200/50 rounded-xl" />
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-7 w-16 bg-gray-200/40 rounded-full" />
          ))}
        </div>
      </div>

      {/* Alert cards skeleton */}
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm animate-pulse"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-start gap-4">
              {/* Severity icon placeholder */}
              <div className="h-9 w-9 shrink-0 rounded-xl bg-gray-200/50" />
              {/* Content placeholder */}
              <div className="flex-1 min-w-0 space-y-3">
                {/* Header row placeholders */}
                <div className="flex items-center gap-2">
                  <div className="h-5 w-16 bg-gray-200/60 rounded-full" />
                  <div className="h-5 w-24 bg-gray-200/60 rounded-full" />
                  <div className="ml-auto h-3 w-16 bg-gray-200/40 rounded" />
                </div>
                {/* Message line placeholders */}
                <div className="space-y-2">
                  <div className="h-4 w-3/4 bg-gray-200/70 rounded" />
                  <div className="h-3 w-1/2 bg-gray-200/40 rounded" />
                </div>
                {/* Suggested Action block placeholder */}
                <div className="h-9 w-full bg-gray-100/80 rounded-lg" />
              </div>
            </div>
          </div>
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
// -------------------------------------------------------------------------// ---------------------------------------------------------------------------
// Inventory Tab Components & Helpers
// ---------------------------------------------------------------------------

const categoryEmoji: Record<string, string> = {
  Electronics: '💻',
  Apparel: '👕',
  Kitchen: '🍳',
  Fitness: '🏋️',
  Lifestyle: '✨',
}

function StockBar({
  stock,
  threshold,
  status,
}: {
  stock: number
  threshold: number
  status: ProductStatus
}) {
  const max = Math.max(stock, threshold * 3, 50)
  const pct = Math.min((stock / max) * 100, 100)
  const barColor =
    status === 'out_of_stock'
      ? 'bg-red-400'
      : status === 'low_stock'
        ? 'bg-amber-400'
        : 'bg-[#8bc34a]'

  return (
    <div className="flex items-center gap-2 w-28">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
        <div
          className={cn('h-full rounded-full transition-all duration-500', barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-gray-400 w-10 text-right shrink-0">
        {stock.toLocaleString()}
      </span>
    </div>
  )
}

function ProductRow({
  product,
  alerts,
}: {
  product: ShopifyProduct
  alerts: TikTokAlert[]
}) {
  const productAlerts = alerts.filter((a) => a.productId === product.id && !a.acknowledged)
  const priceMismatchAlert = productAlerts.find((a) => a.type === 'price_mismatch')
  const syncAlert = productAlerts.find((a) => a.type === 'inventory_sync')

  let displayPrice = product.price
  if (priceMismatchAlert) {
    const match = priceMismatchAlert.message.match(/TikTok Shop price \(\$(\d+\.?\d*)\)/)
    if (match) {
      displayPrice = parseFloat(match[1])
    } else {
      displayPrice = product.price - 10
    }
  }

  // Stock and status
  let displayStatus: ProductStatus | 'out_of_sync' = product.status
  if (syncAlert) {
    displayStatus = 'out_of_sync'
  }

  const statusConfigTikTok: Record<
    ProductStatus | 'out_of_sync',
    { label: string; dot: string; badge: string; row: string }
  > = {
    in_stock: {
      label: 'In Stock',
      dot: 'bg-[#8bc34a]',
      badge: 'bg-[#8bc34a]/15 text-[#5a9e1a] border-[#8bc34a]/30',
      row: '',
    },
    low_stock: {
      label: 'Low Stock',
      dot: 'bg-amber-400 animate-pulse',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      row: 'bg-amber-50/40',
    },
    out_of_stock: {
      label: 'Out of Stock',
      dot: 'bg-red-400',
      badge: 'bg-red-50 text-red-600 border-red-200',
      row: 'bg-red-50/30',
    },
    out_of_sync: {
      label: 'Out of Sync',
      dot: 'bg-red-500 animate-ping',
      badge: 'bg-red-100 text-red-700 border-red-300 animate-pulse',
      row: 'bg-red-50/50 border-l-2 border-l-red-500',
    },
  }

  const config = statusConfigTikTok[displayStatus]

  return (
    <tr className={cn('group border-b border-gray-50 hover:bg-gray-50/60 transition-colors', config.row)}>
      {/* Product */}
      <td className="px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-base">
            {categoryEmoji[product.category] ?? '📦'}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold text-gray-800 truncate max-w-[180px]">{product.name}</p>
              {productAlerts.length > 0 && (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                </span>
              )}
            </div>
            <p className="text-[11px] text-gray-400">{product.category}</p>
          </div>
        </div>
      </td>

      {/* SKU */}
      <td className="px-6 py-3.5">
        <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
          {product.sku}
        </span>
      </td>

      {/* Price */}
      <td className="px-6 py-3.5 text-sm font-semibold text-gray-800 tabular-nums">
        <div className="flex flex-col">
          <span className={cn(priceMismatchAlert && 'text-red-600 font-bold')}>
            ${displayPrice.toFixed(2)}
          </span>
          {priceMismatchAlert && (
            <span className="text-[10px] text-gray-400 line-through font-normal">
              ${product.price.toFixed(2)}
            </span>
          )}
        </div>
      </td>

      {/* Stock */}
      <td className="px-6 py-3.5">
        <StockBar stock={product.stock} threshold={product.threshold} status={product.status} />
      </td>

      {/* Status */}
      <td className="px-6 py-3.5">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
            config.badge,
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
          {config.label}
        </span>
      </td>

      {/* Threshold */}
      <td className="px-6 py-3.5 text-xs text-gray-400 tabular-nums">
        {product.threshold} units
      </td>

      {/* Last Updated */}
      <td className="px-6 py-3.5 text-xs text-gray-400">
        {timeAgo(product.lastUpdated)}
      </td>

      {/* Actions / Alert hover */}
      <td className="px-6 py-3.5">
        {productAlerts.length > 0 ? (
          <div className="relative group/tooltip flex items-center justify-center h-7 w-7 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors cursor-pointer">
            <Zap className="h-4 w-4" />
            <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 hidden group-hover/tooltip:block bg-gray-900 text-white text-[11px] rounded-lg p-2.5 shadow-xl w-64 z-50">
              <div className="font-semibold text-red-400 mb-0.5 flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                Active Alerts ({productAlerts.length})
              </div>
              <ul className="space-y-1 list-disc pl-3">
                {productAlerts.map((a) => (
                  <li key={a.id}>
                    <span className="font-medium">{typeLabels[a.type]}:</span> {a.message}
                  </li>
                ))}
              </ul>
              <div className="mt-1.5 pt-1.5 border-t border-white/10 text-gray-300 text-[10px]">
                <span className="font-semibold text-white">Suggested: </span>
                {productAlerts[0].suggestedAction}
              </div>
            </div>
          </div>
        ) : (
          <button className="flex h-7 w-7 items-center justify-center rounded-lg text-[#5b9bd5] hover:bg-[#5b9bd5]/10 transition-colors opacity-0 group-hover:opacity-100">
            <Eye className="h-4 w-4" />
          </button>
        )}
      </td>
    </tr>
  )
}

// ---------------------------------------------------------------------------
// Inner page — receives resolved TikTok and Shopify data
// ---------------------------------------------------------------------------

type FilterSeverity = 'all' | AlertSeverity | 'unacknowledged'
type FilterStatus = 'all' | ProductStatus | 'out_of_sync'
type SortKey = 'name' | 'price' | 'stock' | 'status'

function TikTokShopContent({
  shopifyData,
  onRefresh,
}: {
  shopifyData: ShopifyData
  onRefresh: () => void
}) {
  const { alerts, acknowledgeAll } = useNotifications()
  const { stats: shopifyStats, products } = shopifyData

  const alertsStats = {
    totalAlerts: alerts.length,
    critical: alerts.filter((a) => a.severity === 'critical').length,
    warning: alerts.filter((a) => a.severity === 'warning').length,
    info: alerts.filter((a) => a.severity === 'info').length,
    unacknowledged: alerts.filter((a) => !a.acknowledged).length,
  }

  const [activeTab, setActiveTab] = useState<'inventory' | 'alerts'>('inventory')

  // --- Alerts tab state ---
  const [searchAlert, setSearchAlert] = useState('')
  const [filterAlert, setFilterAlert] = useState<FilterSeverity>('all')

  // --- Inventory tab state ---
  const [searchProd, setSearchProd] = useState('')
  const [filterStatusProd, setFilterStatusProd] = useState<FilterStatus>('all')
  const [sortKeyProd, setSortKeyProd] = useState<SortKey>('name')
  const [sortAscProd, setSortAscProd] = useState(true)

  // Sort alerts: critical first, then unacknowledged, then by time
  const severityOrder: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 }
  const sortedAlerts = [...alerts].sort((a, b) => {
    if (a.acknowledged !== b.acknowledged) return a.acknowledged ? 1 : -1
    return severityOrder[a.severity] - severityOrder[b.severity]
  })

  // Filter alerts
  const filteredAlerts = sortedAlerts.filter((a) => {
    const matchSearch =
      a.message.toLowerCase().includes(searchAlert.toLowerCase()) ||
      a.productName.toLowerCase().includes(searchAlert.toLowerCase()) ||
      typeLabels[a.type].toLowerCase().includes(searchAlert.toLowerCase())
    const matchFilter =
      filterAlert === 'all' ||
      (filterAlert === 'unacknowledged' ? !a.acknowledged : a.severity === filterAlert)
    return matchSearch && matchFilter
  })

  const alertFilterOptions: { key: FilterSeverity; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: alerts.length },
    { key: 'critical', label: 'Critical', count: alertsStats.critical },
    { key: 'warning', label: 'Warning', count: alertsStats.warning },
    { key: 'info', label: 'Info', count: alertsStats.info },
    { key: 'unacknowledged', label: 'Unread', count: alertsStats.unacknowledged },
  ]

  // Filter products for Inventory Tab
  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchProd.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchProd.toLowerCase()) ||
      p.category.toLowerCase().includes(searchProd.toLowerCase())

    const hasSyncAlert = alerts.some((a) => a.productId === p.id && a.type === 'inventory_sync' && !a.acknowledged)
    const matchStatus =
      filterStatusProd === 'all' ||
      (filterStatusProd === 'out_of_sync' ? hasSyncAlert : p.status === filterStatusProd && !hasSyncAlert)

    return matchSearch && matchStatus
  })

  // Sort products for Inventory Tab
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let cmp = 0
    if (sortKeyProd === 'name') {
      cmp = a.name.localeCompare(b.name)
    } else if (sortKeyProd === 'price') {
      const aPrice = alerts.some((al) => al.productId === a.id && al.type === 'price_mismatch' && !al.acknowledged)
        ? a.price - 10
        : a.price
      const bPrice = alerts.some((al) => al.productId === b.id && al.type === 'price_mismatch' && !al.acknowledged)
        ? b.price - 10
        : b.price
      cmp = aPrice - bPrice
    } else if (sortKeyProd === 'stock') {
      cmp = a.stock - b.stock
    } else if (sortKeyProd === 'status') {
      cmp = a.status.localeCompare(b.status)
    }
    return sortAscProd ? cmp : -cmp
  })

  function toggleSortProd(key: SortKey) {
    if (sortKeyProd === key) {
      setSortAscProd((v) => !v)
    } else {
      setSortKeyProd(key)
      setSortAscProd(true)
    }
  }

  const SortThProd = ({
    label,
    col,
    className,
  }: {
    label: string
    col: SortKey
    className?: string
  }) => (
    <th
      className={cn(
        'px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 cursor-pointer select-none hover:text-gray-600 transition-colors',
        className,
      )}
      onClick={() => toggleSortProd(col)}
    >
      <span className="flex items-center gap-1">
        {label}
        <ArrowUpDown className={cn('h-3 w-3', sortKeyProd === col ? 'text-[#8bc34a]' : 'text-gray-300')} />
      </span>
    </th>
  )

  return (
    <div className="space-y-5 max-w-[1200px]">
      {/* ---- Page header ---- */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">TikTok Shop</h1>
          <p className="mt-1 text-sm text-gray-500">
            {activeTab === 'inventory'
              ? `Live inventory status · ${products.length} products synced`
              : `Live alert feed · ${alerts.length} total alerts · ${alertsStats.unacknowledged} unread`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {alertsStats.critical > 0 && (
            <span className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
              </span>
              {alertsStats.critical} Critical
            </span>
          )}
          <span className="flex items-center gap-1.5 rounded-full border border-[#8bc34a]/30 bg-[#8bc34a]/10 px-3 py-1.5 text-xs font-medium text-[#5a9e1a]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8bc34a] animate-pulse" />
            Live
          </span>
          <button
            onClick={onRefresh}
            className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* ---- Tab Selector ---- */}
      <div className="flex border-b border-gray-200 gap-6">
        <button
          onClick={() => setActiveTab('inventory')}
          className={cn(
            'pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2',
            activeTab === 'inventory'
              ? 'border-[#8bc34a] text-gray-900'
              : 'border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-300',
          )}
        >
          <Package className="h-4 w-4" />
          TikTok Inventory
        </button>
        <button
          onClick={() => setActiveTab('alerts')}
          className={cn(
            'pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 relative',
            activeTab === 'alerts'
              ? 'border-[#8bc34a] text-gray-900'
              : 'border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-300',
          )}
        >
          <Bell className="h-4 w-4" />
          Alerts Feed
          {alertsStats.unacknowledged > 0 && (
            <span className="inline-flex items-center justify-center bg-red-500 text-white rounded-full text-[9px] font-bold h-4 w-4 animate-pulse">
              {alertsStats.unacknowledged}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'inventory' ? (
        /* ================= INVENTORY TAB ================= */
        <>
          {/* ---- Stat cards ---- */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard
              icon={<Package className="h-5 w-5 text-gray-500" />}
              label="Total Products"
              value={shopifyStats.totalProducts}
              color="bg-gray-100"
            />
            <StatCard
              icon={<CheckCircle2 className="h-5 w-5 text-[#5a9e1a]" />}
              label="In Stock"
              value={shopifyStats.inStock}
              sub={`${Math.round((shopifyStats.inStock / shopifyStats.totalProducts) * 100)}% of total`}
              color="bg-[#8bc34a]/15"
            />
            <StatCard
              icon={<AlertTriangle className="h-5 w-5 text-amber-600" />}
              label="Low Stock"
              value={shopifyStats.lowStock}
              sub="Needs attention"
              color="bg-amber-50"
            />
            <StatCard
              icon={<XCircle className="h-5 w-5 text-red-500" />}
              label="Out of Stock"
              value={shopifyStats.outOfStock}
              sub="Action required"
              color="bg-red-50"
            />
            <StatCard
              icon={<Zap className="h-5 w-5 text-red-500" />}
              label="Active Alerts"
              value={alertsStats.unacknowledged}
              sub="Require review"
              color="bg-red-50"
              pulse={alertsStats.unacknowledged > 0}
            />
          </div>

          {/* ---- Stock health bar ---- */}
          <div className="rounded-2xl border border-black/5 bg-white px-6 py-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-700">Stock Health</h2>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-3 rounded-sm bg-[#8bc34a]" />
                  In Stock
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-3 rounded-sm bg-amber-400" />
                  Low Stock
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-3 rounded-sm bg-red-400" />
                  Out of Stock
                </span>
              </div>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full bg-[#8bc34a] transition-all duration-700"
                style={{ width: `${(shopifyStats.inStock / shopifyStats.totalProducts) * 100}%` }}
              />
              <div
                className="h-full bg-amber-400 transition-all duration-700"
                style={{ width: `${(shopifyStats.lowStock / shopifyStats.totalProducts) * 100}%` }}
              />
              <div
                className="h-full bg-red-400 transition-all duration-700"
                style={{ width: `${(shopifyStats.outOfStock / shopifyStats.totalProducts) * 100}%` }}
              />
            </div>
            <div className="mt-2 flex gap-4 text-xs text-gray-400">
              <span>
                {shopifyStats.inStock} in stock ({Math.round((shopifyStats.inStock / shopifyStats.totalProducts) * 100)}%)
              </span>
              <span>
                {shopifyStats.lowStock} low ({Math.round((shopifyStats.lowStock / shopifyStats.totalProducts) * 100)}%)
              </span>
              <span>
                {shopifyStats.outOfStock} out ({Math.round((shopifyStats.outOfStock / shopifyStats.totalProducts) * 100)}
                %)
              </span>
            </div>
          </div>

          {/* ---- Product table ---- */}
          <div className="rounded-2xl border border-black/5 bg-white shadow-sm overflow-hidden">
            {/* Table toolbar */}
            <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-6 py-4">
              {/* Search */}
              <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
                <Search className="h-4 w-4 shrink-0 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products, SKUs, categories..."
                  value={searchProd}
                  onChange={(e) => setSearchProd(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none"
                />
              </div>

              {/* Status filter chips */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <Filter className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                {([
                  { key: 'all', label: 'All' },
                  { key: 'in_stock', label: 'In Stock' },
                  { key: 'low_stock', label: 'Low Stock' },
                  { key: 'out_of_stock', label: 'Out of Stock' },
                  { key: 'out_of_sync', label: 'Sync Issues' },
                ] as { key: FilterStatus; label: string }[]).map(({ key, label }) => {
                  return (
                    <button
                      key={key}
                      onClick={() => setFilterStatusProd(key)}
                      className={cn(
                        'rounded-full px-3 py-1 text-xs font-medium transition-all',
                        filterStatusProd === key
                          ? key === 'out_of_sync'
                            ? 'bg-red-500 text-white shadow-sm'
                            : 'bg-[#8bc34a] text-white shadow-sm'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
                      )}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>

              {/* Result count */}
              <span className="ml-auto text-xs text-gray-400">
                {sortedProducts.length} of {products.length} products
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-100 bg-gray-50/50">
                  <tr>
                    <SortThProd label="Product" col="name" />
                    <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      SKU
                    </th>
                    <SortThProd label="Price" col="price" />
                    <SortThProd label="Stock" col="stock" />
                    <SortThProd label="Status" col="status" />
                    <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      Threshold
                    </th>
                    <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      Last Updated
                    </th>
                    <th className="px-6 py-3 w-12 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      Alerts
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProducts.length > 0 ? (
                    sortedProducts.map((product) => (
                      <ProductRow key={product.id} product={product} alerts={alerts} />
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <Package className="h-8 w-8 text-gray-200" />
                          <p className="text-sm font-medium text-gray-400">No products found</p>
                          <p className="text-xs text-gray-300">Try adjusting your search or filter</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Table footer */}
            {sortedProducts.length > 0 && (
              <div className="flex items-center justify-between border-t border-gray-100 px-6 py-3">
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-[#8bc34a]" />
                    {shopifyStats.inStock} in stock
                  </span>
                  <span className="flex items-center gap-1.5">
                    <TrendingDown className="h-3.5 w-3.5 text-amber-400" />
                    {shopifyStats.lowStock + shopifyStats.outOfStock} need attention
                  </span>
                </div>
                <span className="text-xs text-gray-400">Showing {sortedProducts.length} products</span>
              </div>
            )}
          </div>
        </>
      ) : (
        /* ================= ALERTS FEED TAB ================= */
        <>
          {/* ---- Stat cards ---- */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard
              icon={<Bell className="h-5 w-5 text-gray-500" />}
              label="Total Alerts"
              value={alertsStats.totalAlerts}
              color="bg-gray-100"
            />
            <StatCard
              icon={<Zap className="h-5 w-5 text-red-500" />}
              label="Critical"
              value={alertsStats.critical}
              sub="Immediate action"
              color="bg-red-50"
              pulse={alertsStats.critical > 0}
            />
            <StatCard
              icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
              label="Warnings"
              value={alertsStats.warning}
              sub="Review needed"
              color="bg-amber-50"
            />
            <StatCard
              icon={<Info className="h-5 w-5 text-[#5b9bd5]" />}
              label="Info"
              value={alertsStats.info}
              sub="For awareness"
              color="bg-[#5b9bd5]/12"
            />
            <StatCard
              icon={<BellOff className="h-5 w-5 text-purple-500" />}
              label="Unacknowledged"
              value={alertsStats.unacknowledged}
              sub={`of ${alertsStats.totalAlerts} total`}
              color="bg-purple-50"
            />
          </div>

          {/* ---- Alert severity distribution bar ---- */}
          <div className="rounded-2xl border border-black/5 bg-white px-6 py-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-700">Alert Severity Distribution</h2>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-3 rounded-sm bg-red-400" />
                  Critical
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-3 rounded-sm bg-amber-400" />
                  Warning
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-3 rounded-sm bg-[#5b9bd5]" />
                  Info
                </span>
              </div>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
              {alertsStats.totalAlerts > 0 && (
                <>
                  <div
                    className="h-full bg-red-400 transition-all duration-700"
                    style={{ width: `${(alertsStats.critical / alertsStats.totalAlerts) * 100}%` }}
                  />
                  <div
                    className="h-full bg-amber-400 transition-all duration-700"
                    style={{ width: `${(alertsStats.warning / alertsStats.totalAlerts) * 100}%` }}
                  />
                  <div
                    className="h-full bg-[#5b9bd5] transition-all duration-700"
                    style={{ width: `${(alertsStats.info / alertsStats.totalAlerts) * 100}%` }}
                  />
                </>
              )}
            </div>
            <div className="mt-2 flex gap-4 text-xs text-gray-400">
              <span>
                {alertsStats.critical} critical ({Math.round((alertsStats.critical / alertsStats.totalAlerts) * 100)}%)
              </span>
              <span>
                {alertsStats.warning} warning ({Math.round((alertsStats.warning / alertsStats.totalAlerts) * 100)}%)
              </span>
              <span>
                {alertsStats.info} info ({Math.round((alertsStats.info / alertsStats.totalAlerts) * 100)}%)
              </span>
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
                  value={searchAlert}
                  onChange={(e) => setSearchAlert(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none"
                />
              </div>

              {/* Filter chips */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <Filter className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                {alertFilterOptions.map(({ key, label, count }) => (
                  <button
                    key={key}
                    onClick={() => setFilterAlert(key)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-medium transition-all flex items-center gap-1',
                      filterAlert === key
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
                        filterAlert === key ? 'bg-white/25 text-white' : 'bg-gray-200 text-gray-500',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Mark all read */}
              {alertsStats.unacknowledged > 0 && (
                <button
                  onClick={() => acknowledgeAll()}
                  className="rounded-full border border-[#8bc34a]/30 bg-[#8bc34a]/10 hover:bg-[#8bc34a]/20 px-3 py-1 text-xs font-semibold text-[#5a9e1a] transition-all cursor-pointer flex items-center gap-1"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}

              {/* Result count */}
              <span className="ml-auto text-xs text-gray-400">
                {filteredAlerts.length} of {alerts.length} alerts
              </span>
            </div>

            {/* Alert cards */}
            {filteredAlerts.length > 0 ? (
              <div className="space-y-3">
                {filteredAlerts.map((alert) => (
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
            {filteredAlerts.length > 0 && (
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
                <span>Showing {filteredAlerts.length} alerts</span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page wrapper — handles deferred loading
// ---------------------------------------------------------------------------

function TikTokShopPage() {
  const { shopify, tiktok } = Route.useLoaderData()
  const router = useRouter()
  const [retryKey, setRetryKey] = useState(0)

  const handleRetry = () => {
    setRetryKey((k) => k + 1)
    router.invalidate()
  }

  return (
    <TikTokErrorBoundary onRetry={handleRetry} retryKey={retryKey}>
      <Suspense fallback={<TikTokSkeleton />}>
        <Await promise={Promise.all([shopify, tiktok])} fallback={<TikTokSkeleton />}>
          {([resolvedShopify, _resolvedTikTok]: [ShopifyData, TikTokData]) => (
            <TikTokShopContent
              shopifyData={resolvedShopify}
              onRefresh={handleRetry}
            />
          )}
        </Await>
      </Suspense>
    </TikTokErrorBoundary>
  )
}
