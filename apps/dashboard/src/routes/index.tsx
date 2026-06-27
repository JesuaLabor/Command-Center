import React, { Suspense, useState } from 'react'
import { createFileRoute, defer, Await, useRouter } from '@tanstack/react-router'
import { fetchShopifyData, fetchTikTokData } from '#/lib/api'
import type { TikTokData } from '#/lib/types'
import { SalesOverviewCard } from '../components/dashboard/SalesOverviewCard'
import { RevenueSourceCard } from '../components/dashboard/RevenueSourceCard'
import { SalesTrendsCard } from '../components/dashboard/SalesTrendsCard'
import { SalesInsightsCard } from '../components/dashboard/SalesInsightsCard'
import { RecentTransactionsTable } from '../components/dashboard/RecentTransactionsTable'
import { ErrorPanel } from '../components/dashboard/ErrorPanel'

// ---------------------------------------------------------------------------
// Route definition
// ---------------------------------------------------------------------------

export const Route = createFileRoute('/')({
  /**
   * Loader strategy (the key architectural decision):
   *
   * - Shopify is AWAITED directly: it resolves in ~200ms and its data is
   *   available on first render. If it fails, the loader throws and the
   *   root errorComponent catches it (fail-fast per design decision).
   *
   * - TikTok is DEFERRED: we intentionally do NOT await it. We pass the
   *   raw Promise to `defer()` and return it alongside the resolved Shopify
   *   data. TanStack Router streams this to the client independently via
   *   React 19 Suspense. If TikTok rejects, the TikTokErrorBoundary catches
   *   the thrown error — Shopify is completely unaffected.
   */
  loader: async () => {
    // Throw on failure → root errorComponent handles it (full-page error)
    const shopify = await fetchShopifyData()

    // Do NOT await — return the promise wrapped in defer()
    const tiktokPromise = fetchTikTokData()

    return {
      shopify,
      tiktok: defer(tiktokPromise),
    }
  },
  component: DashboardPage,
})

// ---------------------------------------------------------------------------
// TikTok error boundary
// Catches rejected deferred promises that <Await> re-throws into the tree.
// ---------------------------------------------------------------------------

interface EBState { hasError: boolean; error: Error | null }
interface EBProps {
  children: React.ReactNode
  onRetry: () => void
  retryKey: number
  fallback?: React.ReactNode
}

class TikTokErrorBoundary extends React.Component<EBProps, EBState> {
  constructor(props: EBProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): EBState {
    return { hasError: true, error }
  }

  componentDidUpdate(prevProps: EBProps) {
    // Reset error state when the user triggers a retry (retryKey changes)
    if (prevProps.retryKey !== this.props.retryKey) {
      this.setState({ hasError: false, error: null })
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }
      return (
        <ErrorPanel
          title="TikTok data unavailable"
          message={
            this.state.error?.message ??
            'TikTok API is temporarily unavailable. Please try again.'
          }
          onRetry={this.props.onRetry}
        />
      )
    }
    return this.props.children
  }
}

// ---------------------------------------------------------------------------
// Skeleton for the mid-row while TikTok resolves
// ---------------------------------------------------------------------------

function MidRowSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-56 rounded-2xl border border-black/5 dark:border-white/5 bg-white dark:bg-[#1c1f1c] shadow-sm animate-pulse"
        />
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Dashboard page
// ---------------------------------------------------------------------------

function DashboardPage() {
  const { shopify, tiktok } = Route.useLoaderData()
  const router = useRouter()

  /**
   * retryKey: incrementing causes TikTokErrorBoundary to reset its state.
   * Combined with router.invalidate(), this re-runs the loader with a fresh
   * deferred TikTok promise (manual retry per design decision).
   */
  const [retryKey, setRetryKey] = useState(0)

  const handleTikTokRetry = () => {
    setRetryKey((k) => k + 1)
    router.invalidate()
  }

  return (
    <div className="space-y-5 max-w-[1200px]">
      {/* ---- Sales Overview hero card ---- */}
      <TikTokErrorBoundary
        onRetry={handleTikTokRetry}
        retryKey={retryKey}
        fallback={
          <SalesOverviewCard
            shopify={shopify}
            tiktokError={new Error('TikTok API error')}
            onTikTokRetry={handleTikTokRetry}
          />
        }
      >
        <Suspense fallback={<SalesOverviewCard shopify={shopify} />}>
          <Await promise={tiktok}>
            {(tikTokData: TikTokData) => (
              <SalesOverviewCard shopify={shopify} tiktok={tikTokData} />
            )}
          </Await>
        </Suspense>
      </TikTokErrorBoundary>

      {/* ---- Mid row: Revenue Source · Sales Trends · Sales Insights ---- */}
      <TikTokErrorBoundary
        onRetry={handleTikTokRetry}
        retryKey={retryKey}
        fallback={
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <RevenueSourceCard shopify={shopify} tiktokError={new Error('TikTok API error')} />
            <SalesTrendsCard tiktokError={new Error('TikTok API error')} />
            <SalesInsightsCard tiktokError={new Error('TikTok API error')} />
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <RevenueSourceCard shopify={shopify} />
              <SalesTrendsCard />
              <SalesInsightsCard />
            </div>
          }
        >
          <Await promise={tiktok}>
            {(tikTokData: TikTokData) => (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <RevenueSourceCard shopify={shopify} tiktok={tikTokData} />
                <SalesTrendsCard tiktok={tikTokData} />
                <SalesInsightsCard tiktok={tikTokData} />
              </div>
            )}
          </Await>
        </Suspense>
      </TikTokErrorBoundary>

      {/* ---- Recent Transactions ---- */}
      <RecentTransactionsTable products={shopify.products} />
    </div>
  )
}
