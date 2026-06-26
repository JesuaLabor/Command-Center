// ---------------------------------------------------------------------------
// Shared types matching the mock API response shapes
// ---------------------------------------------------------------------------

export type ProductStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

export interface ShopifyProduct {
  id: string
  name: string
  sku: string
  category: string
  price: number
  stock: number
  threshold: number
  status: ProductStatus
  imageUrl: string | null
  lastUpdated: string
}

export interface ShopifyStats {
  totalProducts: number
  inStock: number
  lowStock: number
  outOfStock: number
  totalValue: number
}

export interface ShopifyData {
  source: 'shopify'
  fetchedAt: string
  stats: ShopifyStats
  products: ShopifyProduct[]
}

// ---------------------------------------------------------------------------

export type AlertSeverity = 'critical' | 'warning' | 'info'
export type AlertType =
  | 'inventory_sync'
  | 'price_mismatch'
  | 'low_stock'
  | 'fulfillment_delay'

export interface TikTokAlert {
  id: string
  type: AlertType
  severity: AlertSeverity
  productId: string
  productName: string
  message: string
  suggestedAction: string
  createdAt: string
  acknowledged: boolean
}

export interface TikTokStats {
  totalAlerts: number
  critical: number
  warning: number
  info: number
  unacknowledged: number
}

export interface TikTokData {
  source: 'tiktok'
  fetchedAt: string
  stats: TikTokStats
  alerts: TikTokAlert[]
}

export interface TikTokErrorData {
  source: 'tiktok'
  error: string
  code: string
}
