import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import {
  Store,
  Mail,
  Phone,
  MapPin,
  Globe,
  Link2,
  CheckCircle2,
  Edit3,
  Save,
  X,
  Camera,
  User,
  Users,
  Shield,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export const Route = createFileRoute('/profile')({
  component: StoreProfilePage,
})

// ---------------------------------------------------------------------------
// Types & mock data
// ---------------------------------------------------------------------------

interface StoreInfo {
  name: string
  tagline: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  website: string
  currency: string
  timezone: string
  language: string
}

interface TeamMember {
  id: string
  name: string
  role: string
  email: string
  avatar: string
  status: 'active' | 'invited'
}

const defaultStore: StoreInfo = {
  name: 'Gyud Technologies',
  tagline: 'Premium gadgets & lifestyle products',
  email: 'store@gyudtech.com',
  phone: '+63 912 345 6789',
  address: '123 Commerce St, Cebu Business Park',
  city: 'Cebu City',
  country: 'Philippines',
  website: 'https://gyudtech.com',
  currency: 'USD',
  timezone: 'Asia/Manila',
  language: 'English',
}

const teamMembers: TeamMember[] = [
  { id: '1', name: 'Admin User',    role: 'Owner',        email: 'admin@gyudtech.com',    avatar: 'AU', status: 'active' },
  { id: '2', name: 'Maria Santos',  role: 'Store Manager',email: 'maria@gyudtech.com',    avatar: 'MS', status: 'active' },
  { id: '3', name: 'Juan dela Cruz',role: 'Inventory',    email: 'juan@gyudtech.com',     avatar: 'JC', status: 'active' },
  { id: '4', name: 'Pending Invite', role: 'Analyst',     email: 'analyst@partner.com',   avatar: 'PI', status: 'invited' },
]

const avatarColors = [
  'from-[#8bc34a] to-[#5a9e1a]',
  'from-[#5b9bd5] to-[#3a7abf]',
  'from-[#e09c4a] to-[#c07830]',
  'from-purple-400 to-purple-600',
]

const currencies = ['USD', 'PHP', 'EUR', 'GBP', 'SGD', 'AUD']
const timezones  = ['Asia/Manila', 'Asia/Singapore', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'UTC']
const languages  = ['English', 'Filipino', 'Spanish', 'Japanese', 'Korean']

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function InputField({
  label, value, onChange, type = 'text', prefix, disabled,
}: {
  label: string
  value: string
  onChange?: (v: string) => void
  type?: string
  prefix?: React.ReactNode
  disabled?: boolean
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
        {label}
      </label>
      <div className={cn(
        'flex items-center gap-2 rounded-xl border bg-gray-50 px-3.5 py-2.5 transition-all',
        disabled ? 'opacity-60 cursor-not-allowed' : 'border-gray-200 focus-within:border-[#8bc34a]/60 focus-within:ring-2 focus-within:ring-[#8bc34a]/15 focus-within:bg-white',
      )}>
        {prefix && <span className="shrink-0 text-gray-400">{prefix}</span>}
        <input
          type={type}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          className="flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-300 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  )
}

function SelectField({
  label, value, onChange, options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800 outline-none cursor-pointer focus:border-[#8bc34a]/60 focus:ring-2 focus:ring-[#8bc34a]/15 focus:bg-white transition-all"
      >
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}

function SectionCard({ title, subtitle, children, action }: {
  title: string
  subtitle?: string
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
        <div>
          <h2 className="text-base font-semibold text-gray-800">{title}</h2>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Platform connection card
// ---------------------------------------------------------------------------

function PlatformCard({
  name, icon, connected, storeId, url,
}: {
  name: string
  icon: React.ReactNode
  connected: boolean
  storeId: string
  url: string
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(storeId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={cn(
      'rounded-2xl border p-5 transition-all duration-200',
      connected ? 'border-[#8bc34a]/30 bg-[#8bc34a]/5' : 'border-gray-200 bg-gray-50',
    )}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex h-10 w-10 items-center justify-center rounded-xl',
            connected ? 'bg-white shadow-sm' : 'bg-gray-200',
          )}>
            {icon}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">{name}</p>
            <p className="text-[10px] text-gray-400">{connected ? 'Connected' : 'Not connected'}</p>
          </div>
        </div>
        <span className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
          connected
            ? 'border-[#8bc34a]/30 bg-[#8bc34a]/15 text-[#5a9e1a]'
            : 'border-gray-200 bg-gray-100 text-gray-400',
        )}>
          {connected ? <CheckCircle2 className="h-3 w-3" /> : <X className="h-3 w-3" />}
          {connected ? 'Active' : 'Inactive'}
        </span>
      </div>

      {connected && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2">
            <Link2 className="h-3.5 w-3.5 text-gray-400 shrink-0" />
            <span className="flex-1 text-xs text-gray-500 font-mono truncate">{storeId}</span>
            <button
              onClick={handleCopy}
              className="shrink-0 text-gray-400 hover:text-[#8bc34a] transition-colors"
              title="Copy"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#8bc34a]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-medium text-[#5b9bd5] hover:text-[#3a7abf] transition-colors"
          >
            <ExternalLink className="h-3 w-3" />
            View Dashboard
          </a>
        </div>
      )}

      {!connected && (
        <button className="mt-2 w-full rounded-xl border border-gray-200 bg-white py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
          Connect {name}
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Team member row
// ---------------------------------------------------------------------------

function TeamMemberRow({ member, index }: { member: TeamMember; index: number }) {
  const gradient = avatarColors[index % avatarColors.length]

  return (
    <div className="flex items-center gap-4 rounded-xl px-4 py-3 hover:bg-gray-50/60 transition-colors group">
      {/* Avatar */}
      <div className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white',
        gradient,
      )}>
        {member.avatar}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gray-800 truncate">{member.name}</p>
        <p className="text-[11px] text-gray-400 truncate">{member.email}</p>
      </div>

      {/* Role badge */}
      <span className={cn(
        'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
        member.role === 'Owner'
          ? 'border-[#8bc34a]/30 bg-[#8bc34a]/15 text-[#5a9e1a]'
          : 'border-gray-200 bg-gray-50 text-gray-500',
      )}>
        {member.role}
      </span>

      {/* Status */}
      <span className={cn(
        'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium',
        member.status === 'active' ? 'bg-[#8bc34a]/10 text-[#5a9e1a]' : 'bg-amber-50 text-amber-600',
      )}>
        {member.status === 'active' ? 'Active' : 'Pending'}
      </span>

      {/* Actions (shown on hover) */}
      {member.role !== 'Owner' && (
        <button className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-gray-500">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

function StoreProfilePage() {
  const [store, setStore] = useState<StoreInfo>(defaultStore)
  const [editMode, setEditMode] = useState(false)
  const [draft, setDraft] = useState<StoreInfo>(defaultStore)
  const [saved, setSaved] = useState(false)

  const handleEdit = () => {
    setDraft({ ...store })
    setEditMode(true)
  }

  const handleSave = () => {
    setStore({ ...draft })
    setEditMode(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleCancel = () => {
    setDraft({ ...store })
    setEditMode(false)
  }

  const field = (key: keyof StoreInfo) => ({
    value: editMode ? draft[key] : store[key],
    onChange: (v: string) => setDraft((d) => ({ ...d, [key]: v })),
    disabled: !editMode,
  })

  return (
    <div className="space-y-5 max-w-[1200px]">

      {/* ---- Page header ---- */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Store Profile</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your store identity and connected platforms</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1.5 rounded-full border border-[#8bc34a]/30 bg-[#8bc34a]/10 px-3 py-1.5 text-xs font-semibold text-[#5a9e1a] animate-fade-in-up">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved!
            </span>
          )}
          {editMode ? (
            <>
              <button
                onClick={handleCancel}
                className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 rounded-xl bg-[#8bc34a] px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#7aad3a] transition-colors"
              >
                <Save className="h-3.5 w-3.5" /> Save Changes
              </button>
            </>
          ) : (
            <button
              onClick={handleEdit}
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
            >
              <Edit3 className="h-3.5 w-3.5" /> Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* ---- Store identity hero ---- */}
      <div className="rounded-2xl border border-black/5 bg-white shadow-sm overflow-hidden">
        {/* Cover strip */}
        <div
          className="h-24 w-full"
          style={{ background: 'linear-gradient(135deg, #2d3520 0%, #1e2714 50%, #141a0e 100%)' }}
        />
        {/* Avatar + info */}
        <div className="px-6 pb-6">
          <div className="flex items-end gap-4 -mt-10 mb-4">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-[#8bc34a] to-[#5a9e1a] text-2xl font-bold text-white shadow-lg">
                GT
              </div>
              {editMode && (
                <button className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#8bc34a] text-white shadow-sm hover:bg-[#7aad3a] transition-colors">
                  <Camera className="h-3 w-3" />
                </button>
              )}
            </div>
            <div className="mb-2">
              <h2 className="text-xl font-bold text-gray-900">{store.name}</h2>
              <p className="text-sm text-gray-500">{store.tagline}</p>
            </div>
          </div>

          {/* Quick info chips */}
          <div className="flex flex-wrap gap-2">
            {[
              { icon: <Mail className="h-3 w-3" />,  label: store.email },
              { icon: <MapPin className="h-3 w-3" />, label: `${store.city}, ${store.country}` },
              { icon: <Globe className="h-3 w-3" />,  label: store.website },
            ].map(({ icon, label }) => (
              <span key={label} className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-500">
                {icon} {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ---- Main grid ---- */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        {/* Left column: Store Info + Business Settings */}
        <div className="lg:col-span-2 space-y-5">

          {/* Store Information */}
          <SectionCard
            title="Store Information"
            subtitle="Your store's public identity"
            action={
              <div className="flex items-center gap-1.5">
                <Store className="h-4 w-4 text-gray-400" />
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField label="Store Name"  {...field('name')} prefix={<Store className="h-4 w-4" />} />
              <InputField label="Tagline"     {...field('tagline')} />
              <InputField label="Email"       {...field('email')}   type="email" prefix={<Mail className="h-4 w-4" />} />
              <InputField label="Phone"       {...field('phone')}   type="tel"   prefix={<Phone className="h-4 w-4" />} />
              <InputField label="Website"     {...field('website')} type="url"   prefix={<Globe className="h-4 w-4" />} />
              <InputField label="Address"     {...field('address')} prefix={<MapPin className="h-4 w-4" />} />
              <InputField label="City"        {...field('city')} />
              <InputField label="Country"     {...field('country')} />
            </div>
          </SectionCard>

          {/* Business Settings */}
          <SectionCard
            title="Business Settings"
            subtitle="Locale, currency and language preferences"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {editMode ? (
                <>
                  <SelectField label="Currency" value={draft.currency} onChange={(v) => setDraft((d) => ({ ...d, currency: v }))} options={currencies} />
                  <SelectField label="Timezone" value={draft.timezone} onChange={(v) => setDraft((d) => ({ ...d, timezone: v }))} options={timezones} />
                  <SelectField label="Language" value={draft.language} onChange={(v) => setDraft((d) => ({ ...d, language: v }))} options={languages} />
                </>
              ) : (
                <>
                  <InputField label="Currency" value={store.currency} disabled />
                  <InputField label="Timezone" value={store.timezone} disabled />
                  <InputField label="Language" value={store.language} disabled />
                </>
              )}
            </div>
          </SectionCard>

          {/* Team Members */}
          <SectionCard
            title="Team Members"
            subtitle={`${teamMembers.filter((m) => m.status === 'active').length} active members`}
            action={
              <button className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                <Users className="h-3.5 w-3.5" /> Invite
              </button>
            }
          >
            <div className="space-y-1 -mx-2">
              {teamMembers.map((m, i) => (
                <TeamMemberRow key={m.id} member={m} index={i} />
              ))}
            </div>
          </SectionCard>
        </div>

        {/* Right column: Platform connections + security */}
        <div className="space-y-5">

          {/* Platform Connections */}
          <SectionCard title="Platform Connections" subtitle="Integrated sales channels">
            <div className="space-y-3">
              <PlatformCard
                name="Shopify"
                icon={
                  <svg className="h-5 w-5 text-[#5a9e1a]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M15.337 23.979l6.631-1.432S19.565 7.56 19.55 7.446c-.017-.114-.114-.19-.212-.19-.097 0-1.866-.033-1.866-.033s-1.24-1.208-1.37-1.34v18.096zm-1.402.302L8.004 23l-.86-4.08S5.608 18.595 5 18.595v-.017c-.61 0-2.136.34-2.136.34L1.5 23.02l4.5 1.26 7.935-.999zM8.55 7.22s-.846-.25-1.86-.25c-1.5 0-1.578.946-1.578 1.183 0 1.3 3.386 1.795 3.386 4.836 0 2.393-1.514 3.932-3.563 3.932-2.453 0-3.702-1.531-3.702-1.531l.656-2.166s1.287 1.106 2.376 1.106c.71 0 .997-.56.997-.966 0-1.693-2.782-1.766-2.782-4.554 0-2.342 1.68-4.614 5.073-4.614 1.302 0 1.945.372 1.945.372L8.55 7.22z" />
                  </svg>
                }
                connected={true}
                storeId="gyud-tech.myshopify.com"
                url="https://admin.shopify.com"
              />
              <PlatformCard
                name="TikTok Shop"
                icon={
                  <svg className="h-5 w-5 text-gray-700" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.5a8.16 8.16 0 004.77 1.52V7.57a4.85 4.85 0 01-1-.88z" />
                  </svg>
                }
                connected={true}
                storeId="@gyudtech_official"
                url="https://seller.tiktok.com"
              />
            </div>
          </SectionCard>

          {/* Security */}
          <SectionCard title="Security" subtitle="Account protection">
            <div className="space-y-3">
              {[
                { label: 'Two-Factor Auth',  status: true,  desc: 'Enabled via authenticator app' },
                { label: 'Login Alerts',     status: true,  desc: 'Email alerts on new sign-in' },
                { label: 'API Access Logs',  status: false, desc: 'Track API key usage' },
              ].map(({ label, status, desc }) => (
                <div key={label} className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className={cn('flex h-7 w-7 items-center justify-center rounded-lg', status ? 'bg-[#8bc34a]/15' : 'bg-gray-100')}>
                      <Shield className={cn('h-3.5 w-3.5', status ? 'text-[#5a9e1a]' : 'text-gray-400')} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-700">{label}</p>
                      <p className="text-[10px] text-gray-400">{desc}</p>
                    </div>
                  </div>
                  <div
                    className={cn(
                      'relative h-5 w-9 rounded-full transition-colors cursor-pointer',
                      status ? 'bg-[#8bc34a]' : 'bg-gray-200',
                    )}
                  >
                    <div className={cn(
                      'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all',
                      status ? 'left-[18px]' : 'left-0.5',
                    )} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Account summary */}
          <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-800 mb-3">Account Summary</h2>
            <div className="space-y-2.5">
              {[
                { icon: <User className="h-3.5 w-3.5" />, label: 'Plan',    value: 'Business Pro' },
                { icon: <Store className="h-3.5 w-3.5" />, label: 'Stores', value: '1 active' },
                { icon: <Users className="h-3.5 w-3.5" />, label: 'Team',   value: `${teamMembers.length} members` },
                { icon: <Shield className="h-3.5 w-3.5" />, label: 'Status', value: 'Verified' },
              ].map(({ icon, label, value }) => (
                <div key={label} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-gray-400">
                    {icon} {label}
                  </span>
                  <span className="font-semibold text-gray-700">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-gray-400">Storage used</span>
                <span className="font-semibold text-gray-700">2.4 GB / 10 GB</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                <div className="h-full w-[24%] rounded-full bg-[#8bc34a]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
