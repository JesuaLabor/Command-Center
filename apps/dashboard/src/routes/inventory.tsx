import React, { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { fetchShopifyData } from '#/lib/api'
import type { ShopifyProduct, ProductStatus } from '#/lib/types'
import { cn } from '#/lib/utils'
import {
  Package,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  DollarSign,
  RefreshCw,
  ShoppingCart,
  ArrowUpRight,
  Search,
  LayoutGrid,
  List,
  Filter,
  Layers,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export const Route = createFileRoute('/inventory')({
  loader: async () => {
    const shopify = await fetchShopifyData()
    return { shopify }
  },
  component: InventoryPage,
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const statusConfig: Record<
  ProductStatus,
  { label: string; dot: string; badge: string; rowBg: string }
> = {
  in_stock:    { label: 'In Stock',    dot: 'bg-[#8bc34a]',              badge: 'bg-[#8bc34a]/15 text-[#5a9e1a] border-[#8bc34a]/30', rowBg: '' },
  low_stock:   { label: 'Low Stock',   dot: 'bg-amber-400 animate-pulse', badge: 'bg-amber-50 text-amber-700 border-amber-200',          rowBg: 'bg-amber-50/40' },
  out_of_stock:{ label: 'Out of Stock',dot: 'bg-red-400',                 badge: 'bg-red-50 text-red-600 border-red-200',                 rowBg: 'bg-red-50/30' },
}

const categoryEmoji: Record<string, string> = {
  Electronics: '💻', Apparel: '👕', Kitchen: '🍳', Fitness: '🏋️', Lifestyle: '✨',
}
const categoryColor: Record<string, string> = {
  Electronics: '#5b9bd5', Apparel: '#e09c4a', Kitchen: '#8bc34a', Fitness: '#a78bfa', Lifestyle: '#f472b6',
}

function fmtCurrency(v: number) {
  return '$' + Math.round(v).toLocaleString('en-US')
}

function stockHealth(stock: number, threshold: number): number {
  if (stock === 0) return 0
  return Math.min((stock / Math.max(threshold * 3, 1)) * 100, 100)
}

function StockGauge({ stock, threshold, status }: { stock: number; threshold: number; status: ProductStatus }) {
  const pct = stockHealth(stock, threshold)
  const color = status === 'out_of_stock' ? '#f87171' : status === 'low_stock' ? '#fbbf24' : '#8bc34a'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-[10px] text-gray-400 tabular-nums w-14 text-right shrink-0">
        {stock.toLocaleString()} / {(threshold * 3).toLocaleString()}
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Stat card
// ---------------------------------------------------------------------------

function StatCard({ icon, iconBg, label, value, sub }: {
  icon: React.ReactNode; iconBg: string; label: string; value: string | number; sub?: string
}) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm flex items-center gap-4">
      <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', iconBg)}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
        <p className="mt-0.5 text-2xl font-bold text-gray-900 tabular-nums">{value}</p>
        {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Action required banner
// ---------------------------------------------------------------------------

function ActionRequiredBanner({ products }: { products: ShopifyProduct[] }) {
  const urgent = products.filter((p) => p.status !== 'in_stock')
  if (urgent.length === 0) return null

  const outOfStock = urgent.filter((p) => p.status === 'out_of_stock')
  const lowStock   = urgent.filter((p) => p.status === 'low_stock')

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100">
          <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-amber-800">Action Required</h2>
          <p className="text-xs text-amber-600 mt-0.5">
            {outOfStock.length} out of stock · {lowStock.length} running low
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {/* Out of stock (shown first) */}
        {outOfStock.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-xl border border-red-200 bg-white/80 px-4 py-3">
            <span className="text-base shrink-0">{categoryEmoji[p.category] ?? '📦'}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
              <p className="text-[11px] text-gray-400">{p.sku} · 0 units remaining</p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-600">
              <XCircle className="h-3 w-3" /> Out of Stock
            </span>
            <button className="shrink-0 flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors">
              <ShoppingCart className="h-3 w-3" /> Reorder
            </button>
          </div>
        ))}
        {/* Low stock */}
        {lowStock.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white/80 px-4 py-3">
            <span className="text-base shrink-0">{categoryEmoji[p.category] ?? '📦'}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
              <p className="text-[11px] text-gray-400">{p.sku} · {p.stock} units left (threshold: {p.threshold})</p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              <AlertTriangle className="h-3 w-3" /> Low Stock
            </span>
            <button className="shrink-0 flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition-colors">
              <ShoppingCart className="h-3 w-3" /> Reorder
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Category breakdown
// ---------------------------------------------------------------------------

function CategoryBreakdown({ products }: { products: ShopifyProduct[] }) {
  // Group by category
  const groups: Record<string, { count: number; value: number; inStock: number; low: number; out: number }> = {}
  for (const p of products) {
    if (!groups[p.category]) groups[p.category] = { count: 0, value: 0, inStock: 0, low: 0, out: 0 }
    groups[p.category].count++
    groups[p.category].value += p.price * p.stock
    if (p.status === 'in_stock') groups[p.category].inStock++
    else if (p.status === 'low_stock') groups[p.category].low++
    else groups[p.category].out++
  }

  const cats = Object.entries(groups).sort((a, b) => b[1].value - a[1].value)
  const maxValue = cats[0]?.[1].value ?? 1

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-800">Category Breakdown</h2>
        <Layers className="h-4.5 w-4.5 text-gray-400" />
      </div>
      <div className="space-y-3">
        {cats.map(([cat, data]) => {
          const color = categoryColor[cat] ?? '#8bc34a'
          const pct = (data.value / maxValue) * 100
          return (
            <div key={cat}>
              <div className="flex items-center justify-between mb-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-base">{categoryEmoji[cat] ?? '📦'}</span>
                  <span className="font-semibold text-gray-700">{cat}</span>
                  <span className="text-gray-400">({data.count} SKUs)</span>
                </div>
                <div className="flex items-center gap-2">
                  {data.out > 0 && (
                    <span className="text-red-500 font-semibold">{data.out} out</span>
                  )}
                  {data.low > 0 && (
                    <span className="text-amber-600 font-semibold">{data.low} low</span>
                  )}
                  <span className="font-bold text-gray-800">{fmtCurrency(data.value)}</span>
                </div>
              </div>
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: color }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Category legend mini grid */}
      <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-2">
        {cats.map(([cat, data]) => {
          const color = categoryColor[cat] ?? '#8bc34a'
          return (
            <div key={cat} className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ background: color }} />
              <span className="text-gray-500 truncate">{cat}</span>
              <span className="ml-auto font-semibold text-gray-700">{data.count}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Product grid card
// ---------------------------------------------------------------------------

function ProductGridCard({ product }: { product: ShopifyProduct }) {
  const config = statusConfig[product.status]
  const health = stockHealth(product.stock, product.threshold)
  const color = product.status === 'out_of_stock' ? '#f87171' : product.status === 'low_stock' ? '#fbbf24' : '#8bc34a'

  return (
    <div className={cn(
      'rounded-2xl border border-black/5 bg-white p-4 shadow-sm hover:shadow-md transition-all duration-200',
      product.status === 'out_of_stock' && 'border-red-200 bg-red-50/20',
      product.status === 'low_stock' && 'border-amber-200 bg-amber-50/20',
    )}>
      {/* Top row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-xl">
          {categoryEmoji[product.category] ?? '📦'}
        </div>
        <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold', config.badge)}>
          <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
          {config.label}
        </span>
      </div>

      {/* Name + SKU */}
      <p className="text-sm font-semibold text-gray-800 leading-tight line-clamp-2 mb-0.5">{product.name}</p>
      <p className="text-[10px] text-gray-400 font-mono mb-3">{product.sku}</p>

      {/* Stock gauge */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
          <span>Stock Level</span>
          <span className="font-semibold tabular-nums" style={{ color }}>{product.stock.toLocaleString()} units</span>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${health}%`, background: color }}
          />
        </div>
        <div className="flex justify-between text-[9px] text-gray-300 mt-0.5">
          <span>0</span>
          <span>Threshold: {product.threshold}</span>
        </div>
      </div>

      {/* Price + value */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
        <div>
          <p className="text-gray-400">Unit Price</p>
          <p className="font-bold text-gray-800">${product.price.toFixed(2)}</p>
        </div>
        <div className="text-right">
          <p className="text-gray-400">Total Value</p>
          <p className="font-bold text-gray-800">{fmtCurrency(product.price * product.stock)}</p>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Product list row (compact)
// ---------------------------------------------------------------------------

function ProductListRow({ product, rank }: { product: ShopifyProduct; rank: number }) {
  const config = statusConfig[product.status]
  return (
    <tr className={cn('border-b border-gray-50 hover:bg-gray-50/50 transition-colors', config.rowBg)}>
      <td className="px-5 py-3 text-xs text-gray-400 tabular-nums w-8">{rank}</td>
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="text-base shrink-0">{categoryEmoji[product.category] ?? '📦'}</span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate max-w-[180px]">{product.name}</p>
            <p className="text-[10px] font-mono text-gray-400">{product.sku}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3 text-xs text-gray-500">{product.category}</td>
      <td className="px-5 py-3">
        <StockGauge stock={product.stock} threshold={product.threshold} status={product.status} />
      </td>
      <td className="px-5 py-3">
        <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold', config.badge)}>
          <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
          {config.label}
        </span>
      </td>
      <td className="px-5 py-3 text-xs font-semibold text-gray-700 tabular-nums">${product.price.toFixed(2)}</td>
      <td className="px-5 py-3 text-xs font-bold text-gray-800 tabular-nums text-right">
        {fmtCurrency(product.price * product.stock)}
      </td>
    </tr>
  )
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

type ViewMode = 'grid' | 'list'
type FilterStatus = 'all' | ProductStatus

function InventoryPage() {
  const { shopify } = Route.useLoaderData()
  const { stats, products } = shopify

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('list')

  const categories = ['all', ...Array.from(new Set(products.map((p) => p.category))).sort()]
  const totalUnits = products.reduce((s, p) => s + p.stock, 0)
  const needReorder = stats.lowStock + stats.outOfStock

  // Filter + search
  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || p.status === filterStatus
    const matchCat = filterCategory === 'all' || p.category === filterCategory
    return matchSearch && matchStatus && matchCat
  })

  // Sort: out_of_stock → low_stock → in_stock, then by value desc
  const sorted = [...filtered].sort((a, b) => {
    const order: Record<ProductStatus, number> = { out_of_stock: 0, low_stock: 1, in_stock: 2 }
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status]
    return b.price * b.stock - a.price * a.stock
  })

  const filterOptions: { key: FilterStatus; label: string; count: number }[] = [
    { key: 'all',          label: 'All',          count: products.length },
    { key: 'in_stock',     label: 'In Stock',     count: stats.inStock },
    { key: 'low_stock',    label: 'Low Stock',    count: stats.lowStock },
    { key: 'out_of_stock', label: 'Out of Stock', count: stats.outOfStock },
  ]

  const filterColors: Record<FilterStatus, string> = {
    all: 'bg-[#8bc34a] text-white shadow-sm',
    in_stock: 'bg-[#8bc34a] text-white shadow-sm',
    low_stock: 'bg-amber-400 text-white shadow-sm',
    out_of_stock: 'bg-red-500 text-white shadow-sm',
  }

  return (
    <div className="space-y-5 max-w-[1200px]">

      {/* ---- Page header ---- */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="mt-1 text-sm text-gray-500">
            Stock management · {products.length} SKUs · {totalUnits.toLocaleString()} total units
          </p>
        </div>
        <div className="flex items-center gap-2">
          {needReorder > 0 && (
            <span className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
              <AlertTriangle className="h-3.5 w-3.5" />
              {needReorder} need reorder
            </span>
          )}
          <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:bg-gray-50 transition-colors">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* ---- Stat cards ---- */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<Package className="h-5 w-5 text-gray-500" />}
          iconBg="bg-gray-100"
          label="Total SKUs"
          value={stats.totalProducts}
          sub={`${totalUnits.toLocaleString()} units`}
        />
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-[#5a9e1a]" />}
          iconBg="bg-[#8bc34a]/15"
          label="In Stock"
          value={stats.inStock}
          sub={`${Math.round((stats.inStock / stats.totalProducts) * 100)}% of SKUs`}
        />
        <StatCard
          icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
          iconBg="bg-amber-50"
          label="Need Reorder"
          value={needReorder}
          sub={`${stats.outOfStock} out · ${stats.lowStock} low`}
        />
        <StatCard
          icon={<DollarSign className="h-5 w-5 text-[#5b9bd5]" />}
          iconBg="bg-[#5b9bd5]/15"
          label="Inventory Value"
          value={fmtCurrency(stats.totalValue)}
          sub="across all SKUs"
        />
      </div>

      {/* ---- Action required ---- */}
      <ActionRequiredBanner products={products} />

      {/* ---- Mid section: Category breakdown + quick summary ---- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Category breakdown (2 cols) */}
        <div className="lg:col-span-2">
          <CategoryBreakdown products={products} />
        </div>

        {/* Stock health summary */}
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm flex flex-col gap-4">
          <h2 className="text-base font-semibold text-gray-800">Stock Health</h2>

          {/* Segmented bar */}
          <div>
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-gray-100">
              <div className="h-full bg-[#8bc34a]" style={{ width: `${(stats.inStock / stats.totalProducts) * 100}%` }} />
              <div className="h-full bg-amber-400"  style={{ width: `${(stats.lowStock / stats.totalProducts) * 100}%` }} />
              <div className="h-full bg-red-400"    style={{ width: `${(stats.outOfStock / stats.totalProducts) * 100}%` }} />
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-1.5">
              <span className="text-[#5a9e1a] font-semibold">{Math.round((stats.inStock / stats.totalProducts) * 100)}% healthy</span>
              <span className="text-red-500 font-semibold">{Math.round(((stats.lowStock + stats.outOfStock) / stats.totalProducts) * 100)}% at risk</span>
            </div>
          </div>

          {/* Mini stat rows */}
          {[
            { label: 'In Stock',      value: stats.inStock,      color: '#8bc34a', icon: <CheckCircle2 className="h-4 w-4" /> },
            { label: 'Low Stock',     value: stats.lowStock,     color: '#fbbf24', icon: <AlertTriangle className="h-4 w-4" /> },
            { label: 'Out of Stock',  value: stats.outOfStock,   color: '#f87171', icon: <XCircle className="h-4 w-4" /> },
          ].map(({ label, value, color, icon }) => (
            <div key={label} className="flex items-center justify-between">
              <div className="flex items-center gap-2" style={{ color }}>
                {icon}
                <span className="text-sm font-medium text-gray-700">{label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-900 tabular-nums">{value}</span>
                <span className="text-xs text-gray-400 tabular-nums w-8 text-right">
                  {Math.round((value / stats.totalProducts) * 100)}%
                </span>
              </div>
            </div>
          ))}

          {/* Reorder suggestion */}
          {needReorder > 0 && (
            <div className="mt-auto pt-4 border-t border-gray-100">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4 text-amber-600 shrink-0" />
                <p className="text-xs text-amber-700">
                  <span className="font-bold">{needReorder} products</span> require immediate restock.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ---- Product inventory ---- */}
      <div className="rounded-2xl border border-black/5 bg-white shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-6 py-4">
          {/* Search */}
          <div className="flex flex-1 min-w-[180px] items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-gray-400" />
            <input
              type="text"
              placeholder="Search SKUs, products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none"
            />
          </div>

          {/* Status filter chips */}
          <div className="flex items-center gap-1 flex-wrap">
            <Filter className="h-3.5 w-3.5 text-gray-400 shrink-0" />
            {filterOptions.map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setFilterStatus(key)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium transition-all flex items-center gap-1',
                  filterStatus === key ? filterColors[key] : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
                )}
              >
                {label}
                <span className={cn(
                  'inline-flex items-center justify-center rounded-full text-[9px] font-bold min-w-[14px] h-3.5 px-1',
                  filterStatus === key ? 'bg-white/25 text-white' : 'bg-gray-200 text-gray-500',
                )}>
                  {count}
                </span>
              </button>
            ))}
          </div>

          {/* Category filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600 outline-none cursor-pointer hover:bg-gray-100 transition-colors"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
            ))}
          </select>

          {/* View mode toggle */}
          <div className="flex items-center gap-0.5 rounded-xl border border-gray-200 bg-gray-50 p-0.5 ml-auto">
            <button
              onClick={() => setViewMode('list')}
              className={cn('flex h-7 w-7 items-center justify-center rounded-lg transition-all', viewMode === 'list' ? 'bg-white shadow-sm text-gray-700' : 'text-gray-400 hover:text-gray-600')}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={cn('flex h-7 w-7 items-center justify-center rounded-lg transition-all', viewMode === 'grid' ? 'bg-white shadow-sm text-gray-700' : 'text-gray-400 hover:text-gray-600')}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>

          <span className="text-xs text-gray-400">{sorted.length} products</span>
        </div>

        {/* Grid view */}
        {viewMode === 'grid' ? (
          <div className="p-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {sorted.length > 0 ? (
              sorted.map((p) => <ProductGridCard key={p.id} product={p} />)
            ) : (
              <div className="col-span-4 py-16 text-center">
                <Package className="h-8 w-8 text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No products found</p>
              </div>
            )}
          </div>
        ) : (
          /* List view */
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-100 bg-gray-50/50">
                <tr>
                  <th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 w-8">#</th>
                  <th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">Product</th>
                  <th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">Category</th>
                  <th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">Stock Level</th>
                  <th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">Status</th>
                  <th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400">Unit Price</th>
                  <th className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-gray-400">Total Value</th>
                </tr>
              </thead>
              <tbody>
                {sorted.length > 0 ? (
                  sorted.map((p, i) => <ProductListRow key={p.id} product={p} rank={i + 1} />)
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <Package className="h-8 w-8 text-gray-200 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">No products found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Table footer */}
        {sorted.length > 0 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-6 py-3 text-xs text-gray-400">
            <span>
              Total inventory value:{' '}
              <span className="font-bold text-gray-700">
                {fmtCurrency(sorted.reduce((s, p) => s + p.price * p.stock, 0))}
              </span>
            </span>
            <span>{sorted.length} of {products.length} products shown</span>
          </div>
        )}
      </div>
    </div>
  )
}
