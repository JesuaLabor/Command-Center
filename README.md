# Command Center — Inventory & Alerts Dashboard

A fullstack **Inventory & Alerts Command Center** built for the Gyud Technologies Stage 2 Engineering Assessment.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | TanStack Start (with TanStack Router) |
| UI | React 19 |
| Styling | Tailwind CSS v4 |
| Components | Radix UI via Shadcn UI (Nova preset) |
| Mock API | Node.js + Express |
| Orchestration | Docker Compose |

## Architecture

```
Command-Center/
├── apps/
│   ├── dashboard/     # TanStack Start app (port 3000)
│   └── mock-api/      # Express mock REST API (port 4000)
└── docker-compose.yml
```

### Data Fetching Strategy

The dashboard fetches from two endpoints with very different characteristics:

- **`GET /shopify_data`** — resolves in ~200ms, always succeeds
- **`GET /tiktok_data`** — randomly: resolves in 5s **OR** throws a 500 error

**Solution**: TanStack Router's `defer()` + React 19 `<Suspense>` streaming:

```tsx
// In the route loader:
const shopify = await fetchShopifyData()   // awaited → renders in 200ms
const tiktok = defer(fetchTikTokData())    // NOT awaited → streamed async

return { shopify, tiktok }
```

This ensures:
- ✅ Shopify renders immediately after ~200ms
- ✅ TikTok shows a skeleton, then resolves/errors independently
- ✅ A TikTok failure never blocks or affects the Shopify section
- ✅ A Shopify failure throws and shows a full-page error (fail-fast)

## UI States

| State | Trigger | Behavior |
|---|---|---|
| Loading | TikTok pending | Animated skeleton panel |
| Success | Both resolved | Full inventory + alerts dashboard |
| Partial Success | Shopify OK, TikTok fails | Shopify renders + TikTok error panel with Retry button |
| Error (full page) | Shopify loader throws | Full-page error with Refresh |

---

## Running Locally

### Prerequisites

- Node.js 20+
- npm 10+

### Option 1 — Individual Services (recommended for development)

**Start the Mock API:**
```bash
cd apps/mock-api
npm install
npm run dev
# Runs at http://localhost:4000
```

**Start the Dashboard** (in a new terminal):
```bash
cd apps/dashboard
npm install
npm run dev
# Runs at http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000).

---

### Option 2 — Docker Compose (recommended for evaluation)

> **Prerequisites**: Docker + Docker Compose installed.

```bash
# From the project root:
docker compose up --build
```

- Dashboard: [http://localhost:3000](http://localhost:3000)
- Mock API: [http://localhost:4000](http://localhost:4000)

To stop:
```bash
docker compose down
```

---

## Mock API Endpoints

| Endpoint | Behavior |
|---|---|
| `GET /shopify_data` | Returns inventory data in **200ms** |
| `GET /tiktok_data` | 50% chance: returns alerts after **5 seconds** · 50% chance: throws **500 error** |
| `GET /health` | Health check (used by Docker Compose) |

> Refresh the dashboard multiple times to observe both TikTok outcomes.

---

## Design Decisions

1. **Shopify fail-fast**: If Shopify fails, the loader throws → full-page error. Shopify is the fast, reliable source; a partial dashboard without inventory data isn't useful.

2. **TikTok manual retry**: An inline Retry button re-invalidates the route, re-running the loader with a fresh deferred TikTok promise. Auto-polling was intentionally excluded (per assessment specification).

3. **Fresh UI design**: The UI is a dark-mode Command Center optimized for information density and data hierarchy, rather than mirroring the Stage 1 wireframe. Design reasoning: real dashboard UX prioritizes scannability, status at a glance, and clear action prompts.