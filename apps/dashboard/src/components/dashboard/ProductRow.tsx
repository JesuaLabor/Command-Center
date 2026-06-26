import { cn } from '#/lib/utils'
import type { ProductStatus, ShopifyProduct } from '#/lib/types'

const statusConfig: Record<
  ProductStatus,
  { label: string; dot: string; badge: string }
> = {
  in_stock: {
    label: 'In Stock',
    dot: 'bg-emerald-400',
    badge: 'bg-emerald-900/60 text-emerald-300 border-emerald-500/30',
  },
  low_stock: {
    label: 'Low Stock',
    dot: 'bg-amber-400 animate-pulse',
    badge: 'bg-amber-900/60 text-amber-300 border-amber-500/30',
  },
  out_of_stock: {
    label: 'Out of Stock',
    dot: 'bg-red-400',
    badge: 'bg-red-900/60 text-red-300 border-red-500/30',
  },
}

function StatusBadge({ status }: { status: ProductStatus }) {
  const config = statusConfig[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.badge,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  )
}

function StockBar({
  stock,
  threshold,
  status,
}: {
  stock: number
  threshold: number
  status: ProductStatus
}) {
  const max = Math.max(stock, threshold * 3, 50)
  const pct = Math.min((stock / max) * 100, 100)
  const barColor =
    status === 'out_of_stock'
      ? 'bg-red-500'
      : status === 'low_stock'
        ? 'bg-amber-500'
        : 'bg-emerald-500'

  return (
    <div className="mt-1.5 flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-700">
        <div
          className={cn('h-full rounded-full transition-all duration-500', barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-12 text-right text-xs tabular-nums text-slate-400">
        {stock.toLocaleString()} units
      </span>
    </div>
  )
}

export function ProductRow({ product }: { product: ShopifyProduct }) {
  return (
    <div className="group flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-slate-700/40">
      {/* Category icon placeholder */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700/60 text-sm">
        {product.category === 'Electronics'
          ? '💻'
          : product.category === 'Apparel'
            ? '👕'
            : product.category === 'Kitchen'
              ? '🍳'
              : product.category === 'Fitness'
                ? '🏋️'
                : product.category === 'Lifestyle'
                  ? '✨'
                  : '📦'}
      </div>

      {/* Product info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-medium text-slate-100">
            {product.name}
          </p>
          <StatusBadge status={product.status} />
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          SKU: {product.sku} · ${product.price.toFixed(2)}
        </p>
        <StockBar
          stock={product.stock}
          threshold={product.threshold}
          status={product.status}
        />
      </div>
    </div>
  )
}
