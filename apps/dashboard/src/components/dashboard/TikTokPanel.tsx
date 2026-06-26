import { cn } from '#/lib/utils'
import type { TikTokData } from '#/lib/types'
import { StatCard } from './StatCard'
import { AlertRow } from './AlertRow'
import {
  Bell,
  Zap,
  AlertTriangle,
  Info,
  BellOff,
} from 'lucide-react'

interface TikTokPanelProps {
  data: TikTokData
  className?: string
}

export function TikTokPanel({ data, className }: TikTokPanelProps) {
  const { stats, alerts } = data

  // Sort: unacknowledged first, then by severity
  const severityOrder = { critical: 0, warning: 1, info: 2 }
  const sorted = [...alerts].sort((a, b) => {
    if (a.acknowledged !== b.acknowledged)
      return a.acknowledged ? 1 : -1
    return severityOrder[a.severity] - severityOrder[b.severity]
  })

  return (
    <section
      className={cn(
        'rounded-xl border border-slate-700/50 bg-slate-800/40 backdrop-blur-sm',
        className,
      )}
    >
      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-slate-700/50 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-pink-900/50 border border-pink-500/30">
            <Bell className="h-4.5 w-4.5 text-pink-400" />
            {stats.unacknowledged > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {stats.unacknowledged}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              TikTok Alerts
            </h2>
            <p className="text-xs text-slate-500">
              {stats.unacknowledged} unacknowledged · {alerts.length} total
            </p>
          </div>
        </div>
        {stats.critical > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-1.5 w-1.5 animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
            </span>
            <span className="text-xs text-red-400">
              {stats.critical} critical
            </span>
          </div>
        )}
      </div>

      <div className="p-5 space-y-5">
        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            title="Critical"
            value={stats.critical}
            subtitle="Immediate action"
            icon={<Zap className="h-5 w-5" />}
            variant="danger"
          />
          <StatCard
            title="Warnings"
            value={stats.warning}
            subtitle="Review needed"
            icon={<AlertTriangle className="h-5 w-5" />}
            variant="warning"
          />
          <StatCard
            title="Info"
            value={stats.info}
            subtitle="For awareness"
            icon={<Info className="h-5 w-5" />}
            variant="info"
          />
          <StatCard
            title="Unacknowledged"
            value={stats.unacknowledged}
            subtitle={`of ${stats.totalAlerts} total`}
            icon={<BellOff className="h-5 w-5" />}
            variant={stats.unacknowledged > 0 ? 'warning' : 'default'}
          />
        </div>

        {/* Alert list */}
        <div>
          <h3 className="mb-2 text-xs font-medium tracking-wider text-slate-500 uppercase px-0.5">
            Alerts
          </h3>
          <div className="space-y-2">
            {sorted.map((alert) => (
              <AlertRow key={alert.id} alert={alert} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
