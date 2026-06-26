/**
 * @typedef {Object} ShopifyProduct
 * @property {string} id
 * @property {string} name
 * @property {string} sku
 * @property {string} category
 * @property {number} price
 * @property {number} stock
 * @property {number} threshold
 * @property {'in_stock'|'low_stock'|'out_of_stock'} status
 * @property {string|null} imageUrl
 * @property {string} lastUpdated
 */

/**
 * @typedef {Object} TikTokAlert
 * @property {string} id
 * @property {'inventory_sync'|'price_mismatch'|'low_stock'|'fulfillment_delay'} type
 * @property {'critical'|'warning'|'info'} severity
 * @property {string} productId
 * @property {string} productName
 * @property {string} message
 * @property {string} suggestedAction
 * @property {string} createdAt
 * @property {boolean} acknowledged
 */

module.exports = {};
