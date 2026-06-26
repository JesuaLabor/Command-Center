import { Search, Moon, Sun, Bell } from 'lucide-react'
import { useState } from 'react'

export function TopHeader() {
  const [isDark, setIsDark] = useState(false)

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-black/5 bg-white/80 backdrop-blur-md px-6">
      {/* Search */}
      <div className="flex flex-1 max-w-md items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm text-gray-400 focus-within:border-[#8bc34a]/60 focus-within:ring-2 focus-within:ring-[#8bc34a]/15 transition-all">
        <Search className="h-4 w-4 shrink-0 text-gray-400" />
        <input
          type="text"
          placeholder="Search orders, platforms, customers..."
          className="flex-1 bg-transparent outline-none text-gray-700 placeholder:text-gray-400 text-sm"
        />
        <kbd className="hidden sm:flex items-center gap-1 rounded-md border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-gray-400 shadow-sm">
          <span className="text-xs">⌘</span>
          <span>+Space</span>
        </kbd>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <div className="flex items-center rounded-full border border-gray-200 bg-gray-100 p-0.5">
          <button
            onClick={() => setIsDark(false)}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${!isDark ? 'bg-[#8bc34a] text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            title="Light mode"
          >
            <Moon className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setIsDark(true)}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${isDark ? 'bg-[#8bc34a] text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            title="Dark mode"
          >
            <Sun className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Notifications */}
        <button className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 transition-colors">
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
            3
          </span>
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-gray-200" />

        {/* User */}
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#8bc34a] to-[#5a9e1a] flex items-center justify-center text-xs font-bold text-white overflow-hidden border-2 border-white shadow-sm">
            AU
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-semibold text-gray-800">Admin</p>
            <p className="text-[10px] text-gray-400">@store_admin</p>
          </div>
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </header>
  )
}
