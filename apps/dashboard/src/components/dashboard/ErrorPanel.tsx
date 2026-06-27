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
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground p-8 animate-fade-in-up">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-200 dark:border-red-950/20 bg-red-50 dark:bg-red-950/30">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1f1c] px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 shadow-sm transition-all hover:bg-gray-50 dark:hover:bg-[#2a2e2a] hover:border-gray-300 dark:hover:border-white/20 active:scale-95 cursor-pointer"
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
        'rounded-2xl border border-red-100 dark:border-red-950/20 bg-red-50/50 dark:bg-red-950/10 p-5 shadow-sm animate-fade-in-up',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-200 dark:border-red-950/30 bg-red-100/50 dark:bg-red-950/20">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-500" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-red-800 dark:text-red-400">{title}</h3>
          <p className="mt-1 text-sm text-red-600/80 dark:text-red-450/85">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-950/30 bg-white dark:bg-[#1c1f1c] px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-400 shadow-sm transition-all hover:bg-red-50 dark:hover:bg-red-950/20 hover:border-red-300 dark:hover:border-red-900/30 active:scale-95 cursor-pointer"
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
