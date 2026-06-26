import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import {
  Palette,
  Bell,
  LayoutDashboard,
  Database,
  Monitor,
  CheckCircle2,
  Save,
  RotateCcw,
  Sun,
  Moon,
  Laptop,
  AlignJustify,
  AlignCenter,
  Columns3,
  RefreshCw,
  Download,
  Mail,
  Smartphone,
  Volume2,
  Clock,
  Hash,
  Calendar,
  Globe,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export const Route = createFileRoute('/preferences')({
  component: PreferencesPage,
})

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Prefs {
  // Appearance
  theme: 'light' | 'dark' | 'system'
  accentColor: string
  density: 'comfortable' | 'compact' | 'spacious'
  sidebarCollapsed: boolean
  animationsEnabled: boolean

  // Notifications
  emailAlerts: boolean
  pushAlerts: boolean
  soundAlerts: boolean
  criticalOnly: boolean
  alertFrequency: 'realtime' | 'hourly' | 'daily'

  // Dashboard
  defaultPage: string
  showRevenue: boolean
  showCharts: boolean
  showTransactions: boolean
  cardsLayout: 'grid' | 'list'
  refreshInterval: number

  // Data & Display
  dateFormat: string
  numberFormat: string
  currency: string
  timezone: string
  dataRetention: string
  autoExport: boolean
}

const defaultPrefs: Prefs = {
  theme: 'light',
  accentColor: '#8bc34a',
  density: 'comfortable',
  sidebarCollapsed: false,
  animationsEnabled: true,
  emailAlerts: true,
  pushAlerts: true,
  soundAlerts: false,
  criticalOnly: false,
  alertFrequency: 'realtime',
  defaultPage: 'Sales Overview',
  showRevenue: true,
  showCharts: true,
  showTransactions: true,
  cardsLayout: 'grid',
  refreshInterval: 30,
  dateFormat: 'MM-DD-YYYY',
  numberFormat: '1,000.00',
  currency: 'USD',
  timezone: 'Asia/Manila',
  dataRetention: '90 days',
  autoExport: false,
}

const accentColors = [
  { value: '#8bc34a', label: 'Lime Green' },
  { value: '#5b9bd5', label: 'Sky Blue' },
  { value: '#e09c4a', label: 'Amber' },
  { value: '#a78bfa', label: 'Violet' },
  { value: '#f472b6', label: 'Pink' },
  { value: '#34d399', label: 'Emerald' },
]

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

function SectionCard({
  title, subtitle, icon, children,
}: {
  title: string; subtitle: string; icon: React.ReactNode; children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
          {icon}
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
          <p className="text-[11px] text-gray-400">{subtitle}</p>
        </div>
      </div>
      <div className="px-6 py-5 space-y-5">{children}</div>
    </div>
  )
}

function ToggleRow({
  label, desc, value, onChange, disabled,
}: {
  label: string; desc?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean
}) {
  return (
    <div className={cn('flex items-center justify-between gap-4', disabled && 'opacity-50 pointer-events-none')}>
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-700">{label}</p>
        {desc && <p className="text-[11px] text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200',
          value ? 'bg-[#8bc34a]' : 'bg-gray-200',
        )}
        role="switch"
        aria-checked={value}
      >
        <div className={cn(
          'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all duration-200',
          value ? 'left-[18px]' : 'left-0.5',
        )} />
      </button>
    </div>
  )
}

function SelectRow({
  label, desc, value, onChange, options,
}: {
  label: string; desc?: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-700">{label}</p>
        {desc && <p className="text-[11px] text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="shrink-0 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 outline-none cursor-pointer focus:border-[#8bc34a]/60 focus:ring-2 focus:ring-[#8bc34a]/15 transition-all"
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function Divider() {
  return <div className="h-px bg-gray-100 -mx-6" />
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

function PreferencesPage() {
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs)
  const [saved, setSaved] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  function set<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    setPrefs((p) => ({ ...p, [key]: value }))
    setHasChanges(true)
  }

  function handleSave() {
    setSaved(true)
    setHasChanges(false)
    setTimeout(() => setSaved(false), 3000)
  }

  function handleReset() {
    setPrefs(defaultPrefs)
    setHasChanges(false)
  }

  return (
    <div className="space-y-5 max-w-[900px]">

      {/* ---- Page header ---- */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Preferences</h1>
          <p className="mt-1 text-sm text-gray-500">Customize your dashboard experience</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1.5 rounded-full border border-[#8bc34a]/30 bg-[#8bc34a]/10 px-3 py-1.5 text-xs font-semibold text-[#5a9e1a] animate-fade-in-up">
              <CheckCircle2 className="h-3.5 w-3.5" /> Preferences saved!
            </span>
          )}
          {hasChanges && !saved && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-50 shadow-sm transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          )}
          <button
            onClick={handleSave}
            className={cn(
              'flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold shadow-sm transition-all',
              hasChanges
                ? 'bg-[#8bc34a] text-white hover:bg-[#7aad3a]'
                : 'bg-gray-100 text-gray-400 cursor-default',
            )}
            disabled={!hasChanges}
          >
            <Save className="h-3.5 w-3.5" /> Save Preferences
          </button>
        </div>
      </div>

      {/* ---- Appearance ---- */}
      <SectionCard title="Appearance" subtitle="Visual theme and layout density" icon={<Palette className="h-4 w-4" />}>

        {/* Theme */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">Theme</p>
          <div className="grid grid-cols-3 gap-3">
            {([
              { value: 'light',  label: 'Light',  icon: <Sun className="h-5 w-5" /> },
              { value: 'dark',   label: 'Dark',   icon: <Moon className="h-5 w-5" /> },
              { value: 'system', label: 'System', icon: <Laptop className="h-5 w-5" /> },
            ] as const).map(({ value, label, icon }) => (
              <button
                key={value}
                onClick={() => set('theme', value)}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-all',
                  prefs.theme === value
                    ? 'border-[#8bc34a] bg-[#8bc34a]/8 shadow-sm'
                    : 'border-gray-100 bg-gray-50 hover:border-gray-200 hover:bg-white',
                )}
              >
                <span className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl',
                  prefs.theme === value ? 'bg-[#8bc34a]/15 text-[#5a9e1a]' : 'bg-gray-100 text-gray-500',
                )}>
                  {icon}
                </span>
                <span className={cn('text-xs font-semibold', prefs.theme === value ? 'text-[#5a9e1a]' : 'text-gray-600')}>
                  {label}
                </span>
                {prefs.theme === value && (
                  <span className="flex h-1.5 w-1.5 rounded-full bg-[#8bc34a]" />
                )}
              </button>
            ))}
          </div>
        </div>

        <Divider />

        {/* Accent color */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">Accent Color</p>
          <div className="flex items-center gap-3 flex-wrap">
            {accentColors.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => set('accentColor', value)}
                title={label}
                className={cn(
                  'relative h-8 w-8 rounded-full border-2 transition-all hover:scale-110',
                  prefs.accentColor === value ? 'border-gray-700 scale-110' : 'border-transparent',
                )}
                style={{ background: value }}
              >
                {prefs.accentColor === value && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <Divider />

        {/* Density */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">Layout Density</p>
          <div className="grid grid-cols-3 gap-2">
            {([
              { value: 'compact',     label: 'Compact',     icon: <AlignJustify className="h-4 w-4" /> },
              { value: 'comfortable', label: 'Comfortable', icon: <AlignCenter className="h-4 w-4" /> },
              { value: 'spacious',    label: 'Spacious',    icon: <Columns3 className="h-4 w-4" /> },
            ] as const).map(({ value, label, icon }) => (
              <button
                key={value}
                onClick={() => set('density', value)}
                className={cn(
                  'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all',
                  prefs.density === value
                    ? 'border-[#8bc34a]/40 bg-[#8bc34a]/10 text-[#5a9e1a]'
                    : 'border-gray-100 bg-gray-50 text-gray-500 hover:bg-white hover:border-gray-200',
                )}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>

        <Divider />

        <ToggleRow
          label="Sidebar Collapsed by Default"
          desc="Start with the sidebar minimized to maximize content area"
          value={prefs.sidebarCollapsed}
          onChange={(v) => set('sidebarCollapsed', v)}
        />
        <ToggleRow
          label="Enable Animations"
          desc="Smooth transitions and micro-interactions throughout the UI"
          value={prefs.animationsEnabled}
          onChange={(v) => set('animationsEnabled', v)}
        />
      </SectionCard>

      {/* ---- Notifications ---- */}
      <SectionCard title="Notifications" subtitle="Alert delivery and frequency preferences" icon={<Bell className="h-4 w-4" />}>

        <ToggleRow
          label="Email Alerts"
          desc="Receive critical inventory and sales alerts via email"
          value={prefs.emailAlerts}
          onChange={(v) => set('emailAlerts', v)}
        />
        <ToggleRow
          label="Push Notifications"
          desc="Browser push notifications for real-time alerts"
          value={prefs.pushAlerts}
          onChange={(v) => set('pushAlerts', v)}
        />
        <ToggleRow
          label="Sound Alerts"
          desc="Play a sound when a critical alert arrives"
          value={prefs.soundAlerts}
          onChange={(v) => set('soundAlerts', v)}
        />

        <Divider />

        <ToggleRow
          label="Critical Alerts Only"
          desc="Only notify for critical-severity alerts, suppress info and warnings"
          value={prefs.criticalOnly}
          onChange={(v) => set('criticalOnly', v)}
        />

        <Divider />

        {/* Alert frequency */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">Alert Digest Frequency</p>
          <div className="grid grid-cols-3 gap-2">
            {([
              { value: 'realtime', label: 'Real-time', desc: 'Instantly' },
              { value: 'hourly',   label: 'Hourly',    desc: 'Digest' },
              { value: 'daily',    label: 'Daily',     desc: 'Summary' },
            ] as const).map(({ value, label, desc }) => (
              <button
                key={value}
                onClick={() => set('alertFrequency', value)}
                className={cn(
                  'rounded-xl border px-3 py-3 text-center transition-all',
                  prefs.alertFrequency === value
                    ? 'border-[#8bc34a]/40 bg-[#8bc34a]/10'
                    : 'border-gray-100 bg-gray-50 hover:bg-white hover:border-gray-200',
                )}
              >
                <p className={cn('text-xs font-semibold', prefs.alertFrequency === value ? 'text-[#5a9e1a]' : 'text-gray-700')}>{label}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Quick icon summary */}
        <div className="flex items-center gap-4 rounded-xl bg-gray-50 border border-gray-100 px-4 py-3">
          {[
            { icon: <Mail className="h-4 w-4" />,       active: prefs.emailAlerts, label: 'Email' },
            { icon: <Smartphone className="h-4 w-4" />, active: prefs.pushAlerts,  label: 'Push' },
            { icon: <Volume2 className="h-4 w-4" />,    active: prefs.soundAlerts, label: 'Sound' },
          ].map(({ icon, active, label }) => (
            <div key={label} className={cn('flex items-center gap-1.5 text-xs font-medium', active ? 'text-[#5a9e1a]' : 'text-gray-300')}>
              {icon} {label}
            </div>
          ))}
          <span className="ml-auto text-[10px] text-gray-400">
            {prefs.alertFrequency === 'realtime' ? '⚡ Real-time' : prefs.alertFrequency === 'hourly' ? '⏱ Hourly digest' : '📋 Daily summary'}
          </span>
        </div>
      </SectionCard>

      {/* ---- Dashboard ---- */}
      <SectionCard title="Dashboard" subtitle="Default page and widget visibility" icon={<LayoutDashboard className="h-4 w-4" />}>

        <SelectRow
          label="Default Landing Page"
          desc="The page shown when you open the dashboard"
          value={prefs.defaultPage}
          onChange={(v) => set('defaultPage', v)}
          options={[
            { value: 'Sales Overview', label: 'Sales Overview' },
            { value: 'Shopify Store',  label: 'Shopify Store' },
            { value: 'TikTok Shop',    label: 'TikTok Shop' },
            { value: 'Performance',    label: 'Performance' },
            { value: 'Inventory',      label: 'Inventory' },
          ]}
        />

        <Divider />

        {/* Visible widgets */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">Visible Widgets</p>
          <div className="space-y-3">
            <ToggleRow label="Revenue Overview" desc="Sales hero card with platform breakdown" value={prefs.showRevenue} onChange={(v) => set('showRevenue', v)} />
            <ToggleRow label="Charts & Trends"  desc="Bar charts and conversion rate graph"    value={prefs.showCharts} onChange={(v) => set('showCharts', v)} />
            <ToggleRow label="Recent Transactions" desc="Latest orders table on the overview"  value={prefs.showTransactions} onChange={(v) => set('showTransactions', v)} />
          </div>
        </div>

        <Divider />

        {/* Cards layout */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700">Cards Layout</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Default view for product cards and lists</p>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 p-0.5">
            {([
              { value: 'grid', icon: <LayoutDashboard className="h-3.5 w-3.5" />, label: 'Grid' },
              { value: 'list', icon: <AlignJustify className="h-3.5 w-3.5" />,    label: 'List' },
            ] as const).map(({ value, icon, label }) => (
              <button
                key={value}
                onClick={() => set('cardsLayout', value)}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                  prefs.cardsLayout === value ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600',
                )}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>

        <Divider />

        {/* Refresh interval */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-medium text-gray-700">Auto-Refresh Interval</p>
              <p className="text-[11px] text-gray-400 mt-0.5">How often data is automatically refreshed</p>
            </div>
            <span className="flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-bold text-gray-700">
              <RefreshCw className="h-3 w-3 text-[#8bc34a]" />
              {prefs.refreshInterval}s
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={300}
            step={10}
            value={prefs.refreshInterval}
            onChange={(e) => set('refreshInterval', Number(e.target.value))}
            className="w-full h-1.5 rounded-full bg-gray-200 appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #8bc34a ${((prefs.refreshInterval - 10) / 290) * 100}%, #e5e7eb ${((prefs.refreshInterval - 10) / 290) * 100}%)`,
            }}
          />
          <div className="flex justify-between text-[10px] text-gray-300 mt-1">
            <span>10s</span>
            <span>5 min</span>
          </div>
        </div>
      </SectionCard>

      {/* ---- Data & Display ---- */}
      <SectionCard title="Data & Display" subtitle="Formatting, retention and export settings" icon={<Database className="h-4 w-4" />}>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectRow
            label="Date Format"
            value={prefs.dateFormat}
            onChange={(v) => set('dateFormat', v)}
            options={[
              { value: 'MM-DD-YYYY', label: 'MM-DD-YYYY' },
              { value: 'DD-MM-YYYY', label: 'DD-MM-YYYY' },
              { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
              { value: 'MMM D, YYYY', label: 'MMM D, YYYY' },
            ]}
          />
          <SelectRow
            label="Number Format"
            value={prefs.numberFormat}
            onChange={(v) => set('numberFormat', v)}
            options={[
              { value: '1,000.00', label: '1,000.00 (US)' },
              { value: '1.000,00', label: '1.000,00 (EU)' },
              { value: '1 000.00', label: '1 000.00 (FR)' },
            ]}
          />
          <SelectRow
            label="Display Currency"
            value={prefs.currency}
            onChange={(v) => set('currency', v)}
            options={['USD','PHP','EUR','GBP','SGD','AUD'].map((c) => ({ value: c, label: c }))}
          />
          <SelectRow
            label="Timezone"
            value={prefs.timezone}
            onChange={(v) => set('timezone', v)}
            options={['Asia/Manila','Asia/Singapore','America/New_York','America/Los_Angeles','Europe/London','UTC'].map((t) => ({ value: t, label: t }))}
          />
        </div>

        <Divider />

        <SelectRow
          label="Data Retention Period"
          desc="How long historical data is kept in the dashboard"
          value={prefs.dataRetention}
          onChange={(v) => set('dataRetention', v)}
          options={['30 days','60 days','90 days','6 months','1 year'].map((d) => ({ value: d, label: d }))}
        />

        <Divider />

        <ToggleRow
          label="Auto-Export Reports"
          desc="Automatically export weekly sales reports to your email"
          value={prefs.autoExport}
          onChange={(v) => set('autoExport', v)}
        />

        {prefs.autoExport && (
          <div className="rounded-xl border border-[#8bc34a]/20 bg-[#8bc34a]/5 px-4 py-3 flex items-center gap-3">
            <Download className="h-4 w-4 text-[#8bc34a] shrink-0" />
            <p className="text-xs text-gray-600">
              Weekly reports will be sent to <span className="font-semibold text-gray-800">store@gyudtech.com</span> every Monday at 8:00 AM.
            </p>
          </div>
        )}
      </SectionCard>

      {/* ---- System info ---- */}
      <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Monitor className="h-4 w-4 text-gray-400" />
          <h2 className="text-sm font-semibold text-gray-700">System Information</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
          {[
            { icon: <Hash className="h-3.5 w-3.5" />,     label: 'Version',   value: 'v2.4.1' },
            { icon: <Globe className="h-3.5 w-3.5" />,    label: 'Region',    value: 'Asia Pacific' },
            { icon: <Clock className="h-3.5 w-3.5" />,    label: 'Last Sync', value: 'Just now' },
            { icon: <Calendar className="h-3.5 w-3.5" />, label: 'Since',     value: 'Jun 2025' },
          ].map(({ icon, label, value }) => (
            <div key={label} className="flex flex-col gap-1 rounded-xl bg-gray-50 border border-gray-100 px-3 py-2.5">
              <span className="flex items-center gap-1.5 text-gray-400">{icon} {label}</span>
              <span className="font-bold text-gray-800">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---- Save bar (sticky bottom hint when unsaved) ---- */}
      {hasChanges && (
        <div className="sticky bottom-6 flex items-center justify-between gap-4 rounded-2xl border border-[#8bc34a]/20 bg-white/95 backdrop-blur-sm px-6 py-4 shadow-lg animate-fade-in-up">
          <p className="text-sm text-gray-600">
            You have <span className="font-semibold text-gray-800">unsaved changes</span>
          </p>
          <div className="flex items-center gap-2">
            <button onClick={handleReset} className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-medium text-gray-500 hover:bg-gray-50 transition-colors">
              Reset
            </button>
            <button onClick={handleSave} className="rounded-xl bg-[#8bc34a] px-5 py-2 text-xs font-semibold text-white hover:bg-[#7aad3a] shadow-sm transition-colors">
              Save Preferences
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
