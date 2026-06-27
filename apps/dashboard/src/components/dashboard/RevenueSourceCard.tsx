import type { ShopifyData } from '#/lib/types'
import type { TikTokData } from '#/lib/types'

interface RevenueSourceCardProps {
  shopify?: ShopifyData
  tiktok?: TikTokData
  tiktokError?: Error | null
}

export function RevenueSourceCard({ shopify, tiktok, tiktokError }: RevenueSourceCardProps) {
  const isLoading = !tiktok && !tiktokError

  let shopifyPct = 61
  let tiktokPct = 39

  if (tiktokError) {
    shopifyPct = 100
    tiktokPct = 0
  } else if (isLoading) {
    shopifyPct = 61
    tiktokPct = 39
  }

  // SVG donut params
  const cx = 60
  const cy = 60
  const r = 46
  const strokeWidth = 14
  const circumference = 2 * Math.PI * r

  const shopifyDash = (shopifyPct / 100) * circumference
  const tiktokDash = (tiktokPct / 100) * circumference
  const gap = tiktokPct > 0 ? 3 : 0

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white dark:bg-[#1c1f1c] p-5 shadow-sm animate-fade-in-up transition-colors">
        <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100 mb-4">Revenue Source</h2>
        <div className="flex items-center gap-6">
          {/* Donut skeleton */}
          <div className="relative shrink-0 flex items-center justify-center h-[120px] w-[120px]">
            <div className="h-24 w-24 rounded-full border-[12px] border-gray-100 dark:border-slate-800 animate-pulse flex items-center justify-center">
              <div className="flex flex-col items-center">
                <div className="h-4 w-10 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-2.5 w-12 bg-gray-150 dark:bg-slate-850 rounded animate-pulse mt-1" />
              </div>
            </div>
          </div>
          {/* Legend skeleton */}
          <div className="flex flex-col gap-3 flex-1">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8bc34a] shrink-0" />
              <div className="h-4 w-20 bg-gray-150 dark:bg-slate-800 rounded animate-pulse" />
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-200 dark:bg-slate-700 shrink-0 animate-pulse" />
              <div className="h-4 w-24 bg-gray-150 dark:bg-slate-800 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white dark:bg-[#1c1f1c] p-5 shadow-sm animate-fade-in-up transition-colors">
      <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100 mb-4">Revenue Source</h2>

      <div className="flex items-center gap-6">
        {/* Donut chart */}
        <div className="relative shrink-0">
          <svg width="120" height="120" viewBox="0 0 120 120">
            {/* Background ring */}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              className="stroke-gray-100 dark:stroke-slate-800"
              strokeWidth={strokeWidth}
            />
            {/* TikTok segment (drawn first, starts at top) */}
            {tiktokPct > 0 && (
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="#5b9bd5"
                strokeWidth={strokeWidth}
                strokeDasharray={`${tiktokDash - gap} ${circumference - tiktokDash + gap}`}
                strokeDashoffset={circumference * 0.25}
                strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 0.6s ease' }}
              />
            )}
            {/* Shopify segment */}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="#8bc34a"
              strokeWidth={strokeWidth}
              strokeDasharray={`${shopifyDash - gap} ${circumference - shopifyDash + gap}`}
              strokeDashoffset={circumference * 0.25 - tiktokDash}
              strokeLinecap="round"
              style={{ transition: 'stroke-dasharray 0.6s ease' }}
            />
          </svg>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-xl font-bold text-gray-800 dark:text-gray-100 leading-none">100%</p>
            <p className="text-[9px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mt-0.5">
              Total Share
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#8bc34a] shrink-0" />
            <div>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Shopify</span>
              <span className="ml-1.5 text-sm font-bold text-gray-800 dark:text-gray-200">{shopifyPct}%</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${tiktokError ? 'bg-red-400' : 'bg-[#5b9bd5]'}`} />
            <div>
              <span className={`text-xs font-medium ${tiktokError ? 'text-gray-400 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`}>TikTok Shop</span>
              {tiktokError ? (
                <span className="ml-1.5 text-xs font-semibold text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/20 px-1.5 py-0.5 rounded select-none">Offline</span>
              ) : (
                <span className="ml-1.5 text-sm font-bold text-gray-800 dark:text-gray-200">{tiktokPct}%</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
