import { cn } from '#/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
}

const variantStyles = {
  default: 'border-slate-700/50 bg-slate-800/60',
  success: 'border-emerald-500/30 bg-emerald-950/40',
  warning: 'border-amber-500/30 bg-amber-950/40',
  danger: 'border-red-500/30 bg-red-950/40',
  info: 'border-blue-500/30 bg-blue-950/40',
}

const iconVariantStyles = {
  default: 'text-slate-400 bg-slate-700/50',
  success: 'text-emerald-400 bg-emerald-900/50',
  warning: 'text-amber-400 bg-amber-900/50',
  danger: 'text-red-400 bg-red-900/50',
  info: 'text-blue-400 bg-blue-900/50',
}

const valueVariantStyles = {
  default: 'text-slate-100',
  success: 'text-emerald-300',
  warning: 'text-amber-300',
  danger: 'text-red-300',
  info: 'text-blue-300',
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  variant = 'default',
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4 backdrop-blur-sm transition-all duration-200 hover:scale-[1.02]',
        variantStyles[variant],
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
            {title}
          </p>
          <p
            className={cn(
              'mt-1.5 text-2xl font-bold tabular-nums',
              valueVariantStyles[variant],
            )}
          >
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
            iconVariantStyles[variant],
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  )
}
