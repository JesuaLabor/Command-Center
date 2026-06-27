import { Link, useRouterState } from '@tanstack/react-router'
import {
  LayoutDashboard,
  ShoppingCart,
  TrendingUp,
  BarChart2,
  Package,
  User,
  Settings,
  LogOut,
} from 'lucide-react'
import { cn } from '#/lib/utils'

// ---- TikTok SVG icon (simple logo-style) ----
function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.5a8.16 8.16 0 004.77 1.52V7.57a4.85 4.85 0 01-1-.88z" />
    </svg>
  )
}

interface NavItem {
  label: string
  to: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
}

const managementNav: NavItem[] = [
  { label: 'Sales Overview', to: '/', icon: LayoutDashboard, exact: true },
  { label: 'Shopify Store', to: '/shopify', icon: ShoppingCart },
  { label: 'TikTok Shop', to: '/tiktok', icon: TikTokIcon },
  { label: 'Performance', to: '/performance', icon: TrendingUp },
  { label: 'Inventory', to: '/inventory', icon: Package },
]

const settingsNav: NavItem[] = [
  { label: 'Store Profile', to: '/profile', icon: User },
  { label: 'Preferences', to: '/preferences', icon: Settings },
]

function NavLink({ item }: { item: NavItem }) {
  const routerState = useRouterState()
  const pathname = routerState.location.pathname
  const isActive = item.exact ? pathname === item.to : pathname.startsWith(item.to)
  const Icon = item.icon

  return (
    <Link
      to={item.to}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
        isActive
          ? 'bg-[#8bc34a] text-[#1c1f1c] shadow-sm'
          : 'text-[#5a6458] dark:text-[#9ca89a] hover:bg-black/5 dark:hover:bg-white/8 hover:text-gray-900 dark:hover:text-white',
      )}
    >
      <Icon className="h-4.5 w-4.5 shrink-0" />
      {item.label}
    </Link>
  )
}

export function Sidebar() {
  return (
    <aside className="cc-sidebar">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-black/5 dark:border-white/6">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#8bc34a]/20 border border-[#8bc34a]/30">
          <LayoutDashboard className="h-4.5 w-4.5 text-[#8bc34a]" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">Command</p>
          <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">Center</p>
        </div>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Management */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-[#7a8578] dark:text-[#5a6458]">
            Management
          </p>
          <div className="space-y-0.5">
            {managementNav.map((item) => (
              <NavLink key={item.to} item={item} />
            ))}
          </div>
        </div>

        {/* Settings */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-[#7a8578] dark:text-[#5a6458]">
            Settings
          </p>
          <div className="space-y-0.5">
            {settingsNav.map((item) => (
              <NavLink key={item.to} item={item} />
            ))}
          </div>
        </div>
      </nav>

      {/* User footer */}
      <div className="border-t border-black/5 dark:border-white/6 px-3 py-4">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-[#8bc34a] to-[#5a9e1a] flex items-center justify-center text-xs font-bold text-white">
            AU
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">Admin User</p>
            <p className="text-[10px] text-gray-500 dark:text-[#5a6458] truncate">Main Store</p>
          </div>
          <button
            className="text-gray-500 hover:text-gray-950 dark:text-[#5a6458] dark:hover:text-white transition-colors"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
