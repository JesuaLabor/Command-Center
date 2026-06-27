const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// Mock Data
// ---------------------------------------------------------------------------

/** @type {import('./types').ShopifyProduct[]} */
const shopifyInventory = [
  {
    id: "prod_001",
    name: "Wireless Noise-Cancelling Headphones",
    sku: "WNC-HP-001",
    category: "Electronics",
    price: 89.99,
    stock: 142,
    threshold: 20,
    status: "in_stock",
    imageUrl: null,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "prod_002",
    name: "Organic Cotton T-Shirt (White, M)",
    sku: "OCT-WM-002",
    category: "Apparel",
    price: 24.99,
    stock: 14,
    threshold: 20,
    status: "low_stock",
    imageUrl: null,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
  {
    id: "prod_003",
    name: "Bamboo Cutting Board Set",
    sku: "BCB-SET-003",
    category: "Kitchen",
    price: 34.5,
    stock: 0,
    threshold: 10,
    status: "out_of_stock",
    imageUrl: null,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "prod_004",
    name: "Stainless Steel Water Bottle (1L)",
    sku: "SSW-1L-004",
    category: "Lifestyle",
    price: 19.99,
    stock: 337,
    threshold: 50,
    status: "in_stock",
    imageUrl: null,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "prod_005",
    name: "Mechanical Keyboard (TKL, Blue Switch)",
    sku: "MKB-TKL-005",
    category: "Electronics",
    price: 129.0,
    stock: 8,
    threshold: 15,
    status: "low_stock",
    imageUrl: null,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: "prod_006",
    name: "Yoga Mat (6mm, Non-Slip)",
    sku: "YGM-NS-006",
    category: "Fitness",
    price: 42.0,
    stock: 205,
    threshold: 30,
    status: "in_stock",
    imageUrl: null,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
  {
    id: "prod_007",
    name: "Ceramic Pour-Over Coffee Set",
    sku: "CPO-CS-007",
    category: "Kitchen",
    price: 58.99,
    stock: 3,
    threshold: 10,
    status: "low_stock",
    imageUrl: null,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "prod_008",
    name: "Leather Minimalist Wallet",
    sku: "LMW-BK-008",
    category: "Accessories",
    price: 39.99,
    stock: 0,
    threshold: 15,
    status: "out_of_stock",
    imageUrl: null,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

/** @type {import('./types').TikTokAlert[]} */
const tiktokAlerts = [
  {
    id: "alert_001",
    type: "inventory_sync",
    severity: "critical",
    productId: "prod_003",
    productName: "Bamboo Cutting Board Set",
    message: "Product is out of stock on Shopify but still listed as available on TikTok Shop.",
    suggestedAction: "Pause TikTok listing or update inventory immediately.",
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    acknowledged: false,
  },
  {
    id: "alert_002",
    type: "price_mismatch",
    severity: "warning",
    productId: "prod_005",
    productName: "Mechanical Keyboard (TKL, Blue Switch)",
    message: "TikTok Shop price ($119.00) is lower than Shopify price ($129.00). Possible margin loss.",
    suggestedAction: "Review pricing strategy across channels.",
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    acknowledged: false,
  },
  {
    id: "alert_003",
    type: "low_stock",
    severity: "warning",
    productId: "prod_002",
    productName: "Organic Cotton T-Shirt (White, M)",
    message: "Stock at 14 units — below threshold of 20. TikTok campaign is still active.",
    suggestedAction: "Reorder or reduce TikTok ad spend on this SKU.",
    createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    acknowledged: false,
  },
  {
    id: "alert_004",
    type: "fulfillment_delay",
    severity: "info",
    productId: "prod_001",
    productName: "Wireless Noise-Cancelling Headphones",
    message: "Average TikTok fulfillment time increased to 4.2 days (SLA: 3 days).",
    suggestedAction: "Check warehouse processing queue for this SKU.",
    createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    acknowledged: true,
  },
  {
    id: "alert_005",
    type: "inventory_sync",
    severity: "critical",
    productId: "prod_008",
    productName: "Leather Minimalist Wallet",
    message: "Product is out of stock on Shopify but still accepting TikTok orders.",
    suggestedAction: "Immediately pause TikTok listing to avoid overselling.",
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    acknowledged: false,
  },
];

// ---------------------------------------------------------------------------
// Summary Stats
// ---------------------------------------------------------------------------

const shopifyStats = {
  totalProducts: shopifyInventory.length,
  inStock: shopifyInventory.filter((p) => p.status === "in_stock").length,
  lowStock: shopifyInventory.filter((p) => p.status === "low_stock").length,
  outOfStock: shopifyInventory.filter((p) => p.status === "out_of_stock").length,
  totalValue: shopifyInventory.reduce((sum, p) => sum + p.price * p.stock, 0),
};

const tiktokStats = {
  totalAlerts: tiktokAlerts.length,
  critical: tiktokAlerts.filter((a) => a.severity === "critical").length,
  warning: tiktokAlerts.filter((a) => a.severity === "warning").length,
  info: tiktokAlerts.filter((a) => a.severity === "info").length,
  unacknowledged: tiktokAlerts.filter((a) => !a.acknowledged).length,
};

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

/**
 * GET /shopify_data
 * Constraint: resolves within 200ms
 */
app.get("/shopify_data", (req, res) => {
  setTimeout(() => {
    res.json({
      source: "shopify",
      fetchedAt: new Date().toISOString(),
      stats: shopifyStats,
      products: shopifyInventory,
    });
  }, 200);
});

/**
 * GET /tiktok_data
 * Constraint: randomly takes 5s to resolve OR throws a 500 error
 */
app.get("/tiktok_data", (req, res) => {
  const shouldFail = Math.random() < 0.5;

  if (shouldFail) {
    // Fail immediately with a 500 to simulate API error
    return res.status(500).json({
      source: "tiktok",
      error: "TikTok API is temporarily unavailable. Please try again.",
      code: "TIKTOK_API_ERROR",
    });
  }

  const currentStats = {
    totalAlerts: tiktokAlerts.length,
    critical: tiktokAlerts.filter((a) => a.severity === "critical").length,
    warning: tiktokAlerts.filter((a) => a.severity === "warning").length,
    info: tiktokAlerts.filter((a) => a.severity === "info").length,
    unacknowledged: tiktokAlerts.filter((a) => !a.acknowledged).length,
  };

  // Slow path: resolve after 5 seconds
  setTimeout(() => {
    res.json({
      source: "tiktok",
      fetchedAt: new Date().toISOString(),
      stats: currentStats,
      alerts: tiktokAlerts,
    });
  }, 5000);
});

/**
 * POST /tiktok_data/acknowledge/:id
 */
app.post("/tiktok_data/acknowledge/:id", (req, res) => {
  const { id } = req.params;
  const alert = tiktokAlerts.find((a) => a.id === id);
  if (alert) {
    alert.acknowledged = true;
    res.json({ success: true, alert });
  } else {
    res.status(404).json({ error: "Alert not found" });
  }
});

/**
 * POST /tiktok_data/acknowledge_all
 */
app.post("/tiktok_data/acknowledge_all", (req, res) => {
  tiktokAlerts.forEach((a) => {
    a.acknowledged = true;
  });
  res.json({ success: true });
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------------
// Start Server
// ---------------------------------------------------------------------------

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Mock API running at http://localhost:${PORT}`);
  console.log(`   GET /shopify_data  → resolves in 200ms`);
  console.log(`   GET /tiktok_data   → 50% chance: 5s delay | 50% chance: 500 error`);
});
