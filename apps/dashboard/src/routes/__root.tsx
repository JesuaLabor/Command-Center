import React from 'react'
import {
  HeadContent,
  Scripts,
  createRootRoute,
  useRouter,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { Sidebar } from '../components/dashboard/Sidebar'
import { TopHeader } from '../components/dashboard/TopHeader'
import { ErrorPanel } from '../components/dashboard/ErrorPanel'
import { NotificationProvider } from '../context/NotificationContext'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'description', content: 'Sales & Inventory Command Center — Gyud Technologies' },
      { title: 'Command Center | Gyud Technologies' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
  errorComponent: RootError,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <NotificationProvider>
      <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-[#f2f4f0] text-gray-900 antialiased">
        {/* Fixed sidebar */}
        <Sidebar />

        {/* Main content shell — offset by sidebar width */}
        <div className="cc-content-shell">
          {/* Sticky top header */}
          <TopHeader />

          {/* Page content */}
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>

        <TanStackDevtools
          config={{ position: 'bottom-right' }}
          plugins={[{ name: 'Tanstack Router', render: <TanStackRouterDevtoolsPanel /> }]}
        />
        <Scripts />
      </body>
    </html>
    </NotificationProvider>
  )
}

function RootError({ error }: { error: unknown }) {
  const router = useRouter()
  const message =
    error instanceof Error ? error.message : 'An unexpected error occurred.'

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-[#f2f4f0]">
        <ErrorPanel
          fullPage
          title="Failed to load dashboard"
          message={message}
          onRetry={() => router.invalidate()}
        />
        <Scripts />
      </body>
    </html>
  )
}
