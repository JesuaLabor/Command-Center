import { cn } from '#/lib/utils'

interface SkeletonPanelProps {
  label?: string
  rows?: number
  className?: string
}

export function SkeletonPanel({
  label = 'Loading',
  rows = 5,
  className,
}: SkeletonPanelProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-700/50 bg-slate-800/40 p-5 backdrop-blur-sm',
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-700/60" />
          <div>
            <div className="h-4 w-32 animate-pulse rounded-md bg-slate-700/60" />
            <div className="mt-1.5 h-3 w-20 animate-pulse rounded-md bg-slate-700/40" />
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-slate-600" />
          <div className="h-3 w-16 animate-pulse rounded-md bg-slate-700/40" />
        </div>
      </div>

      {/* Stat cards skeleton */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-700/40 bg-slate-800/50 p-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                <div className="h-2.5 w-20 animate-pulse rounded-md bg-slate-700/60" />
                <div className="h-7 w-12 animate-pulse rounded-md bg-slate-700/60" />
              </div>
              <div className="h-9 w-9 animate-pulse rounded-lg bg-slate-700/40" />
            </div>
          </div>
        ))}
      </div>

      {/* Rows skeleton */}
      <div className="mt-4 space-y-1">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-lg px-3 py-3"
          >
            <div className="h-9 w-9 animate-pulse rounded-lg bg-slate-700/50" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="h-3.5 w-48 animate-pulse rounded-md bg-slate-700/60" />
                <div className="h-5 w-20 animate-pulse rounded-full bg-slate-700/40" />
              </div>
              <div className="h-2.5 w-32 animate-pulse rounded-md bg-slate-700/40" />
              <div className="h-1.5 w-full animate-pulse rounded-full bg-slate-700/40" />
            </div>
          </div>
        ))}
      </div>

      {/* Loading indicator */}
      <div className="mt-4 flex items-center justify-center gap-2 py-2">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-slate-500 animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
        <span className="text-xs text-slate-500">Fetching {label} data…</span>
      </div>
    </div>
  )
}
