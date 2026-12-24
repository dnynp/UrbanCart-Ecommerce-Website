import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Compass, Home, Search, ShoppingBag } from 'lucide-react'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { buttonStyles } from '@/utils/buttonStyles'
import ProductCard from '@/components/product/ProductCard'
import { useCatalog } from '@/hooks/useCatalog'

const suggestions = [
  {
    label: 'Shop the full collection',
    to: '/shop',
    icon: ShoppingBag,
    copy: 'All 25 pieces in the edit.',
  },
  {
    label: 'Read the FAQ',
    to: '/faq',
    icon: Compass,
    copy: 'Delivery, returns, coupons and more.',
  },
  {
    label: 'How the demo works',
    to: '/policies/demo',
    icon: Search,
    copy: 'What is real and what is simulated.',
  },
]

const picksOf = (catalog) => catalog.getFeaturedProducts(3)

export default function NotFoundPage() {
  const location = useLocation()
  const catalog = useCatalog()
  const picks = picksOf(catalog)

  useDocumentMeta({
    title: 'Page not found',
    description:
      'The page you were looking for could not be found. Explore the UrbanCart collection instead.',
  })

  return (
    <div className="shell pb-8 pt-14 sm:pt-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Error 404
        </p>
        <p className="mt-5 font-display text-[6.5rem] font-semibold leading-none tracking-tighter text-ink sm:text-[9rem]">
          404
        </p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">
          This aisle doesn&apos;t exist.
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-7 text-muted sm:text-base">
          We couldn&apos;t find{' '}
          <span className="break-all font-medium text-ink">{location.pathname}</span>. The edit is
          small on purpose — here are a few places worth going instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
            <Home size={17} aria-hidden="true" />
            Back to home
          </Link>
          <Link to="/shop" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
            Shop the collection
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-3 sm:grid-cols-3">
        {suggestions.map(({ label, to, icon: Icon, copy }) => (
          <Link
            key={to}
            to={to}
            className="group surface-card flex items-start gap-3.5 p-5 transition hover:border-accent/30"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
              <Icon size={18} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink transition group-hover:text-accent-strong">
                {label}
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted">{copy}</span>
            </span>
          </Link>
        ))}
      </div>

      <section className="mx-auto mt-16 max-w-5xl" aria-labelledby="notfound-picks-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              While you&apos;re here
            </p>
            <h2 id="notfound-picks-heading" className="mt-3 text-2xl font-semibold sm:text-3xl">
              A few favourites
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden items-center gap-2 text-sm font-semibold text-ink transition hover:text-accent-strong sm:inline-flex"
          >
            Shop all
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}
