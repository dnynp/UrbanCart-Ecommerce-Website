import { useCatalogStore } from '@/context/catalogStore'
import { MAX_LINE_QUANTITY } from './constants'
import { roundMoney } from './pricing'

/**
 * Adds current product details to saved cart rows.
 *
 * Demo rows only save a product ID and its options, so we look them up in the
 * catalogue. API rows already include the server's variant, price, and product
 * snapshot, so they can be used as they are.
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
