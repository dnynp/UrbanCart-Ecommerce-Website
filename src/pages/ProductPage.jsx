import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  PackageX,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { getProductBySlug } from '@/data/products'
import { useCatalog } from '@/hooks/useCatalog'
import { DEMO_MODE } from '@/services/runtime'
import { fetchProduct, fetchProductReviews } from '@/services/catalogService'
import { useCartStore } from '@/context/cartStore'
import { useWishlistStore } from '@/context/wishlistStore'
import { useRecentStore } from '@/context/recentStore'
import { useUiStore } from '@/context/uiStore'
import { toast } from '@/context/toastStore'
import { formatPrice, discountPercent } from '@/utils/format'
import { MAX_LINE_QUANTITY } from '@/utils/constants'
import { cn } from '@/utils/cn'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { buttonStyles } from '@/utils/buttonStyles'
import EmptyState from '@/components/common/EmptyState'
import Price from '@/components/common/Price'
import QuantityStepper from '@/components/common/QuantityStepper'
import RatingStars from '@/components/common/RatingStars'
import SectionHeading from '@/components/common/SectionHeading'
import Reveal, { Stagger, StaggerItem } from '@/components/common/Reveal'
import ProductGallery from '@/components/product/ProductGallery'
import ProductReviews from '@/components/product/ProductReviews'
import RelatedProducts from '@/components/product/RelatedProducts'
import ProductCard from '@/components/product/ProductCard'
import PageLoader from '@/components/common/PageLoader'

const LIGHT_SWATCHES = [
  '#f4f3ef',
  '#e9e7e2',
  '#e8e5df',
  '#e7e6e2',
  '#d6d3cd',
  '#d9d9d6',
  '#ddd2c0',
  '#e9e4da',
]

function ProductView({ product }) {
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || '')
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0]?.name || '')
  const [quantity, setQuantity] = useState(1)
  const [sizeError, setSizeError] = useState(false)

  const addItem = useCartStore((state) => state.addItem)
  const openCart = useUiStore((state) => state.openCart)
  const wished = useWishlistStore((state) => state.ids.includes(product.id))
  const toggleWishlist = useWishlistStore((state) => state.toggle)
  const recentIds = useRecentStore((state) => state.ids)
  const { getProductById } = useCatalog()

  const recentProducts = useMemo(
    () =>
      recentIds
        .filter((id) => id !== product.id)
        .map((id) => getProductById(id))
        .filter(Boolean)
        .slice(0, 4),
    [recentIds, product.id, getProductById]
  )

  const soldOut = product.stock <= 0
  const saving = discountPercent(product.price, product.compareAtPrice)
  const cap = Math.min(MAX_LINE_QUANTITY, product.stock || 1)
  const lowStock = product.stock > 0 && product.stock <= 8

  const handleAdd = () => {
    if (product.sizes?.length && !selectedSize) {
      setSizeError(true)
      toast.error('Choose a size', 'Please select a size before adding this item to your bag.')
      return
    }
    const result = addItem(product, {
      quantity,
      color: selectedColor || undefined,
      size: selectedSize || undefined,
    })
    if (result.ok) {
      toast.success('Added to bag', result.message)
      openCart()
    } else {
      toast.error('Could not add to bag', result.message)
    }
  }

  const handleWishlist = () => {
    const added = toggleWishlist(product.id)
    if (added) toast.success('Saved to wishlist', `${product.name} is now in your wishlist.`)
    else toast.info('Removed from wishlist', `${product.name} was removed from your saved items.`)
  }

  return (
    <div className="pb-8">
      <div className="shell pt-6 sm:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted"
        >
          <Link to="/" className="transition hover:text-ink">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link to="/shop" className="transition hover:text-ink">
            Shop
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="transition hover:text-ink"
          >
            {product.category}
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="text-ink" aria-current="page">
            {product.name}
          </span>
        </nav>
      </div>

      <section className="shell grid gap-10 pt-8 lg:grid-cols-2 lg:gap-14 lg:pt-12">
        <ProductGallery
          images={product.images}
          name={product.name}
          badgeSlot={
            <>
              {soldOut && <Badge variant="dark">Sold out</Badge>}
              {product.badge === 'bestseller' && !soldOut && (
                <Badge variant="accent">Best seller</Badge>
              )}
              {product.badge === 'limited' && !soldOut && (
                <Badge variant="dark">Limited edition</Badge>
              )}
              {saving > 0 && <Badge variant="sale">Save {saving}%</Badge>}
            </>
          }
        />

        <div className="lg:pt-1">
          <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold normal-case tracking-normal text-muted">
            <span className="text-accent-strong">{product.brand}</span>
            <span className="text-muted/40" aria-hidden="true">
              ·
            </span>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="transition hover:text-ink"
            >
              {product.category}
            </Link>
          </div>

          <h1 className="mt-3 text-3xl font-semibold leading-[1.04] sm:text-4xl lg:text-[2.85rem]">
            {product.name}
          </h1>
          <p className="mt-3 text-base leading-7 text-muted sm:text-lg">{product.tagline}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href="#reviews"
              className="inline-flex items-center gap-2 rounded-full transition hover:opacity-80"
            >
              <RatingStars rating={product.rating} count={product.reviewCount} size={15} />
            </a>
            <span className="hidden h-4 w-px bg-line/[0.15] sm:block" aria-hidden="true" />
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-muted">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  soldOut ? 'bg-red-400' : lowStock ? 'bg-pop' : 'bg-accent'
                )}
                aria-hidden="true"
              />
              {soldOut
                ? 'Sold out'
                : lowStock
                  ? `Low stock · only ${product.stock} left`
                  : 'In stock · ready to ship'}
            </span>
          </div>

          <div className="mt-6">
            <Price
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              size="xl"
              showSave
            />
          </div>

          <p className="mt-6 text-[15px] leading-7 text-muted">{product.description}</p>

          {/* Colour */}
          {product.colors?.length > 0 && (
            <fieldset className="mt-8">
              <legend className="mb-3 text-xs font-semibold normal-case tracking-normal text-ink">
                Colour{' '}
                <span className="ml-1 font-medium normal-case tracking-normal text-muted">
                  — {selectedColor}
                </span>
              </legend>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      aria-label={color.name}
                      aria-pressed={active}
                      title={color.name}
                      className={cn(
                        'relative grid h-10 w-10 place-items-center rounded-full transition duration-200',
                        active
                          ? 'ring-2 ring-accent ring-offset-2 ring-offset-bg'
                          : 'ring-1 ring-line/20 hover:ring-line/40'
                      )}
                    >
                      <span
                        className="h-full w-full rounded-full border border-black/10"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      {active && (
                        <Check
                          size={15}
                          strokeWidth={3}
                          className={cn(
                            'absolute',
                            LIGHT_SWATCHES.includes(color.hex) ? 'text-black' : 'text-white'
                          )}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )}

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <fieldset className="mt-7">
              <legend className="mb-3 flex w-full items-center justify-between gap-3 text-xs font-semibold normal-case tracking-normal text-ink">
                <span>
                  {product.category === 'Home' || product.category === 'Wellness'
                    ? 'Option'
                    : 'Size'}
                  {selectedSize && (
                    <span className="ml-1 font-medium normal-case tracking-normal text-muted">
                      — {selectedSize}
                    </span>
                  )}
                </span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size.name
                  return (
                    <button
                      key={size.name}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size.name)
                        setSizeError(false)
                      }}
                      aria-pressed={active}
                      className={cn(
                        'h-11 min-w-[3rem] rounded-xl border px-4 text-sm font-semibold transition',
                        active
                          ? 'border-accent bg-accent text-accent-ink'
                          : 'border-line/[0.15] text-ink hover:border-line/[0.35] hover:bg-line/[0.05]'
                      )}
                    >
                      {size.name}
                    </button>
                  )
                })}
              </div>
              {sizeError && (
                <p className="mt-2 text-xs font-medium text-red-400" role="alert">
                  Please choose an option before adding to your bag.
                </p>
              )}
            </fieldset>
          )}

          {/* Quantity + actions */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div>
              <p
                className="mb-2 text-xs font-semibold normal-case tracking-normal text-ink"
                id="quantity-label"
              >
                Quantity
              </p>
              <QuantityStepper
                value={quantity}
                onChange={setQuantity}
                min={1}
                max={cap}
                label="Quantity"
              />
            </div>
            <div className="flex flex-1 flex-wrap items-end gap-2.5 sm:flex-nowrap">
              <Button
                variant="primary"
                size="lg"
                onClick={handleAdd}
                disabled={soldOut}
                className="h-[3.25rem] min-w-[12rem] flex-1"
                leftIcon={<ShoppingBag size={17} aria-hidden="true" />}
              >
                {soldOut ? 'Sold out' : `Add to bag · ${formatPrice(product.price * quantity)}`}
              </Button>
              <button
                type="button"
                onClick={handleWishlist}
                aria-pressed={wished}
                className={buttonStyles({
                  variant: 'outline',
                  size: 'lg',
                  className: cn(
                    'h-[3.25rem] px-5',
                    wished && 'border-accent/50 bg-accent/10 text-accent-strong'
                  ),
                })}
              >
                <Heart size={17} fill={wished ? 'currentColor' : 'none'} aria-hidden="true" />
                <span className="hidden sm:inline">{wished ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {lowStock && (
            <p className="mt-4 text-sm font-medium text-pop">
              Only {product.stock} left — small batch, no restock planned for this season.
            </p>
          )}

          <ul className="mt-8 grid gap-3 rounded-3xl border border-line/10 bg-white/[0.04] p-5 text-sm text-muted sm:grid-cols-3 sm:gap-4">
            <li className="flex items-start gap-2.5">
              <Truck size={17} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
              <span>Free shipping on orders over ₹999</span>
            </li>
            <li className="flex items-start gap-2.5">
              <RotateCcw size={17} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
              <span>30-day easy returns</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
              <span>{product.specs.Warranty || '2-year limited warranty'}</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Details + specifications */}
      <section className="shell mt-16 grid gap-6 lg:mt-24 lg:grid-cols-2">
        <Reveal className="surface-card p-6 sm:p-8">
          <p className="eyebrow">Why you&apos;ll love it</p>
          <h2 className="mt-3 text-2xl font-semibold">Considered details</h2>
          <ul className="mt-6 space-y-4">
            {product.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 text-[15px] leading-6 text-ink/90"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/[0.15] text-accent-strong">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                {feature}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-6 text-muted">
            Every UrbanCart piece is tested by our small team before it earns a place in the edit. If it
            does not feel right in daily use, it does not make the cut.
          </p>
        </Reveal>
        <Reveal className="surface-card p-6 sm:p-8" delay={0.08}>
          <p className="eyebrow">The finer points</p>
          <h2 className="mt-3 text-2xl font-semibold">Specifications</h2>
          <dl className="mt-5 divide-y divide-line/10">
            {Object.entries(product.specs).map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-6 py-3.5 text-sm">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-medium text-ink">{value}</dd>
              </div>
            ))}
            <div className="flex items-start justify-between gap-6 py-3.5 text-sm">
              <dt className="text-muted">SKU</dt>
              <dd className="text-right font-medium text-ink">
                {product.sku || product.variants?.[0]?.sku || `VY-${String(product.id).slice(0, 8)}`}
              </dd>
            </div>
          </dl>
        </Reveal>
      </section>

      <div className="shell mt-16 lg:mt-24">
        <ProductReviews product={product} />
      </div>

      <div className="shell mt-16 lg:mt-24">
        <RelatedProducts product={product} />
      </div>

      {recentProducts.length > 0 && (
        <section className="shell mt-16 lg:mt-24" aria-labelledby="recent-heading">
          <Reveal>
            <SectionHeading
              eyebrow="Pick up where you left off"
              title="Recently viewed"
              id="recent-heading"
            />
          </Reveal>
          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentProducts.map((item) => (
              <StaggerItem key={item.id} className="h-full">
                <ProductCard product={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <div className="shell mt-14">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to the collection
        </Link>
      </div>
    </div>
  )
}

export default function ProductPage() {
  const { slug } = useParams()
  const { getProductBySlug: findBySlug, loading } = useCatalog()
  const catalogProduct = findBySlug(slug)
  const demoProduct = DEMO_MODE ? getProductBySlug(slug) : null
  const product = catalogProduct || demoProduct
  const productId = product?.id
  const addRecent = useRecentStore((state) => state.addRecent)
  const [reviews, setReviews] = useState(null)
  const [detail, setDetail] = useState(null)

  useDocumentMeta({
    title: product ? product.name : 'Product not found',
    description: product
      ? (product.description || product.tagline || '').slice(0, 158)
      : 'The product you are looking for is no longer available.',
    image: product?.images?.[0],
    type: 'product',
  })

  useEffect(() => {
    if (productId) addRecent(productId)
  }, [productId, addRecent])

  // Public reviews load in pages, separately from the product payload.
  useEffect(() => {
    let cancelled = false
    if (product?.id && !DEMO_MODE) {
      fetchProductReviews(product.id)
        .then((entries) => {
          if (!cancelled) setReviews({ productId: product.id, entries })
        })
        .catch(() => {
          if (!cancelled) setReviews({ productId: product.id, entries: [] })
        })
    }
    return () => {
      cancelled = true
    }
  }, [product?.id])

  // Catalogue listings contain summaries, so API mode fetches the full product
  // detail, including variants, specifications, and features.
  useEffect(() => {
    let cancelled = false
    if (!DEMO_MODE && product?.slug) {
      fetchProduct(product.slug)
        .then((entry) => {
          if (!cancelled) setDetail(entry)
        })
        .catch(() => {
          if (!cancelled) setDetail(getProductBySlug(product.slug) || null)
        })
    }
    return () => {
      cancelled = true
    }
  }, [product?.slug])

  if (!product) {
    if (loading) {
      return (
        <div className="shell flex min-h-[50vh] items-center justify-center py-20">
          <PageLoader />
        </div>
      )
    }
    return (
      <div className="shell py-20 sm:py-28">
        <EmptyState
          icon={PackageX}
          title="This piece has moved on"
          description="The product you were looking for is no longer in the collection. Explore the full edit to find something equally considered."
          action={
            <>
              <Link to="/shop" className={buttonStyles({ variant: 'primary' })}>
                Shop the collection
              </Link>
              <Link to="/" className={buttonStyles({ variant: 'outline' })}>
                Back to home
              </Link>
            </>
          }
        />
      </div>
    )
  }

  const resolved =
    detail && detail.slug === product.slug ? { ...product, ...detail } : product
  const reviewEntries =
    reviews && reviews.productId === product?.id ? reviews.entries : null

  const enriched = {
    ...resolved,
    specs: resolved.specs || {},
    features: resolved.features || [],
    colors: resolved.colors || [],
    sizes: resolved.sizes || [],
    reviews: reviewEntries ?? resolved.reviews ?? [],
  }

  return <ProductView key={resolved.id} product={enriched} />
}
