import React, { Suspense } from 'react'
import { createFileRoute, defer, Await } from '@tanstack/react-router'
import { fetchShopifyData, fetchTikTokData } from '#/lib/api'
import type { ShopifyData, TikTokData, ShopifyProduct } from '#/lib/types'
import { cn } from '#/lib/utils'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  BarChart2,
  RefreshCw,
  Award,
  Target,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export const Route = createFileRoute('/performance')({
  loader: async () => {
    const shopify = await fetchShopifyData()
    const tiktokPromise = fetchTikTokData()
    return { shopify, tiktok: defer(tiktokPromise) }
  },
  component: PerformancePage,
})

// ---------------------------------------------------------------------------
// Static chart data (weekly trend, 7 days)
// ---------------------------------------------------------------------------

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const shopifyWeekly = [3200, 4100, 3750, 5200, 4600, 6800, 5400]
const tiktokWeekly  = [1800, 2400, 2100, 3100, 2700, 4200, 3600]

const maxWeekly = Math.max(...shopifyWeekly, ...tiktokWeekly)

// Conversion rate by day (combined %)
const crWeekly = [3.2, 3.8, 3.5, 4.2, 3.9, 4.8, 4.2]
const maxCR = Math.max(...crWeekly)

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fmtCurrency(v: number) {
  return '$' + Math.round(v).toLocaleString('en-US')
}

function fmtPct(v: number, decimals = 1) {
  return v.toFixed(decimals) + '%'
}

const categoryEmoji: Record<string, string> = {
  Electronics: '💻',
  Apparel: '👕',
  Kitchen: '🍳',
  Fitness: '🏋️',
  Lifestyle: '✨',
}

// ---------------------------------------------------------------------------
// KPI card
// ---------------------------------------------------------------------------

interface KpiCardProps {
  icon: React.ReactNode
  iconBg: string
  label: string
  value: string
  change: number   // positive = up, negative = down, 0 = neutral
  changeSuffix?: string
  sub?: string
}

function KpiCard({ icon, iconBg, label, value, change, changeSuffix = '%', sub }: KpiCardProps) {
  const isUp = change > 0
  const isDown = change < 0
  const ChangeIcon = isUp ? ArrowUpRight : isDown ? ArrowDownRight : Minus
  const changeColor = isUp ? 'text-[#5a9e1a]' : isDown ? 'text-red-500' : 'text-gray-400'
  const changeBg = isUp ? 'bg-[#8bc34a]/15' : isDown ? 'bg-red-50' : 'bg-gray-100'

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', iconBg)}>
          {icon}
        </div>
        <span className={cn('flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold', changeBg, changeColor)}>
          <ChangeIcon className="h-3 w-3" />
          {Math.abs(change)}{changeSuffix}
        </span>
      </div>
      <div className="mt-3">
        <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
        <p className="mt-1 text-2xl font-bold text-gray-900 tabular-nums">{value}</p>
        {sub && <p className="mt-0.5 text-[11px] text-gray-400">{sub}</p>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Platform comparison bar
// ---------------------------------------------------------------------------

function PlatformBar({
  label,
  icon,
  value,
  total,
  color,
  change,
}: {
  label: string
  icon: React.ReactNode
  value: number
  total: number
  color: string
  change: number
}) {
  const pct = total > 0 ? (value / total) * 100 : 0
  const isUp = change > 0

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 w-32 shrink-0">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
          {icon}
        </div>
        <span className="text-sm font-medium text-gray-700 truncate">{label}</span>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2.5 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, background: color }}
            />
          </div>
          <span className="w-16 text-right text-xs font-semibold text-gray-700 tabular-nums shrink-0">
            {fmtCurrency(value)}
          </span>
          <span className={cn('flex items-center text-xs font-medium w-12 shrink-0', isUp ? 'text-[#5a9e1a]' : 'text-red-500')}>
            {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(change)}%
          </span>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Weekly revenue chart
// ---------------------------------------------------------------------------

function WeeklyRevenueChart() {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Weekly Revenue</h2>
          <p className="text-xs text-gray-400 mt-0.5">Last 7 days breakdown by platform</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-[#8bc34a]" />Shopify</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-[#e09c4a]" />TikTok</span>
        </div>
      </div>

      {/* Y-axis labels + bars */}
      <div className="flex items-end gap-2 h-44">
        {/* Y-axis */}
        <div className="flex flex-col justify-between h-full w-10 shrink-0 text-right">
          {[maxWeekly, maxWeekly * 0.66, maxWeekly * 0.33, 0].map((v, i) => (
            <span key={i} className="text-[10px] text-gray-300 tabular-nums">
              {v > 0 ? `$${Math.round(v / 1000)}k` : '$0'}
            </span>
          ))}
        </div>

        {/* Bars */}
        <div className="flex flex-1 items-end gap-1.5">
          {weekDays.map((day, i) => (
            <div key={day} className="flex-1 flex flex-col items-center gap-0.5">
              {/* Shopify bar */}
              <div
                className="w-full rounded-t-md transition-all duration-500 hover:opacity-80"
                style={{
                  height: `${(shopifyWeekly[i] / maxWeekly) * 156}px`,
                  background: '#8bc34a',
                }}
                title={`Shopify: ${fmtCurrency(shopifyWeekly[i])}`}
              />
              {/* TikTok bar */}
              <div
                className="w-full rounded-t-sm transition-all duration-500 hover:opacity-80 -mt-0.5"
                style={{
                  height: `${(tiktokWeekly[i] / maxWeekly) * 156}px`,
                  background: '#e09c4a',
                  opacity: 0.85,
                }}
                title={`TikTok: ${fmtCurrency(tiktokWeekly[i])}`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* X-axis labels */}
      <div className="flex mt-2 ml-12 gap-1.5">
        {weekDays.map((day) => (
          <div key={day} className="flex-1 text-center text-[10px] text-gray-400 font-medium">
            {day}
          </div>
        ))}
      </div>

      {/* Totals row */}
      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-gray-100 pt-4">
        {[
          { label: 'Shopify Total', value: shopifyWeekly.reduce((a, b) => a + b, 0), color: '#8bc34a' },
          { label: 'TikTok Total', value: tiktokWeekly.reduce((a, b) => a + b, 0), color: '#e09c4a' },
          {
            label: 'Combined',
            value: shopifyWeekly.reduce((a, b) => a + b, 0) + tiktokWeekly.reduce((a, b) => a + b, 0),
            color: '#5b9bd5',
          },
        ].map(({ label, value, color }) => (
          <div key={label} className="text-center">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</p>
            <p className="text-base font-bold tabular-nums mt-0.5" style={{ color }}>{fmtCurrency(value)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Conversion rate chart (line-ish using SVG)
// ---------------------------------------------------------------------------

function ConversionRateChart() {
  const W = 400
  const H = 80
  const pad = 8
  const points = crWeekly.map((v, i) => {
    const x = pad + (i / (crWeekly.length - 1)) * (W - pad * 2)
    const y = H - pad - ((v / maxCR) * (H - pad * 2))
    return { x, y, v }
  })
  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ')
  // Area fill
  const area = `M${points[0].x},${H} ` +
    points.map((p) => `L${p.x},${p.y}`).join(' ') +
    ` L${points[points.length - 1].x},${H} Z`

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Conversion Rate</h2>
          <p className="text-xs text-gray-400 mt-0.5">Combined platform CR % — last 7 days</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-[#8bc34a]/15 px-2.5 py-1 text-xs font-semibold text-[#5a9e1a]">
          <TrendingUp className="h-3 w-3" />
          +0.8% vs last week
        </span>
      </div>

      {/* SVG chart */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height: 80 }}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="crGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8bc34a" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#8bc34a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Area */}
        <path d={area} fill="url(#crGrad)" />
        {/* Line */}
        <polyline
          points={polyline}
          fill="none"
          stroke="#8bc34a"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dots */}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="white" stroke="#8bc34a" strokeWidth="2" />
        ))}
      </svg>

      {/* Day labels */}
      <div className="flex justify-between mt-2 text-[10px] text-gray-300 font-medium">
        {weekDays.map((d) => <span key={d}>{d}</span>)}
      </div>

      {/* Values row */}
      <div className="mt-3 flex justify-between">
        {crWeekly.map((v, i) => (
          <div key={i} className="text-center">
            <p className="text-xs font-semibold text-gray-700">{fmtPct(v)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Top products table
// ---------------------------------------------------------------------------

function TopProductsTable({ products }: { products: ShopifyProduct[] }) {
  const top = [...products]
    .sort((a, b) => b.price * b.stock - a.price * a.stock)
    .slice(0, 6)

  const maxValue = top[0] ? top[0].price * top[0].stock : 1

  return (
    <div className="rounded-2xl border border-black/5 bg-white overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Top Products by Value</h2>
          <p className="text-xs text-gray-400 mt-0.5">Ranked by inventory value (price × stock)</p>
        </div>
        <Award className="h-5 w-5 text-amber-400" />
      </div>
      <div className="divide-y divide-gray-50">
        {top.map((product, i) => {
          const value = product.price * product.stock
          const pct = (value / maxValue) * 100
          return (
            <div key={product.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50/50 transition-colors">
              {/* Rank */}
              <span className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                i === 0 ? 'bg-amber-100 text-amber-600' :
                i === 1 ? 'bg-gray-100 text-gray-500' :
                i === 2 ? 'bg-orange-50 text-orange-500' :
                'bg-gray-50 text-gray-400',
              )}>
                {i + 1}
              </span>

              {/* Emoji */}
              <span className="text-lg shrink-0">{categoryEmoji[product.category] ?? '📦'}</span>

              {/* Name + SKU */}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-800 truncate">{product.name}</p>
                <p className="text-[11px] text-gray-400">{product.sku} · {product.category}</p>
              </div>

              {/* Value bar */}
              <div className="w-24 shrink-0">
                <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#8bc34a] transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Value */}
              <span className="text-sm font-bold text-gray-800 tabular-nums w-20 text-right shrink-0">
                {fmtCurrency(value)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Alert performance summary (uses TikTok data)
// ---------------------------------------------------------------------------

function AlertPerformanceSummary({ tiktok }: { tiktok: TikTokData }) {
  const { stats } = tiktok
  const ackRate = stats.totalAlerts > 0
    ? ((stats.totalAlerts - stats.unacknowledged) / stats.totalAlerts) * 100
    : 0

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-800">Alert Response</h2>
        <Target className="h-5 w-5 text-[#5b9bd5]" />
      </div>
      <div className="space-y-4">
        {/* Acknowledge rate */}
        <div>
          <div className="flex items-center justify-between mb-1.5 text-xs">
            <span className="text-gray-500 font-medium">Acknowledgement Rate</span>
            <span className="font-bold text-gray-800">{fmtPct(ackRate)}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#8bc34a] transition-all duration-700"
              style={{ width: `${ackRate}%` }}
            />
          </div>
        </div>

        {/* Critical resolution */}
        <div>
          <div className="flex items-center justify-between mb-1.5 text-xs">
            <span className="text-gray-500 font-medium">Critical Alerts</span>
            <span className="font-bold text-red-600">{stats.critical} active</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-red-400 transition-all duration-700"
              style={{ width: `${stats.totalAlerts > 0 ? (stats.critical / stats.totalAlerts) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Warning ratio */}
        <div>
          <div className="flex items-center justify-between mb-1.5 text-xs">
            <span className="text-gray-500 font-medium">Warning Alerts</span>
            <span className="font-bold text-amber-600">{stats.warning} active</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-700"
              style={{ width: `${stats.totalAlerts > 0 ? (stats.warning / stats.totalAlerts) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
          <div className="text-center rounded-xl bg-gray-50 py-2.5">
            <p className="text-lg font-bold text-gray-800">{stats.totalAlerts}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Total Alerts</p>
          </div>
          <div className="text-center rounded-xl bg-[#8bc34a]/10 py-2.5">
            <p className="text-lg font-bold text-[#5a9e1a]">{fmtPct(ackRate, 0)}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Ack. Rate</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function PerformanceSkeleton() {
  return (
    <div className="space-y-5 max-w-[1200px]">
      <div className="h-14 rounded-2xl bg-gray-100 animate-pulse" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-gray-100 animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 h-64 rounded-2xl bg-gray-100 animate-pulse" />
        <div className="h-64 rounded-2xl bg-gray-100 animate-pulse" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-56 rounded-2xl bg-gray-100 animate-pulse" />
        <div className="h-56 rounded-2xl bg-gray-100 animate-pulse" />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

function PerformancePage() {
  const { shopify, tiktok } = Route.useLoaderData()
  const { stats: shopifyStats, products } = shopify

  const shopifyRevenue = shopifyStats.totalValue
  const tiktokRevenue = shopifyRevenue * 0.635
  const totalRevenue = shopifyRevenue + tiktokRevenue
  const avgOrderValue = totalRevenue / Math.max(products.length * 3, 1)

  return (
    <div className="space-y-5 max-w-[1200px]">
      {/* ---- Page header ---- */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Performance</h1>
          <p className="mt-1 text-sm text-gray-500">
            Cross-platform analytics · Shopify + TikTok Shop combined
          </p>
        </div>
        <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:bg-gray-50 transition-colors">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* ---- KPI cards ---- */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          icon={<DollarSign className="h-5 w-5 text-[#5a9e1a]" />}
          iconBg="bg-[#8bc34a]/15"
          label="Total Revenue"
          value={fmtCurrency(totalRevenue)}
          change={12}
          sub="vs. last month"
        />
        <KpiCard
          icon={<ShoppingCart className="h-5 w-5 text-[#3a7abf]" />}
          iconBg="bg-[#5b9bd5]/15"
          label="Avg Order Value"
          value={fmtCurrency(avgOrderValue)}
          change={5.3}
          sub="across platforms"
        />
        <KpiCard
          icon={<BarChart2 className="h-5 w-5 text-purple-500" />}
          iconBg="bg-purple-50"
          label="Conversion Rate"
          value={fmtPct(4.2)}
          change={0.5}
          sub="combined CR"
        />
        <KpiCard
          icon={<Zap className="h-5 w-5 text-amber-500" />}
          iconBg="bg-amber-50"
          label="Products Tracked"
          value={String(shopifyStats.totalProducts)}
          change={0}
          changeSuffix=" new"
          sub={`${shopifyStats.inStock} in stock`}
        />
      </div>

      {/* ---- Platform comparison + weekly chart ---- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Weekly revenue chart (spans 2 cols) */}
        <div className="lg:col-span-2">
          <WeeklyRevenueChart />
        </div>

        {/* Platform comparison */}
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-800">Platform Split</h2>
            <TrendingUp className="h-4.5 w-4.5 text-[#8bc34a]" />
          </div>
          <div className="space-y-4">
            <PlatformBar
              label="Shopify"
              icon={
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M15.337 23.979l6.631-1.432S19.565 7.56 19.55 7.446c-.017-.114-.114-.19-.212-.19-.097 0-1.866-.033-1.866-.033s-1.24-1.208-1.37-1.34v18.096zm-1.402.302L8.004 23l-.86-4.08S5.608 18.595 5 18.595v-.017c-.61 0-2.136.34-2.136.34L1.5 23.02l4.5 1.26 7.935-.999z" />
                </svg>
              }
              value={shopifyRevenue}
              total={totalRevenue}
              color="#8bc34a"
              change={8}
            />
            <PlatformBar
              label="TikTok"
              icon={
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.5a8.16 8.16 0 004.77 1.52V7.57a4.85 4.85 0 01-1-.88z" />
                </svg>
              }
              value={tiktokRevenue}
              total={totalRevenue}
              color="#e09c4a"
              change={15}
            />
          </div>

          {/* Revenue share donut mini */}
          <div className="mt-5 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-3">Revenue Share</p>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden flex">
                <div
                  className="h-full bg-[#8bc34a]"
                  style={{ width: `${(shopifyRevenue / totalRevenue) * 100}%` }}
                />
                <div
                  className="h-full bg-[#e09c4a]"
                  style={{ width: `${(tiktokRevenue / totalRevenue) * 100}%` }}
                />
              </div>
            </div>
            <div className="flex justify-between mt-2 text-[11px] font-semibold">
              <span className="text-[#5a9e1a]">{Math.round((shopifyRevenue / totalRevenue) * 100)}% Shopify</span>
              <span className="text-[#c07830]">{Math.round((tiktokRevenue / totalRevenue) * 100)}% TikTok</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---- Conversion rate chart + CR card ---- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ConversionRateChart />
        </div>

        {/* Deferred TikTok alert performance */}
        <Suspense
          fallback={
            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm space-y-4 animate-pulse">
              {/* Header placeholder */}
              <div className="flex items-center justify-between mb-4">
                <div className="h-5 w-32 bg-gray-200/60 rounded" />
                <div className="h-5 w-5 bg-gray-200/40 rounded-full" />
              </div>
              
              {/* Progress bars placeholders */}
              <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="h-3 w-28 bg-gray-200/50 rounded" />
                      <div className="h-3 w-8 bg-gray-200/60 rounded" />
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full" />
                  </div>
                ))}
              </div>

              {/* Bottom stats grid placeholder */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                <div className="h-14 bg-gray-50 rounded-xl" />
                <div className="h-14 bg-gray-50 rounded-xl" />
              </div>
            </div>
          }
        >
          <Await promise={tiktok} fallback={<div className="h-64 rounded-2xl bg-gray-100 animate-pulse" />}>
            {(tikTokData: TikTokData) => <AlertPerformanceSummary tiktok={tikTokData} />}
          </Await>
        </Suspense>
      </div>

      {/* ---- Top products ---- */}
      <TopProductsTable products={products} />
    </div>
  )
}
