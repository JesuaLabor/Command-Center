// 7-day sales trend bar chart card

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Mock trend data — in a full implementation these would come from the API
const shopifyBars = [55, 72, 60, 88, 65, 95, 78]
const tiktokBars  = [30, 48, 38, 55, 45, 70, 58]

const maxVal = Math.max(...shopifyBars, ...tiktokBars)

export function SalesTrendsCard() {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm animate-fade-in-up flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-800">Sales Trends</h2>
        <span className="rounded-full border border-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-500">
          Last 7 Days
        </span>
      </div>

      {/* Chart */}
      <div className="flex-1 flex flex-col justify-end">
        <div className="flex items-end justify-between gap-1.5 h-32">
          {days.map((day, i) => (
            <div key={day} className="flex flex-1 flex-col items-center gap-0.5">
              {/* Stacked bars */}
              <div className="flex flex-col-reverse items-center gap-0.5 w-full">
                {/* TikTok bar */}
                <div
                  className="w-full rounded-t-sm transition-all duration-500"
                  style={{
                    height: `${(tiktokBars[i] / maxVal) * 96}px`,
                    background: '#e09c4a',
                    opacity: 0.85,
                  }}
                />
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

        {/* Day labels */}
        <div className="flex justify-between mt-2 px-0.5">
          {days.map((day) => (
            <span key={day} className="flex-1 text-center text-[10px] font-medium text-gray-400">
              {day}
            </span>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-sm bg-[#8bc34a]" />
          <span className="text-[10px] text-gray-500">Shopify</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-sm bg-[#e09c4a]" />
          <span className="text-[10px] text-gray-500">TikTok</span>
        </div>
      </div>
    </div>
  )
}
