import { cn } from '#/lib/utils'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface ErrorPanelProps {
  /** The title shown in the error panel header */
  title?: string
  /** The error message to display */
  message?: string
  /** If true, shows a full-page error rather than an inline panel */
  fullPage?: boolean
  /** Optional retry handler */
  onRetry?: () => void
  className?: string
}

export function ErrorPanel({
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  fullPage = false,
  onRetry,
  className,
}: ErrorPanelProps) {
  if (fullPage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-8">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-red-950/40">
            <AlertCircle className="h-8 w-8 text-red-400" />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-slate-100">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-950/40 px-5 py-2.5 text-sm font-medium text-red-300 transition-all hover:bg-red-950/60 hover:border-red-400/50 active:scale-95"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-red-500/30 bg-red-950/20 p-5 backdrop-blur-sm',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/30 bg-red-950/50">
          <AlertCircle className="h-5 w-5 text-red-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-red-300">{title}</h3>
          <p className="mt-1 text-sm text-slate-400">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-950/40 px-3 py-1.5 text-xs font-medium text-red-300 transition-all hover:bg-red-950/60 hover:border-red-400/50 active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
