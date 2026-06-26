import type { ShopifyData, TikTokData } from './types'

const isServer = typeof window === 'undefined'
const API_BASE = isServer
  ? (process.env.VITE_API_URL || 'http://mock-api:4000')
  : (import.meta.env.VITE_API_URL || 'http://localhost:4000')


/**
 * Fetches Shopify inventory data.
 * Guaranteed to resolve within 200ms.
 * Throws on non-OK response so the route loader errorComponent catches it.
 */
export async function fetchShopifyData(): Promise<ShopifyData> {
  const res = await fetch(`${API_BASE}/shopify_data`)
  if (!res.ok) {
    throw new Error(`Shopify API error: ${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<ShopifyData>
}

/**
 * Fetches TikTok alerts data.
 * Randomly resolves in 5s OR throws a 500 error.
 * This is always used as a deferred promise — never awaited in the loader.
 */
export async function fetchTikTokData(): Promise<TikTokData> {
  const res = await fetch(`${API_BASE}/tiktok_data`)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const message =
      (body as { error?: string }).error ?? `TikTok API error: ${res.status}`
    throw new Error(message)
  }
  return res.json() as Promise<TikTokData>
}
