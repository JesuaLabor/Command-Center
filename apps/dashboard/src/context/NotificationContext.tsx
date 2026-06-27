import React, { createContext, useContext, useState, useEffect } from 'react'
import type { TikTokAlert } from '../lib/types'

interface NotificationContextType {
  alerts: TikTokAlert[]
  isLoading: boolean
  error: Error | null
  unreadCount: number
  acknowledgeAlert: (id: string) => Promise<void>
  acknowledgeAll: () => Promise<void>
  refetch: () => Promise<void>
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

const isServer = typeof window === 'undefined'
const API_BASE = isServer
  ? (process.env.VITE_API_URL || 'http://mock-api:4000')
  : (import.meta.env.VITE_API_URL || 'http://localhost:4000')

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<TikTokAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchAlerts = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/tiktok_data`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        const message =
          (body as { error?: string }).error ?? `TikTok API error: ${res.status}`
        throw new Error(message)
      }
      const data = await res.json()
      setAlerts(data.alerts || [])
    } catch (err: any) {
      setError(err instanceof Error ? err : new Error(String(err)))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAlerts()
  }, [])

  const acknowledgeAlert = async (id: string) => {
    // Optimistic update
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    )

    try {
      const res = await fetch(`${API_BASE}/tiktok_data/acknowledge/${id}`, {
        method: 'POST',
      })
      if (!res.ok) {
        throw new Error('Failed to acknowledge alert on server')
      }
    } catch (err) {
      console.error('Error acknowledging alert:', err)
      // Rollback is optional, keep optimistic for better UI responsiveness
    }
  }

  const acknowledgeAll = async () => {
    // Optimistic update
    setAlerts((prev) => prev.map((a) => ({ ...a, acknowledged: true })))

    try {
      const res = await fetch(`${API_BASE}/tiktok_data/acknowledge_all`, {
        method: 'POST',
      })
      if (!res.ok) {
        throw new Error('Failed to acknowledge all alerts on server')
      }
    } catch (err) {
      console.error('Error acknowledging all alerts:', err)
    }
  }

  const unreadCount = alerts.filter((a) => !a.acknowledged).length

  return (
    <NotificationContext.Provider
      value={{
        alerts,
        isLoading,
        error,
        unreadCount,
        acknowledgeAlert,
        acknowledgeAll,
        refetch: fetchAlerts,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}
