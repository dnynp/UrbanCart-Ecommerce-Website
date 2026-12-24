import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Heart, Plus, ShoppingBag } from 'lucide-react'
import SmartImage from '@/components/common/SmartImage'
import Badge from '@/components/common/Badge'
import Price from '@/components/common/Price'
import RatingStars from '@/components/common/RatingStars'
import { useCartStore } from '@/context/cartStore'
import { useWishlistStore } from '@/context/wishlistStore'
import { toast } from '@/context/toastStore'
import { cn } from '@/utils/cn'
import { discountPercent } from '@/utils/format'

function isNew(product) {
  return new Date(product.createdAt) >= new Date('2026-10-01')
}

export default function ProductCard({ product, view = 'grid', wishlistMode = false, className }) {
  const addItem = useCartStore((state) => state.addItem)
  const wished = useWishlistStore((state) => state.ids.includes(product.id))
  const toggleWishlist = useWishlistStore((state) => state.toggle)
  const removeWishlist = useWishlistStore((state) => state.remove)
  const [justAdded, setJustAdded] = useState(false)
  const addedTimer = useRef(null)

  useEffect(() => () => clearTimeout(addedTimer.current), [])

  const soldOut = product.stock <= 0
  const saving = discountPercent(product.price, product.compareAtPrice)
  const isList = view === 'list'

  const handleWishlist = () => {
    const added = toggleWishlist(product.id)
    if (added) toast.success('Saved to wishlist', `${product.name} is now in your wishlist.`)
    else toast.info('Removed from wishlist', `${product.name} was removed from your saved items.`)
  }

  const defaultOptions = {
    quantity: 1,
    color: product.colors?.[0]?.name,
    size: product.sizes?.[0]?.name,
  }

  const handleAdd = () => {
    const result = addItem(product, defaultOptions)
    if (result.ok) {
      if (wishlistMode) removeWishlist(product.id)
      toast.success(wishlistMode ? 'Moved to bag' : 'Added to bag', result.message)
      setJustAdded(true)
      clearTimeout(addedTimer.current)
      addedTimer.current = setTimeout(() => setJustAdded(false), 1400)
    } else {
      toast.error('Could not add to bag', result.message)
    }
  }

  const badges = (
    <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
      {soldOut ? (
        <Badge variant="dark">Sold out</Badge>
      ) : (
        <>
          {product.badge === 'bestseller' && <Badge variant="accent">Best seller</Badge>}
          {product.badge === 'limited' && <Badge variant="dark">Limited</Badge>}
          {product.badge !== 'bestseller' && product.badge !== 'limited' && isNew(product) && (
            <Badge variant="accent">New</Badge>
          )}
          {saving > 0 && <Badge variant="sale">−{saving}%</Badge>}
        </>
      )}
    </div>
  )

  const wishlistButton = (
    <button
      type="button"
      onClick={handleWishlist}
      aria-label={
        wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
      }
      aria-pressed={wished}
      className={cn(
        'absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full border border-line/[0.12] backdrop-blur-md transition duration-200',
        wished
          ? 'bg-accent text-accent-ink border-accent'
          : 'bg-black/25 text-white hover:bg-black/[0.45] dark:bg-black/30'
      )}
    >
      <Heart size={17} fill={wished ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  )

  if (isList) {
    return (
      <article
        className={cn(
          'group relative flex flex-col overflow-hidden rounded-2xl border border-line/10 bg-surface transition duration-300 hover:border-line/25 hover:shadow-soft sm:flex-row',
          className
        )}
      >
        <div className="relative aspect-square w-full shrink-0 overflow-hidden sm:w-60 md:w-64">
          <Link
            to={`/product/${product.slug}`}
            aria-label={`View ${product.name}`}
            className="block h-full w-full"
          >
            <SmartImage
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full"
              imageClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              sizes="(min-width: 640px) 256px, 100vw"
            />
          </Link>
          {badges}
          {wishlistButton}
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold normal-case tracking-normal text-muted">
            <span>{product.brand}</span>
            <span className="text-muted/40" aria-hidden="true">
              ·
            </span>
            <span>{product.category}</span>
          </div>
          <Link to={`/product/${product.slug}`} className="mt-2 block py-0.5">
            <h3 className="font-display text-xl font-semibold leading-snug tracking-tight text-ink transition group-hover:text-accent-strong">
              {product.name}
            </h3>
          </Link>
          <p className="mt-2 text-sm leading-6 text-muted">{product.tagline}</p>
          <div className="mt-3">
            <RatingStars rating={product.rating} count={product.reviewCount} />
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
            <Price price={product.price} compareAtPrice={product.compareAtPrice} size="lg" />
            {wishlistMode ? (
              <button
                type="button"
                onClick={handleAdd}
                disabled={soldOut}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingBag size={16} aria-hidden="true" />
                {soldOut ? 'Sold out' : 'Move to bag'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                disabled={soldOut}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-line/[0.15] px-5 text-sm font-semibold text-ink transition hover:border-accent/50 hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingBag size={16} aria-hidden="true" />
                {soldOut ? 'Sold out' : 'Add to bag'}
              </button>
            )}
          </div>
        </div>
      </article>
    )
  }

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/10 bg-surface transition duration-300 hover:border-line/25 hover:shadow-soft',
        className
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="block h-full w-full"
        >
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full"
            imageClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
          />
        </Link>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
        {badges}
        {wishlistButton}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold normal-case tracking-normal text-muted">
          <span>{product.brand}</span>
          <span>{product.category}</span>
        </div>
        <Link to={`/product/${product.slug}`} className="mt-1.5 block py-0.5">
          <h3 className="font-display text-[1.05rem] font-semibold leading-snug tracking-tight text-ink transition group-hover:text-accent-strong">
            {product.name}
          </h3>
        </Link>
        <div className="mt-2">
          <RatingStars rating={product.rating} count={product.reviewCount} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <Price price={product.price} compareAtPrice={product.compareAtPrice} />
          {wishlistMode ? (
            <button
              type="button"
              onClick={handleAdd}
              disabled={soldOut}
              aria-label={soldOut ? `${product.name} is sold out` : `Move ${product.name} to bag`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-xs font-semibold text-accent-ink transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingBag size={15} aria-hidden="true" />
              {soldOut ? 'Sold out' : 'Move to bag'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              disabled={soldOut}
              aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`}
              title={soldOut ? 'Sold out' : 'Quick add to bag'}
              className={cn(
                'grid h-10 w-10 shrink-0 place-items-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-35',
                justAdded
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-line/[0.15] bg-white/[0.04] text-ink hover:border-accent hover:bg-accent hover:text-accent-ink'
              )}
            >
              {justAdded ? (
                <Check size={18} aria-hidden="true" />
              ) : (
                <Plus size={18} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
