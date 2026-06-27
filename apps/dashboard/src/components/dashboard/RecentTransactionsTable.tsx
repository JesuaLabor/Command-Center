import { Eye, Printer } from 'lucide-react'
import type { ShopifyProduct } from '#/lib/types'
import { cn } from '#/lib/utils'

// ---- Shopify icon ----
function ShopifyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M15.337 23.979l6.631-1.432S19.565 7.56 19.55 7.446c-.017-.114-.114-.19-.212-.19-.097 0-1.866-.033-1.866-.033s-1.24-1.208-1.37-1.34v18.096zm-1.402.302L8.004 23l-.86-4.08S5.608 18.595 5 18.595v-.017c-.61 0-2.136.34-2.136.34L1.5 23.02l4.5 1.26 7.935-.999zM8.55 7.22s-.846-.25-1.86-.25c-1.5 0-1.578.946-1.578 1.183 0 1.3 3.386 1.795 3.386 4.836 0 2.393-1.514 3.932-3.563 3.932-2.453 0-3.702-1.531-3.702-1.531l.656-2.166s1.287 1.106 2.376 1.106c.71 0 .997-.56.997-.966 0-1.693-2.782-1.766-2.782-4.554 0-2.342 1.68-4.614 5.073-4.614 1.302 0 1.945.372 1.945.372L8.55 7.22zm5.273-3.918c0-.033-.017-.066-.05-.083C13.72 3.186 12.89 3 12.89 3c-.016 0-.016 0-.033 0-.016 0-.82.033-1.66.694-.017.016-.033.05-.033.066 0 .016 0 .033.017.05.016.016.644.397 1.06.91l.38 4.604c.017.016.017.033.033.033.017 0 .033 0 .05-.017l.927-.44c.1-.05.166-.148.166-.26V3.302z" />
    </svg>
  )
}

// ---- TikTok icon ----
function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.5a8.16 8.16 0 004.77 1.52V7.57a4.85 4.85 0 01-1-.88z" />
    </svg>
  )
}

type TxStatus = 'Completed' | 'Processing' | 'Pending' | 'Refunded'

interface Transaction {
  platform: 'Shopify' | 'TikTok Shop'
  orderId: string
  date: string
  amount: number
  status: TxStatus
}

const statusStyles: Record<TxStatus, string> = {
  Completed: 'bg-[#8bc34a]/15 text-[#5a9e1a] dark:text-[#8bc34a] border-[#8bc34a]/30',
  Processing: 'bg-[#5b9bd5]/15 text-[#3a7abf] dark:text-[#5b9bd5] border-[#5b9bd5]/30',
  Pending: 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/30',
  Refunded: 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/30',
}

function deriveTransactions(products: ShopifyProduct[]): Transaction[] {
  const statuses: TxStatus[] = ['Completed', 'Processing', 'Pending', 'Refunded']
  // Use product data to generate realistic-looking transactions
  return products.slice(0, 6).map((p, i) => ({
    platform: i % 2 === 0 ? 'Shopify' : 'TikTok Shop',
    orderId: i % 2 === 0 ? `#${8982 + i * 4}` : `#TK-${4412 + i * 3}`,
    date: '12-08-2023',
    amount: +(p.price * (1 + Math.random() * 0.5)).toFixed(2),
    status: statuses[i % 4],
  }))
}

interface RecentTransactionsTableProps {
  products?: ShopifyProduct[]
}

export function RecentTransactionsTable({ products = [] }: RecentTransactionsTableProps) {
  const transactions = deriveTransactions(products)

  return (
    <div className="rounded-2xl border border-black/5 dark:border-white/5 bg-white dark:bg-[#1c1f1c] shadow-sm animate-fade-in-up overflow-hidden transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/5">
        <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Recent Transactions</h2>
        <button className="text-sm font-semibold text-[#8bc34a] hover:text-[#7aad3a] transition-colors">
          View All History
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-white/5">
              {['Platform', 'Order ID', 'Date', 'Amount', 'Status', 'Actions'].map(
                (col) => (
                  <th
                    key={col}
                    className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500"
                  >
                    {col}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-white/5">
            {transactions.map((tx, i) => (
              <tr
                key={i}
                className="group hover:bg-gray-50/60 dark:hover:bg-white/5 transition-colors"
              >
                {/* Platform */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2.5">
                    <div
                       className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                        tx.platform === 'Shopify'
                          ? 'bg-[#8bc34a]/15 text-[#5a9e1a]'
                          : 'bg-gray-100 dark:bg-gray-850 text-gray-600 dark:text-gray-400',
                      )}
                    >
                      {tx.platform === 'Shopify' ? (
                        <ShopifyIcon className="h-3.5 w-3.5" />
                      ) : (
                        <TikTokIcon className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{tx.platform}</span>
                  </div>
                </td>

                {/* Order ID */}
                <td className="px-6 py-4 text-gray-500 dark:text-gray-400 font-mono text-xs">{tx.orderId}</td>

                {/* Date */}
                <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-xs">{tx.date}</td>

                {/* Amount */}
                <td className="px-6 py-4 font-semibold text-gray-800 dark:text-gray-200">
                  ${tx.amount.toFixed(2)}
                </td>

                {/* Status */}
                <td className="px-6 py-4">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                      statusStyles[tx.status],
                    )}
                  >
                    {tx.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[#5b9bd5] hover:bg-[#5b9bd5]/10 dark:hover:bg-[#5b9bd5]/20 transition-colors"
                      title="View"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      title="Print"
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
