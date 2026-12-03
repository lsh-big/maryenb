import { sizeLabel } from "./product-market.js";
import { MAX_ORDER_QUANTITY } from "./product-price.js";

export function addCartItems(current, selections) {
  if (!selections.length) return null;
  const next = new Map(current.map((item) => [item.slug, item]));
  for (const { product, quantity } of selections) {
    if (product.purchaseUnavailable || product.koreaSalesNote || !Number.isFinite(product.price) || product.price <= 0 || !Number.isInteger(quantity) || quantity < 1) return null;
    const total = (next.get(product.slug)?.quantity || 0) + quantity;
    if (!(total <= Math.min(product.stock, MAX_ORDER_QUANTITY))) return null;
    next.set(product.slug, { id: product.id, slug: product.slug, name: product.name, volume: sizeLabel(product),
      imageUrl: product.imageUrl, price: product.price, stock: product.stock, bundlePrices: product.bundlePrices, quantity: total });
  }
  return [...next.values()];
}
