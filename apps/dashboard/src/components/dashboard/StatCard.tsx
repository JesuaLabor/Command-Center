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
  default: 'border-slate-200 bg-white/70 dark:border-slate-700/50 dark:bg-slate-800/60 shadow-sm dark:shadow-none',
  success: 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-500/30 dark:bg-emerald-950/40 shadow-sm dark:shadow-none',
  warning: 'border-amber-200 bg-amber-50/50 dark:border-amber-500/30 dark:bg-amber-950/40 shadow-sm dark:shadow-none',
  danger: 'border-red-200 bg-red-50/50 dark:border-red-500/30 dark:bg-red-950/40 shadow-sm dark:shadow-none',
  info: 'border-blue-200 bg-blue-50/50 dark:border-blue-500/30 dark:bg-blue-950/40 shadow-sm dark:shadow-none',
}

const iconVariantStyles = {
  default: 'text-slate-500 bg-slate-100 dark:text-slate-400 dark:bg-slate-700/50',
  success: 'text-emerald-600 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/50',
  warning: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/50',
  danger: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/50',
  info: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/50',
}

const valueVariantStyles = {
  default: 'text-slate-900 dark:text-slate-100',
  success: 'text-emerald-700 dark:text-emerald-300',
  warning: 'text-amber-700 dark:text-amber-300',
  danger: 'text-red-700 dark:text-red-300',
  info: 'text-blue-700 dark:text-blue-300',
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
          <p className="text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400 uppercase">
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
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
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
