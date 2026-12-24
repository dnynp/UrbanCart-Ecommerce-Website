import { useCatalogStore } from '@/context/catalogStore'
import { MAX_LINE_QUANTITY } from './constants'
import { roundMoney } from './pricing'

/**
 * Expand persisted cart rows with current product data.
 *
 * Demo rows store only a productId + options and are resolved from the
 * catalogue. API rows already carry an authoritative variantId, price and
 * product snapshot from the server, so they are expanded without a lookup.
 */
export function buildCartLines(items = []) {
  const catalog = useCatalogStore.getState().products
  return items
    .map((item) => {
      if (item.variantId && item.price !== undefined && item.name) {
        const availableStock = Number(item.availableStock ?? item.maxQuantity ?? 0)
        const maxQuantity = Math.max(1, Number(item.maxQuantity) || Math.min(MAX_LINE_QUANTITY, availableStock))
        return {
          ...item,
          product: item.product || {
            id: item.productId,
            slug: item.slug,
            name: item.name,
            brand: item.brand || '',
            images: item.image ? [item.image] : [],
            stock: availableStock,
            price: item.price,
            compareAtPrice: item.compareAtPrice,
          },
          name: item.name,
          slug: item.slug,
          brand: item.brand || '',
          image: item.image || '',
          price: Number(item.price),
          compareAtPrice: item.compareAtPrice == null ? null : Number(item.compareAtPrice),
          lineTotal: roundMoney(Number(item.price) * Number(item.quantity)),
          maxQuantity,
        }
      }

      const product = catalog.find((entry) => String(entry.id) === String(item.productId))
      if (!product || product.stock <= 0) return null
      return {
        ...item,
        product,
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        image: product.images[0],
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        lineTotal: roundMoney(product.price * item.quantity),
        maxQuantity: Math.min(MAX_LINE_QUANTITY, product.stock),
      }
    })
    .filter(Boolean)
}
