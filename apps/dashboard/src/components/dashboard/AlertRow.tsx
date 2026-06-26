import { cn } from '#/lib/utils'
import type { AlertSeverity, TikTokAlert } from '#/lib/types'
import { AlertTriangle, Info, Zap } from 'lucide-react'

const severityConfig: Record<
  AlertSeverity,
  {
    icon: React.ComponentType<{ className?: string }>
    iconStyle: string
    border: string
    bg: string
    label: string
    pulse: boolean
  }
> = {
  critical: {
    icon: Zap,
    iconStyle: 'text-red-400',
    border: 'border-red-500/40',
    bg: 'bg-red-950/30',
    label: 'Critical',
    pulse: true,
  },
  warning: {
    icon: AlertTriangle,
    iconStyle: 'text-amber-400',
    border: 'border-amber-500/30',
    bg: 'bg-amber-950/20',
    label: 'Warning',
    pulse: false,
  },
  info: {
    icon: Info,
    iconStyle: 'text-blue-400',
    border: 'border-blue-500/20',
    bg: 'bg-blue-950/10',
    label: 'Info',
    pulse: false,
  },
}

const typeLabels: Record<TikTokAlert['type'], string> = {
  inventory_sync: 'Inventory Sync',
  price_mismatch: 'Price Mismatch',
  low_stock: 'Low Stock',
  fulfillment_delay: 'Fulfillment Delay',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function AlertRow({ alert }: { alert: TikTokAlert }) {
  const config = severityConfig[alert.severity]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'rounded-lg border p-3.5 transition-all duration-200',
        config.border,
        config.bg,
        alert.acknowledged && 'opacity-60',
      )}
    >
      <div className="flex items-start gap-3">
        {/* Severity icon */}
        <div className="relative mt-0.5 shrink-0">
          <Icon className={cn('h-4 w-4', config.iconStyle)} />
          {config.pulse && !alert.acknowledged && (
            <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
            </span>
          )}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
              {config.label}
            </span>
            <span className="rounded bg-slate-700/70 px-1.5 py-0.5 text-xs text-slate-400">
              {typeLabels[alert.type]}
            </span>
            {alert.acknowledged && (
              <span className="rounded bg-slate-700/40 px-1.5 py-0.5 text-xs text-slate-500">
                Acknowledged
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-slate-200">{alert.message}</p>
          <p className="mt-1 text-xs text-slate-400">
            <span className="font-medium text-slate-300">Action: </span>
            {alert.suggestedAction}
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-xs text-slate-500">{alert.productName}</span>
            <span className="text-slate-700">·</span>
            <span className="text-xs text-slate-500">
              {timeAgo(alert.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
