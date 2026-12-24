import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react'
import { useCatalog } from '@/hooks/useCatalog'
import { useWishlistStore } from '@/context/wishlistStore'
import { useCartStore } from '@/context/cartStore'
import { toast } from '@/context/toastStore'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { buttonStyles } from '@/utils/buttonStyles'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import SectionHeading from '@/components/common/SectionHeading'
import ProductCard from '@/components/product/ProductCard'

export default function WishlistPage() {
  useDocumentMeta({
    title: 'Your wishlist',
    description:
      'Keep your favourite UrbanCart pieces in one place and move them to your bag whenever you are ready.',
  })

  const ids = useWishlistStore((state) => state.ids)
  const clear = useWishlistStore((state) => state.clear)
  const remove = useWishlistStore((state) => state.remove)
  const addItem = useCartStore((state) => state.addItem)
  const { getProductById, getFeaturedProducts } = useCatalog()
  const [confirmClear, setConfirmClear] = useState(false)

  const savedProducts = useMemo(
    () => ids.map((id) => getProductById(id)).filter(Boolean),
    [ids, getProductById]
  )
  const recommendations = useMemo(
    () =>
      getFeaturedProducts(8)
        .filter((product) => !ids.includes(product.id))
        .slice(0, 4),
    [ids, getFeaturedProducts]
  )

  const moveAllToBag = () => {
    let moved = 0
    let skipped = 0
    savedProducts.forEach((product) => {
      if (product.stock <= 0) {
        skipped += 1
        return
      }
      const result = addItem(product, {
        quantity: 1,
        color: product.colors?.[0]?.name,
        size: product.sizes?.[0]?.name,
      })
      if (result.ok) {
        remove(product.id)
        moved += 1
      } else {
        skipped += 1
      }
    })
    if (moved > 0) {
      toast.success(
        `Moved ${moved} ${moved === 1 ? 'item' : 'items'} to your bag`,
        skipped > 0
          ? `${skipped} sold-out ${skipped === 1 ? 'item was' : 'items were'} left in your wishlist.`
          : 'Your wishlist is now clear.'
      )
    } else {
      toast.error('Nothing could be moved', 'The saved items are currently sold out.')
    }
  }

  const handleClear = () => {
    clear()
    setConfirmClear(false)
    toast.info('Wishlist cleared', 'All saved items were removed from your wishlist.')
  }

  return (
    <div className="shell pb-8 pt-8 sm:pt-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Saved for later
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.02] sm:text-5xl">
            Your wishlist{' '}
            {savedProducts.length > 0 && (
              <span className="text-muted">({savedProducts.length})</span>
            )}
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted">
            A quiet corner for the pieces you are considering. Saved items stay in this browser on
            this device.
          </p>
        </div>
        {savedProducts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              onClick={() => setConfirmClear(true)}
              leftIcon={<Trash2 size={15} aria-hidden="true" />}
            >
              Clear list
            </Button>
            <Button
              variant="primary"
              onClick={moveAllToBag}
              leftIcon={<ShoppingBag size={16} aria-hidden="true" />}
            >
              Move all to bag
            </Button>
          </div>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-16 sm:py-24">
          <EmptyState
            icon={Heart}
            title="Nothing saved — yet"
            description="Tap the heart on any product to keep it here while you decide. Your wishlist is saved automatically in this browser."
            action={
              <>
                <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                  Discover the collection
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/wishlist" className="sr-only">
                  Wishlist
                </Link>
              </>
            }
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} wishlistMode />
          ))}
        </div>
      )}

      {recommendations.length > 0 && (
        <section className="mt-20" aria-labelledby="wishlist-recommendations">
          <SectionHeading
            eyebrow="While you decide"
            title={savedProducts.length > 0 ? 'Fresh picks for you' : 'Start with a favourite'}
            description="A few of the most-loved pieces in the edit right now."
            id="wishlist-recommendations"
            action={
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-accent-strong"
              >
                Browse all
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClear}
        title="Clear your wishlist?"
        description="This removes every saved item from your wishlist. Items already in your bag are not affected."
        confirmLabel="Clear wishlist"
        cancelLabel="Keep saved items"
      />
    </div>
  )
}
