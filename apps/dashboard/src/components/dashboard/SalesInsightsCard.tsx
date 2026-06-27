import { TrendingUp, Zap, Package } from 'lucide-react'

import type { TikTokData } from '#/lib/types'

interface SalesInsightsCardProps {
  tiktok?: TikTokData
  tiktokError?: Error | null
}

export function SalesInsightsCard({ tiktok, tiktokError }: SalesInsightsCardProps) {
  const isLoading = !tiktok && !tiktokError

  // Shopify insight (always loaded)
  const shopifyInsight = (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#8bc34a]/12 dark:bg-[#8bc34a]/20">
        <TrendingUp className="h-3.5 w-3.5 text-[#8bc34a]" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-snug">
          <span className="font-semibold text-gray-900 dark:text-white">Shopify:</span> Revenue is up{' '}
          <span className="font-bold text-[#8bc34a]">12.5%</span> today compared to
          previous week average.
        </p>
      </div>
    </div>
  )

  // TikTok insight (depends on state)
  let tiktokInsight: React.ReactNode = null
  if (isLoading) {
    tiktokInsight = (
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse">
          <Zap className="h-3.5 w-3.5 text-gray-300 dark:text-gray-600 animate-pulse" />
        </div>
        <div className="flex-1 space-y-1.5 py-1">
          <div className="h-3.5 w-24 bg-gray-150 dark:bg-slate-700 rounded animate-pulse" />
          <div className="h-3 w-5/6 bg-gray-100 dark:bg-slate-800 rounded animate-pulse" />
        </div>
      </div>
    )
  } else if (tiktokError) {
    tiktokInsight = (
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/20">
          <Zap className="h-3.5 w-3.5 text-red-400 dark:text-red-500" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-snug">
            <span className="font-semibold text-gray-700 dark:text-gray-300">TikTok Shop:</span> Connection failed. Real-time insights are temporarily unavailable.
          </p>
        </div>
      </div>
    )
  } else {
    tiktokInsight = (
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#5b9bd5]/12 dark:bg-[#5b9bd5]/20">
          <Zap className="h-3.5 w-3.5 text-[#5b9bd5]" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-snug">
            <span className="font-semibold text-gray-900 dark:text-white">TikTok Shop:</span> Conversion rate
            hit <span className="font-bold text-[#5b9bd5]">5%</span> in the last hour during
            live event.
          </p>
        </div>
      </div>
    )
  }

  // Combined optimization insight (depends on state)
  let optimizationInsight: React.ReactNode = null
  if (isLoading) {
    optimizationInsight = (
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse">
          <Package className="h-3.5 w-3.5 text-gray-300 dark:text-gray-600 animate-pulse" />
        </div>
        <div className="flex-1 space-y-1.5 py-1">
          <div className="h-3.5 w-32 bg-gray-150 dark:bg-slate-700 rounded animate-pulse" />
          <div className="h-3 w-4/5 bg-gray-100 dark:bg-slate-800 rounded animate-pulse" />
        </div>
      </div>
    )
  } else if (tiktokError) {
    optimizationInsight = (
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
          <Package className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-snug">
            Optimizing for <span className="font-bold text-gray-900 dark:text-white">high-traffic products.</span> Trending SKUs data is currently limited to Shopify.
          </p>
        </div>
      </div>
    )
  } else {
    optimizationInsight = (
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
          <Package className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-snug">
            Optimizing for <span className="font-bold text-gray-900 dark:text-white">high-traffic products.</span> 4 SKUs are currently trending on both platforms.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white dark:bg-[#1c1f1c] p-5 shadow-sm animate-fade-in-up flex flex-col transition-colors">
      <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100 mb-4">Sales Insights</h2>

      <div className="flex flex-col gap-4">
        {shopifyInsight}
        {tiktokInsight}
        {optimizationInsight}
      </div>
    </div>
  )
}
