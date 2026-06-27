import React, { Suspense, useState } from 'react'
import { createFileRoute, defer, Await, useRouter } from '@tanstack/react-router'
import { fetchShopifyData } from '#/lib/api'
import type { ShopifyData, ShopifyProduct, ProductStatus } from '#/lib/types'
import { cn } from '#/lib/utils'
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  DollarSign,
  Search,
  RefreshCw,
  Filter,
  ArrowUpDown,
  Eye,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export const Route = createFileRoute('/shopify')({
  loader: async () => {
    const shopifyPromise = fetchShopifyData()
    return { shopify: defer(shopifyPromise) }
  },
  component: ShopifyStorePage,
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const statusConfig: Record<
  ProductStatus,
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
}

const categoryEmoji: Record<string, string> = {
  Electronics: '💻',
  Apparel: '👕',
  Kitchen: '🍳',
  Fitness: '🏋️',
  Lifestyle: '✨',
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
// Sub-components
// ---------------------------------------------------------------------------

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  sub?: string
  color: string
}) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm flex items-center gap-4">
      <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', color)}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="mt-0.5 text-2xl font-bold text-gray-900 tabular-nums">{value}</p>
        {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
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

function ProductRow({ product }: { product: ShopifyProduct }) {
  const config = statusConfig[product.status]
  return (
    <tr className={cn('group border-b border-gray-50 hover:bg-gray-50/60 transition-colors', config.row)}>
      {/* Product */}
      <td className="px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-base">
            {categoryEmoji[product.category] ?? '📦'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate max-w-[180px]">{product.name}</p>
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
        ${product.price.toFixed(2)}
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

      {/* Actions */}
      <td className="px-6 py-3.5">
        <button className="flex h-7 w-7 items-center justify-center rounded-lg text-[#5b9bd5] hover:bg-[#5b9bd5]/10 transition-colors opacity-0 group-hover:opacity-100">
          <Eye className="h-4 w-4" />
        </button>
      </td>
    </tr>
  )
}

// ---------------------------------------------------------------------------
// Main page component
// ---------------------------------------------------------------------------

type SortKey = 'name' | 'price' | 'stock' | 'status'
type FilterStatus = 'all' | ProductStatus

function ShopifyStoreContent({ data, onRefresh }: { data: ShopifyData; onRefresh: () => void }) {
  const { stats, products } = data
  const router = useRouter()

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortAsc, setSortAsc] = useState(true)

  // Filter
  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || p.status === filterStatus
    return matchSearch && matchStatus
  })

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0
    if (sortKey === 'name') cmp = a.name.localeCompare(b.name)
    else if (sortKey === 'price') cmp = a.price - b.price
    else if (sortKey === 'stock') cmp = a.stock - b.stock
    else if (sortKey === 'status') cmp = a.status.localeCompare(b.status)
    return sortAsc ? cmp : -cmp
  })

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((v) => !v)
    else { setSortKey(key); setSortAsc(true) }
  }

  const SortTh = ({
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
      onClick={() => toggleSort(col)}
    >
      <span className="flex items-center gap-1">
        {label}
        <ArrowUpDown className={cn('h-3 w-3', sortKey === col ? 'text-[#8bc34a]' : 'text-gray-300')} />
      </span>
    </th>
  )

  return (
    <div className="space-y-5 max-w-[1200px]">
      {/* ---- Page header ---- */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shopify Store</h1>
          <p className="mt-1 text-sm text-gray-500">
            Live inventory status · {products.length} products synced
          </p>
        </div>
        <div className="flex items-center gap-2">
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

      {/* ---- Stat cards ---- */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard
          icon={<Package className="h-5 w-5 text-gray-500" />}
          label="Total Products"
          value={stats.totalProducts}
          color="bg-gray-100"
        />
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-[#5a9e1a]" />}
          label="In Stock"
          value={stats.inStock}
          sub={`${Math.round((stats.inStock / stats.totalProducts) * 100)}% of total`}
          color="bg-[#8bc34a]/15"
        />
        <StatCard
          icon={<AlertTriangle className="h-5 w-5 text-amber-600" />}
          label="Low Stock"
          value={stats.lowStock}
          sub="Needs attention"
          color="bg-amber-50"
        />
        <StatCard
          icon={<XCircle className="h-5 w-5 text-red-500" />}
          label="Out of Stock"
          value={stats.outOfStock}
          sub="Action required"
          color="bg-red-50"
        />
        <StatCard
          icon={<DollarSign className="h-5 w-5 text-[#5b9bd5]" />}
          label="Inventory Value"
          value={`$${stats.totalValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
          color="bg-[#5b9bd5]/15"
        />
      </div>

      {/* ---- Stock health bar ---- */}
      <div className="rounded-2xl border border-black/5 bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-700">Stock Health</h2>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-[#8bc34a]" />In Stock</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-amber-400" />Low Stock</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-red-400" />Out of Stock</span>
          </div>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full bg-[#8bc34a] transition-all duration-700"
            style={{ width: `${(stats.inStock / stats.totalProducts) * 100}%` }}
          />
          <div
            className="h-full bg-amber-400 transition-all duration-700"
            style={{ width: `${(stats.lowStock / stats.totalProducts) * 100}%` }}
          />
          <div
            className="h-full bg-red-400 transition-all duration-700"
            style={{ width: `${(stats.outOfStock / stats.totalProducts) * 100}%` }}
          />
        </div>
        <div className="mt-2 flex gap-4 text-xs text-gray-400">
          <span>{stats.inStock} in stock ({Math.round((stats.inStock / stats.totalProducts) * 100)}%)</span>
          <span>{stats.lowStock} low ({Math.round((stats.lowStock / stats.totalProducts) * 100)}%)</span>
          <span>{stats.outOfStock} out ({Math.round((stats.outOfStock / stats.totalProducts) * 100)}%)</span>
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
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none"
            />
          </div>

          {/* Status filter chips */}
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-gray-400" />
            {(['all', 'in_stock', 'low_stock', 'out_of_stock'] as FilterStatus[]).map(
              (s) => {
                const labels: Record<FilterStatus, string> = {
                  all: 'All',
                  in_stock: 'In Stock',
                  low_stock: 'Low Stock',
                  out_of_stock: 'Out of Stock',
                }
                return (
                  <button
                    key={s}
                    onClick={() => setFilterStatus(s)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-medium transition-all',
                      filterStatus === s
                        ? 'bg-[#8bc34a] text-white shadow-sm'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
                    )}
                  >
                    {labels[s]}
                  </button>
                )
              },
            )}
          </div>

          {/* Result count */}
          <span className="ml-auto text-xs text-gray-400">
            {sorted.length} of {products.length} products
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/50">
              <tr>
                <SortTh label="Product" col="name" />
                <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">SKU</th>
                <SortTh label="Price" col="price" />
                <SortTh label="Stock" col="stock" />
                <SortTh label="Status" col="status" />
                <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">Threshold</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">Last Updated</th>
                <th className="px-6 py-3 w-12" />
              </tr>
            </thead>
            <tbody>
              {sorted.length > 0 ? (
                sorted.map((product) => (
                  <ProductRow key={product.id} product={product} />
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
        {sorted.length > 0 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-6 py-3">
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-[#8bc34a]" />
                {stats.inStock} in stock
              </span>
              <span className="flex items-center gap-1.5">
                <TrendingDown className="h-3.5 w-3.5 text-amber-400" />
                {stats.lowStock + stats.outOfStock} need attention
              </span>
            </div>
            <span className="text-xs text-gray-400">
              Showing {sorted.length} products
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function ShopifySkeleton() {
  return (
    <div className="space-y-5 max-w-[1200px]">
      {/* Header skeleton */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-44 bg-gray-200/60 rounded-xl animate-pulse" />
          <div className="h-4 w-64 bg-gray-200/40 rounded-lg animate-pulse" />
        </div>
        <div className="flex items-center gap-2 animate-pulse">
          <div className="h-8 w-16 bg-gray-200/50 rounded-full" />
          <div className="h-8 w-24 bg-gray-200/50 rounded-xl" />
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
              <div className="h-3 w-20 bg-gray-200/60 rounded" />
              <div className="h-6 w-12 bg-gray-200/80 rounded" />
              <div className="h-2.5 w-24 bg-gray-200/40 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Stock health bar skeleton */}
      <div className="rounded-2xl border border-black/5 bg-white px-6 py-4 shadow-sm space-y-3 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 bg-gray-200/60 rounded" />
          <div className="flex gap-4">
            <div className="h-3.5 w-16 bg-gray-200/40 rounded" />
            <div className="h-3.5 w-16 bg-gray-200/40 rounded" />
            <div className="h-3.5 w-16 bg-gray-200/40 rounded" />
          </div>
        </div>
        <div className="h-3 w-full rounded-full bg-gray-100 animate-pulse" />
        <div className="flex gap-4">
          <div className="h-3 w-28 bg-gray-200/40 rounded" />
          <div className="h-3 w-28 bg-gray-200/40 rounded" />
          <div className="h-3 w-28 bg-gray-200/40 rounded" />
        </div>
      </div>

      {/* Product table skeleton */}
      <div className="rounded-2xl border border-black/5 bg-white shadow-sm overflow-hidden animate-pulse">
        {/* Table toolbar skeleton */}
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-6 py-4">
          <div className="h-9 w-64 bg-gray-200/50 rounded-xl" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-7 w-16 bg-gray-200/40 rounded-full" />
            ))}
          </div>
        </div>

        {/* Table rows skeleton */}
        <div className="divide-y divide-gray-100 px-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-1/4">
                <div className="h-9 w-9 bg-gray-200/50 rounded-xl" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-full bg-gray-200/70 rounded" />
                  <div className="h-2.5 w-16 bg-gray-200/40 rounded" />
                </div>
              </div>
              <div className="h-4 w-16 bg-gray-200/50 rounded" />
              <div className="h-4 w-12 bg-gray-200/50 rounded" />
              <div className="h-1.5 w-24 bg-gray-200/40 rounded-full" />
              <div className="h-5 w-20 bg-gray-200/50 rounded-full" />
              <div className="h-3 w-16 bg-gray-200/40 rounded animate-pulse" />
              <div className="h-3 w-16 bg-[#8bc34a]/10 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page wrapper — handles deferred loading
// ---------------------------------------------------------------------------

function ShopifyStorePage() {
  const { shopify } = Route.useLoaderData()
  const router = useRouter()

  const handleRefresh = () => {
    router.invalidate()
  }

  return (
    <Suspense fallback={<ShopifySkeleton />}>
      <Await promise={shopify} fallback={<ShopifySkeleton />}>
        {(resolvedData: ShopifyData) => (
          <ShopifyStoreContent data={resolvedData} onRefresh={handleRefresh} />
        )}
      </Await>
    </Suspense>
  )
}
