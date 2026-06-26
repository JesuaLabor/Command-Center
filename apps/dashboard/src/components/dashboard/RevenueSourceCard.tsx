import type { ShopifyData } from '#/lib/types'
import type { TikTokData } from '#/lib/types'

interface RevenueSourceCardProps {
  shopify?: ShopifyData
  tiktok?: TikTokData
}

export function RevenueSourceCard({ shopify }: RevenueSourceCardProps) {
  // Shopify ~61%, TikTok ~39% based on design
  const shopifyPct = 61
  const tiktokPct = 39

  // SVG donut params
  const cx = 60
  const cy = 60
  const r = 46
  const strokeWidth = 14
  const circumference = 2 * Math.PI * r

  const shopifyDash = (shopifyPct / 100) * circumference
  const tiktokDash = (tiktokPct / 100) * circumference
  const gap = 3

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm animate-fade-in-up">
      <h2 className="text-base font-semibold text-gray-800 mb-4">Revenue Source</h2>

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
              stroke="#f3f4f6"
              strokeWidth={strokeWidth}
            />
            {/* TikTok segment (drawn first, starts at top) */}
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
            <p className="text-xl font-bold text-gray-800 leading-none">100%</p>
            <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider mt-0.5">
              Total Share
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#8bc34a] shrink-0" />
            <div>
              <span className="text-xs font-medium text-gray-600">Shopify</span>
              <span className="ml-1.5 text-sm font-bold text-gray-800">{shopifyPct}%</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#5b9bd5] shrink-0" />
            <div>
              <span className="text-xs font-medium text-gray-600">TikTok Shop</span>
              <span className="ml-1.5 text-sm font-bold text-gray-800">{tiktokPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
