import { cn } from '#/lib/utils'
import type { ShopifyData } from '#/lib/types'
import { StatCard } from './StatCard'
import { ProductRow } from './ProductRow'
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  DollarSign,
  ShoppingBag,
} from 'lucide-react'

interface ShopifyPanelProps {
  data: ShopifyData
  className?: string
}

export function ShopifyPanel({ data, className }: ShopifyPanelProps) {
  const { stats, products } = data

  return (
    <section
      className={cn(
        'rounded-xl border border-slate-700/50 bg-slate-800/40 backdrop-blur-sm',
        className,
      )}
    >
      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-slate-700/50 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-900/50 border border-emerald-500/30">
            <ShoppingBag className="h-4.5 w-4.5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Shopify Inventory
            </h2>
            <p className="text-xs text-slate-500">
              {products.length} products · synced just now
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="text-xs text-emerald-400">Live</span>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-5">
          <StatCard
            title="Total Products"
            value={stats.totalProducts}
            icon={<Package className="h-5 w-5" />}
            variant="default"
          />
          <StatCard
            title="In Stock"
            value={stats.inStock}
            icon={<CheckCircle2 className="h-5 w-5" />}
            variant="success"
          />
          <StatCard
            title="Low Stock"
            value={stats.lowStock}
            subtitle="Needs attention"
            icon={<AlertTriangle className="h-5 w-5" />}
            variant="warning"
          />
          <StatCard
            title="Out of Stock"
            value={stats.outOfStock}
            subtitle="Action required"
            icon={<XCircle className="h-5 w-5" />}
            variant="danger"
          />
          <StatCard
            title="Inventory Value"
            value={`$${stats.totalValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
            icon={<DollarSign className="h-5 w-5" />}
            variant="info"
            className="col-span-2 sm:col-span-4 xl:col-span-1"
          />
        </div>

        {/* Product list */}
        <div>
          <h3 className="mb-2 text-xs font-medium tracking-wider text-slate-500 uppercase px-1">
            Products
          </h3>
          <div className="divide-y divide-slate-700/30">
            {products.map((product) => (
              <ProductRow key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
