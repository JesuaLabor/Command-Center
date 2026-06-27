import React from 'react'
import { RefreshCw } from 'lucide-react'
import type { ShopifyData } from '#/lib/types'
import type { TikTokData } from '#/lib/types'

// ---- Mini bar chart sparkline ----
function MiniBarChart({
  color,
  bars = [40, 65, 50, 80, 60, 90, 75],
}: {
  color: string
  bars?: number[]
}) {
  return (
    <div className="flex items-end gap-0.5 h-8 w-12 animate-fade-in-up">
      {bars.map((h, i) => (
        <div
          key={i}
          className="flex-1 rounded-sm opacity-90 transition-all"
          style={{ height: `${h}%`, background: color }}
        />
      ))}
    </div>
  )
}

interface StatTileProps {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
  change: React.ReactNode
  positive: boolean
  chartColor: string
  chartBars?: number[]
}

function StatTile({
  icon,
  label,
  value,
  change,
  positive,
  chartColor,
  chartBars,
}: StatTileProps) {
  const isPlain = typeof change === 'string' || typeof change === 'number'

  return (
    <div className="relative flex flex-col justify-between rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/70 dark:bg-white/8 p-4 backdrop-blur-sm hover:bg-white/90 dark:hover:bg-white/12 shadow-sm dark:shadow-none transition-all duration-200 min-w-0 animate-fade-in-up">
      {/* Change badge */}
      {change && (
        <div className="absolute right-3 top-3">
          {isPlain ? (
            <div
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                positive ? 'bg-[#8bc34a]/20 text-[#8bc34a]' : 'bg-red-400/10 dark:bg-red-400/20 text-red-600 dark:text-red-400'
              }`}
            >
              {change}
            </div>
          ) : (
            change
          )}
        </div>
      )}

      {/* Icon + Label */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-gray-500 dark:text-white/60">{icon}</span>
        <span className="text-xs font-medium text-gray-500 dark:text-white/60 truncate">{label}</span>
      </div>

      {/* Value + chart */}
      <div className="flex items-end justify-between gap-2">
        <div className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight leading-none">
          {value}
        </div>
        <MiniBarChart color={chartColor} bars={chartBars} />
      </div>
    </div>
  )
}

// ---- Shopify cart icon ----
function ShopifyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M15.337 23.979l6.631-1.432S19.565 7.56 19.55 7.446c-.017-.114-.114-.19-.212-.19-.097 0-1.866-.033-1.866-.033s-1.24-1.208-1.37-1.34v18.096zm-1.402.302L8.004 23l-.86-4.08S5.608 18.595 5 18.595v-.017c-.61 0-2.136.34-2.136.34L1.5 23.02l4.5 1.26 7.935-.999zM8.55 7.22s-.846-.25-1.86-.25c-1.5 0-1.578.946-1.578 1.183 0 1.3 3.386 1.795 3.386 4.836 0 2.393-1.514 3.932-3.563 3.932-2.453 0-3.702-1.531-3.702-1.531l.656-2.166s1.287 1.106 2.376 1.106c.71 0 .997-.56.997-0.966 0-1.693-2.782-1.766-2.782-4.554 0-2.342 1.68-4.614 5.073-4.614 1.302 0 1.945.372 1.945.372L8.55 7.22zm5.273-3.918c0-.033-.017-.066-.05-.083C13.72 3.186 12.89 3 12.89 3c-.016 0-.016 0-.033 0-.016 0-.82.033-1.66.694-.017.016-.033.05-.033.066 0 .016 0 .033.017.05.016.016.644.397 1.06.91l.38 4.604c.017.016.017.033.033.033.017 0 .033 0 .05-.017l.927-.44c.1-.05.166-.148.166-.26V3.302z" />
    </svg>
  )
}

// ---- TikTok icon ----
function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.5a8.16 8.16 0 004.77 1.52V7.57a4.85 4.85 0 01-1-.88z" />
    </svg>
  )
}

// ---- Combined CR icon ----
function CRIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <path d="M14.31 8l5.74 9.94M9.69 8h11.48M7.38 12l5.74-9.94M9.69 16L3.95 6.06M14.31 16H2.83M16.62 12l-5.74 9.94" />
    </svg>
  )
}

// ---- Revenue icon ----
function RevenueIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
    </svg>
  )
}

interface SalesOverviewCardProps {
  shopify: ShopifyData
  tiktok?: TikTokData
  tiktokError?: Error | null
  onTikTokRetry?: () => void
}

export function SalesOverviewCard({
  shopify,
  tiktok,
  tiktokError,
  onTikTokRetry,
}: SalesOverviewCardProps) {
  const shopifySales = shopify.stats.totalValue
  const combinedCR = 4.2

  const fmtCurrency = (v: number) =>
    '$' + Math.round(v).toLocaleString('en-US')

  const isLoading = !tiktok && !tiktokError

  // 1. Total Revenue setup
  let totalRevenueValue: React.ReactNode = null
  let totalRevenueChange: React.ReactNode = null
  let totalRevenueBars = [35, 55, 45, 70, 55, 85, 65]
  let totalRevenueColor = "#8bc34a"

  if (isLoading) {
    totalRevenueValue = <div className="h-6 w-24 bg-black/10 dark:bg-white/20 animate-pulse rounded" />
    totalRevenueChange = <div className="h-3.5 w-10 bg-black/5 dark:bg-white/15 animate-pulse rounded-full" />
    totalRevenueBars = [15, 20, 25, 20, 15, 10, 15]
  } else if (tiktokError) {
    totalRevenueValue = fmtCurrency(shopifySales)
    totalRevenueChange = <span className="text-amber-700 dark:text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full text-[10px] select-none">Shopify Only</span>
    totalRevenueBars = [40, 60, 50, 75, 60, 80, 70]
  } else if (tiktok) {
    const tiktokSales = shopifySales * 0.635
    const totalRevenue = shopifySales + tiktokSales
    totalRevenueValue = fmtCurrency(totalRevenue)
    totalRevenueChange = "+12%"
  }

  // 2. TikTok Sales setup
  let tiktokSalesValue: React.ReactNode = null
  let tiktokSalesChange: React.ReactNode = null
  let tiktokSalesBars = [30, 50, 40, 65, 50, 90, 75]
  let tiktokSalesColor = "#e09c4a"
  let tiktokSalesPositive = true

  if (isLoading) {
    tiktokSalesValue = <div className="h-6 w-24 bg-black/10 dark:bg-white/20 animate-pulse rounded" />
    tiktokSalesChange = <div className="h-3.5 w-10 bg-black/5 dark:bg-white/15 animate-pulse rounded-full" />
    tiktokSalesBars = [15, 20, 25, 20, 15, 10, 15]
  } else if (tiktokError) {
    tiktokSalesValue = <span className="text-red-600 dark:text-red-400 text-xl font-bold select-none">Offline</span>
    tiktokSalesChange = onTikTokRetry ? (
      <button
        onClick={onTikTokRetry}
        className="flex items-center gap-1 hover:text-gray-900 dark:hover:text-white transition-colors bg-red-100 dark:bg-red-400/20 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-400/30 px-2.5 py-0.5 rounded-full text-[10px] cursor-pointer"
      >
        <RefreshCw className="h-2.5 w-2.5" /> Retry
      </button>
    ) : (
      'Offline'
    )
    tiktokSalesBars = [0, 0, 0, 0, 0, 0, 0]
    tiktokSalesPositive = false
  } else if (tiktok) {
    const tiktokSales = shopifySales * 0.635
    tiktokSalesValue = fmtCurrency(tiktokSales)
    tiktokSalesChange = "+15%"
  }

  // 3. Shopify Sales setup
  let shopifySalesValue: React.ReactNode = null
  let shopifySalesChange: React.ReactNode = null
  let shopifySalesBars = [40, 60, 50, 75, 60, 80, 70]
  let shopifySalesColor = "#5b9bd5"

  if (isLoading) {
    shopifySalesValue = <div className="h-6 w-24 bg-black/10 dark:bg-white/20 animate-pulse rounded" />
    shopifySalesChange = <div className="h-3.5 w-10 bg-black/5 dark:bg-white/15 animate-pulse rounded-full" />
    shopifySalesBars = [15, 20, 25, 20, 15, 10, 15]
  } else {
    shopifySalesValue = fmtCurrency(shopifySales)
    shopifySalesChange = "+8%"
  }

  // 4. Combined CR setup
  let combinedCRValue: React.ReactNode = null
  let combinedCRChange: React.ReactNode = null
  let combinedCRBars = [50, 55, 60, 55, 65, 70, 68]
  let combinedCRColor = "#a78bfa"

  if (isLoading) {
    combinedCRValue = <div className="h-6 w-24 bg-black/10 dark:bg-white/20 animate-pulse rounded" />
    combinedCRChange = <div className="h-3.5 w-10 bg-black/5 dark:bg-white/15 animate-pulse rounded-full" />
    combinedCRBars = [15, 20, 25, 20, 15, 10, 15]
  } else if (tiktokError) {
    combinedCRValue = `${combinedCR}%`
    combinedCRChange = <span className="text-amber-700 dark:text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full text-[10px] select-none">Shopify Only</span>
  } else if (tiktok) {
    combinedCRValue = `${combinedCR}%`
    combinedCRChange = "+0.5%"
  }

  return (
    <div
      className="rounded-2xl p-6 animate-fade-in-up bg-gradient-to-br from-[#edf2e8] via-[#e2ecd9] to-[#d2dec8] dark:from-[#2d3520] dark:via-[#1e2714] dark:to-[#141a0e] border border-[#d2dfc9] dark:border-white/10 transition-colors"
    >
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sales Overview</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-white/50">
          Monitor real-time sales performance across Shopify and TikTok Shop.
        </p>
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Total Revenue Tile */}
        <StatTile
          icon={<RevenueIcon className="h-4 w-4" />}
          label="Total Revenue"
          value={totalRevenueValue}
          change={totalRevenueChange}
          positive={true}
          chartColor={totalRevenueColor}
          chartBars={totalRevenueBars}
        />

        {/* Shopify Sales Tile */}
        <StatTile
          icon={<ShopifyIcon className="h-4 w-4" />}
          label="Shopify Sales"
          value={shopifySalesValue}
          change={shopifySalesChange}
          positive={true}
          chartColor={shopifySalesColor}
          chartBars={shopifySalesBars}
        />

        {/* TikTok Sales Tile */}
        <StatTile
          icon={<TikTokIcon className="h-4 w-4" />}
          label="TikTok Sales"
          value={tiktokSalesValue}
          change={tiktokSalesChange}
          positive={tiktokSalesPositive}
          chartColor={tiktokSalesColor}
          chartBars={tiktokSalesBars}
        />

        {/* Combined CR Tile */}
        <StatTile
          icon={<CRIcon className="h-4 w-4" />}
          label="Combined CR"
          value={combinedCRValue}
          change={combinedCRChange}
          positive={true}
          chartColor={combinedCRColor}
          chartBars={combinedCRBars}
        />
      </div>
    </div>
  )
}
