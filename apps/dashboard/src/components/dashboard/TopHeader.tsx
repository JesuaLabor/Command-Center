import { Search, Moon, Sun, Bell, Zap, AlertTriangle, Info, Check, RefreshCw, ExternalLink } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { useNotifications } from '../../context/NotificationContext'
import { useTheme } from '../../context/ThemeContext'
import { Link } from '@tanstack/react-router'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function TopHeader() {
  const { theme, setTheme } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'unread' | 'all'>('unread')
  const dropdownRef = useRef<HTMLDivElement>(null)

  const {
    alerts,
    isLoading,
    error,
    unreadCount,
    acknowledgeAlert,
    acknowledgeAll,
    refetch,
  } = useNotifications()

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const filteredAlerts = activeTab === 'unread'
    ? alerts.filter((a) => !a.acknowledged)
    : alerts

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-black/5 dark:border-white/5 bg-white/80 dark:bg-[#1c1f1c]/80 backdrop-blur-md px-6 transition-colors">
      {/* Search */}
      <div className="flex flex-1 max-w-md items-center gap-2.5 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/20 px-3.5 py-2 text-sm text-gray-400 focus-within:border-[#8bc34a]/60 focus-within:ring-2 focus-within:ring-[#8bc34a]/15 transition-all">
        <Search className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          placeholder="Search orders, platforms, customers..."
          className="flex-1 bg-transparent outline-none text-gray-700 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-600 text-sm"
        />
        <kbd className="hidden sm:flex items-center gap-1 rounded-md border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1f1c] px-1.5 py-0.5 text-[10px] font-medium text-gray-400 dark:text-gray-500 shadow-sm">
          <span className="text-xs">⌘</span>
          <span>+Space</span>
        </kbd>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <div className="flex items-center rounded-full border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-[#131513] p-0.5 transition-colors">
          <button
            onClick={() => setTheme('dark')}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${theme === 'dark' ? 'bg-[#8bc34a] text-white shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
            title="Dark mode"
          >
            <Moon className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setTheme('light')}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${theme === 'light' ? 'bg-[#8bc34a] text-white shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
            title="Light mode"
          >
            <Sun className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`relative flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 dark:border-white/10 transition-colors focus:outline-none ${
              isOpen ? 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200' : 'bg-white dark:bg-[#1c1f1c] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
            title="Notifications"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-sm">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isOpen && (
            <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl border border-black/5 dark:border-white/5 bg-white/95 dark:bg-[#1c1f1c]/95 backdrop-blur-md p-4 shadow-xl ring-1 ring-black/5 z-50 transition-all duration-200 ease-out origin-top-right">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-red-50 dark:bg-red-950/20 px-2 py-0.5 text-[9px] font-semibold text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={() => acknowledgeAll()}
                    className="text-[11px] font-semibold text-[#8bc34a] hover:text-[#5a9e1a] transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Tabs */}
              <div className="flex gap-1 mt-2.5 bg-gray-50 dark:bg-black/20 p-0.5 rounded-lg border border-gray-200/60 dark:border-white/10">
                <button
                  onClick={() => setActiveTab('unread')}
                  className={`flex-1 text-center py-1.5 text-xs font-semibold rounded-md transition-all ${
                    activeTab === 'unread'
                      ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 shadow-sm border border-black/5 dark:border-white/5'
                      : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-400'
                  }`}
                >
                  Unread
                </button>
                <button
                  onClick={() => setActiveTab('all')}
                  className={`flex-1 text-center py-1.5 text-xs font-semibold rounded-md transition-all ${
                    activeTab === 'all'
                      ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 shadow-sm border border-black/5 dark:border-white/5'
                      : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-400'
                  }`}
                >
                  All Alerts
                </button>
              </div>

              {/* Alerts list */}
              <div className="mt-3 max-h-[280px] overflow-y-auto pr-1 space-y-2 cc-scrollbar">
                {isLoading ? (
                  <div className="py-8 text-center space-y-2">
                    <RefreshCw className="h-5 w-5 text-gray-300 animate-spin mx-auto" />
                    <p className="text-xs text-gray-400">Loading alerts...</p>
                  </div>
                ) : error ? (
                  <div className="py-6 text-center space-y-3">
                    <AlertTriangle className="h-6 w-6 text-amber-500 mx-auto" />
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium px-2 leading-relaxed">
                      {error.message || 'Failed to sync notifications'}
                    </p>
                    <button
                      onClick={() => refetch()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#8bc34a]/10 hover:bg-[#8bc34a]/20 px-3 py-1.5 text-xs font-semibold text-[#8bc34a] transition-all"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Retry
                    </button>
                  </div>
                ) : filteredAlerts.length === 0 ? (
                  <div className="py-8 text-center space-y-1.5">
                    <Bell className="h-6 w-6 text-gray-300 dark:text-gray-600 mx-auto" />
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">All caught up!</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">No new alerts to review.</p>
                  </div>
                ) : (
                  filteredAlerts.map((alert) => {
                    let iconColor = 'text-blue-500'
                    let iconBg = 'bg-blue-50 dark:bg-blue-950/20'
                    let borderColor = 'border-blue-100 dark:border-blue-900/30'
                    let Icon = Info

                    if (alert.severity === 'critical') {
                      iconColor = 'text-red-500'
                      iconBg = 'bg-red-50 dark:bg-red-950/20'
                      borderColor = 'border-red-100 dark:border-red-900/30'
                      Icon = Zap
                    } else if (alert.severity === 'warning') {
                      iconColor = 'text-amber-500'
                      iconBg = 'bg-amber-50 dark:bg-amber-950/20'
                      borderColor = 'border-amber-100 dark:border-amber-900/30'
                      Icon = AlertTriangle
                    }

                    return (
                      <div
                        key={alert.id}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-all duration-200 ${
                          alert.acknowledged
                            ? 'bg-white dark:bg-[#1c1f1c] border-gray-100 dark:border-white/5 opacity-60'
                            : `bg-gray-50/50 dark:bg-black/20 ${borderColor} hover:bg-gray-50 dark:hover:bg-black/40`
                        }`}
                      >
                        {/* Severity Icon */}
                        <div className={`p-1.5 rounded-lg shrink-0 ${iconBg} relative`}>
                          <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
                          {alert.severity === 'critical' && !alert.acknowledged && (
                            <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                            </span>
                          )}
                        </div>

                        {/* Content */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                              {alert.type.replace('_', ' ')}
                            </span>
                            <span className="text-[9px] text-gray-400 dark:text-gray-500 shrink-0">
                              {timeAgo(alert.createdAt)}
                            </span>
                          </div>
                          <p className="text-xs text-gray-700 dark:text-gray-300 font-semibold leading-relaxed mt-0.5 break-words">
                            {alert.message}
                          </p>
                        </div>

                        {/* Action checkmark */}
                        {!alert.acknowledged && (
                          <button
                            onClick={() => acknowledgeAlert(alert.id)}
                            title="Mark as read"
                            className="p-1 rounded-md text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/20 transition-colors shrink-0 mt-0.5"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )
                  })
                )}
              </div>

              {/* Footer */}
              <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-white/5 flex items-center justify-center">
                <Link
                  to="/tiktok"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-400 dark:text-gray-500 hover:text-[#8bc34a] transition-all"
                >
                  Open TikTok Shop alerts
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-gray-200 dark:bg-white/10" />

        {/* User */}
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#8bc34a] to-[#5a9e1a] flex items-center justify-center text-xs font-bold text-white overflow-hidden border-2 border-white dark:border-[#1c1f1c] shadow-sm">
            AU
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">Admin</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">@store_admin</p>
          </div>
          <svg className="h-4 w-4 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </header>
  )
}

