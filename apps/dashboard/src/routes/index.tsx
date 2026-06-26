import React, { Suspense, useState } from 'react'
import { createFileRoute, defer, Await, useRouter } from '@tanstack/react-router'
import { fetchShopifyData, fetchTikTokData } from '#/lib/api'
import type { TikTokData } from '#/lib/types'
import { ShopifyPanel } from '../components/dashboard/ShopifyPanel'
import { TikTokPanel } from '../components/dashboard/TikTokPanel'
import { SkeletonPanel } from '../components/dashboard/SkeletonPanel'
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
interface EBProps { children: React.ReactNode; onRetry: () => void; retryKey: number }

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
    <div className="space-y-5">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-slate-100">
          Inventory &amp; Alerts Command Center
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Real-time inventory status from Shopify · TikTok Shop alerts streamed independently
        </p>
      </div>

      {/* Shopify panel — renders immediately (~200ms, awaited in loader) */}
      <ShopifyPanel data={shopify} />

      {/*
       * TikTok panel — streamed asynchronously via React 19 Suspense + <Await>.
       * Shows a skeleton while the deferred promise is pending.
       * If the promise rejects, TikTokErrorBoundary shows an inline error + Retry.
       * Shopify is completely independent — no TikTok failure can affect it.
       */}
      <TikTokErrorBoundary onRetry={handleTikTokRetry} retryKey={retryKey}>
        <Suspense fallback={<SkeletonPanel label="TikTok" rows={5} />}>
          <Await
            promise={tiktok}
            fallback={<SkeletonPanel label="TikTok" rows={5} />}
          >
            {(data: TikTokData) => <TikTokPanel data={data} />}
          </Await>
        </Suspense>
      </TikTokErrorBoundary>
    </div>
  )
}
