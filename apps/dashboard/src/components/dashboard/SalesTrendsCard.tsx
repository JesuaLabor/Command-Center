import type { TikTokData } from '#/lib/types'

interface SalesTrendsCardProps {
  tiktok?: TikTokData
  tiktokError?: Error | null
  isLoading?: boolean
}

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function SalesTrendsCard({ tiktok, tiktokError, isLoading: isLoadingProp }: SalesTrendsCardProps) {
  const isLoading = isLoadingProp ?? (!tiktok && !tiktokError)

  // Mock trend data
  const shopifyBars = [55, 72, 60, 88, 65, 95, 78]
  let tiktokBars = [30, 48, 38, 55, 45, 70, 58]

  if (tiktokError || isLoading) {
    tiktokBars = [0, 0, 0, 0, 0, 0, 0]
  }

  const maxVal = Math.max(
    ...shopifyBars.map((shopVal, idx) => shopVal + tiktokBars[idx])
  )

  return (
    <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white dark:bg-[#1c1f1c] p-5 shadow-sm animate-fade-in-up flex flex-col transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Sales Trends</h2>
        <span className="rounded-full border border-gray-200 dark:border-white/10 px-2.5 py-0.5 text-xs font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-[#2a2e2a]">
          Last 7 Days
        </span>
      </div>

      {/* Chart */}
      <div className="flex-1 flex flex-col justify-end">
        {isLoading ? (
          <div className="flex items-end justify-between gap-1.5 h-32 animate-pulse">
            {[45, 65, 55, 80, 60, 95, 75].map((height, i) => (
              <div key={i} className="flex flex-1 flex-col items-center">
                <div
                  className="w-full rounded-t-sm bg-gray-200 dark:bg-slate-800"
                  style={{
                    height: `${height}%`,
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-end justify-between gap-1.5 h-32 animate-fade-in-up">
            {days.map((day, i) => (
              <div key={day} className="flex flex-1 flex-col items-center gap-0.5">
                {/* Stacked bars */}
                <div className="flex flex-col-reverse items-center gap-0.5 w-full">
                  {/* TikTok bar */}
                  {tiktokError ? null : (
                    <div
                      className="w-full rounded-t-sm transition-all duration-500"
                      style={{
                        height: `${(tiktokBars[i] / maxVal) * 96}px`,
                        background: '#e09c4a',
                        opacity: 0.85,
                      }}
                    />
                  )}
                  {/* Shopify bar */}
                  <div
                    className="w-full rounded-t-sm transition-all duration-500"
                    style={{
                      height: `${(shopifyBars[i] / maxVal) * 96}px`,
                      background: '#8bc34a',
                      opacity: 0.9,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Day labels */}
        <div className="flex justify-between mt-2 px-0.5">
          {days.map((day) => (
            <span key={day} className="flex-1 text-center text-[10px] font-medium text-gray-400 dark:text-gray-500">
              {day}
            </span>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100 dark:border-white/5">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-sm bg-[#8bc34a]" />
          <span className="text-[10px] text-gray-500 dark:text-gray-400">Shopify</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-4 rounded-sm ${tiktokError ? 'bg-red-400' : 'bg-[#e09c4a]'}`} />
          {isLoading ? (
            <span className="h-3.5 w-16 bg-gray-100 dark:bg-slate-800 rounded animate-pulse" />
          ) : tiktokError ? (
            <span className="text-[10px] text-red-500 dark:text-red-400 font-semibold bg-red-50 dark:bg-red-950/20 px-1.5 py-0.5 rounded select-none">TikTok Offline</span>
          ) : (
            <span className="text-[10px] text-gray-500 dark:text-gray-400">TikTok</span>
          )}
        </div>
      </div>
    </div>
  )
}
