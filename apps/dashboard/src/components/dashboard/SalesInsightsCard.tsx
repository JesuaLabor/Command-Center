import { TrendingUp, Zap, Package } from 'lucide-react'

interface Insight {
  icon: React.ReactNode
  iconBg: string
  content: React.ReactNode
}

const insights: Insight[] = [
  {
    icon: <TrendingUp className="h-3.5 w-3.5 text-[#8bc34a]" />,
    iconBg: 'bg-[#8bc34a]/12',
    content: (
      <p className="text-sm text-gray-700 leading-snug">
        <span className="font-semibold text-gray-900">Shopify:</span> Revenue is up{' '}
        <span className="font-bold text-[#8bc34a]">12.5%</span> today compared to
        previous week average.
      </p>
    ),
  },
  {
    icon: <Zap className="h-3.5 w-3.5 text-[#5b9bd5]" />,
    iconBg: 'bg-[#5b9bd5]/12',
    content: (
      <p className="text-sm text-gray-700 leading-snug">
        <span className="font-semibold text-gray-900">TikTok Shop:</span> Conversion rate
        hit <span className="font-bold text-[#5b9bd5]">5%</span> in the last hour during
        live event.
      </p>
    ),
  },
  {
    icon: <Package className="h-3.5 w-3.5 text-gray-500" />,
    iconBg: 'bg-gray-100',
    content: (
      <p className="text-sm text-gray-700 leading-snug">
        Optimizing for{' '}
        <span className="font-bold text-gray-900">high-traffic products.</span> 4 SKUs are
        currently trending on both platforms.
      </p>
    ),
  },
]

export function SalesInsightsCard() {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm animate-fade-in-up flex flex-col">
      <h2 className="text-base font-semibold text-gray-800 mb-4">Sales Insights</h2>

      <div className="flex flex-col gap-4">
        {insights.map((insight, i) => (
          <div key={i} className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${insight.iconBg}`}
            >
              {insight.icon}
            </div>
            <div className="flex-1">{insight.content}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
