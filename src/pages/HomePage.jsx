import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Loader2,
  Mail,
  Quote,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react'
import SmartImage from '@/components/common/SmartImage'
import SectionHeading from '@/components/common/SectionHeading'
import AnimatedHeading from '@/components/common/AnimatedHeading'
import Reveal, { Stagger, StaggerItem } from '@/components/common/Reveal'
import ProductCard from '@/components/product/ProductCard'
import { buttonStyles } from '@/utils/buttonStyles'
import { formatPrice } from '@/utils/format'
import {
  categories as demoCategories,
  getCategoryCounts,
  getFeaturedProducts,
  getNewArrivals,
  getProductBySlug,
  getTrendingProducts,
} from '@/data/products'
import { useCatalog } from '@/hooks/useCatalog'
import { DEMO_MODE } from '@/services/runtime'
import { newsletterSchema } from '@/utils/validation'
import { subscribeToNewsletter } from '@/services/newsletterService'
import { toast } from '@/context/toastStore'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const demoCounts = getCategoryCounts()

const perks = [
  { icon: Truck, title: 'Complimentary shipping', copy: 'On all orders over ₹999' },
  { icon: RotateCcw, title: '30-day returns', copy: 'Relaxed, no-questions policy' },
  { icon: ShieldCheck, title: '2-year warranty', copy: 'Covered on every essential' },
  { icon: BadgeCheck, title: 'Fairly made', copy: 'Small-batch, thoughtful partners' },
]

const testimonials = [
  {
    quote:
      'Every piece feels like it was chosen by someone with a real point of view. My Halcyon headphones and Arc lamp have completely changed how my desk feels.',
    name: 'Dnyaneshwar Patil',
    role: 'Product designer · Pune',
    initials: 'DP',
    product: 'Halcyon Pro Headphones',
  },
  {
    quote:
      'The ordering experience was as considered as the products themselves. Clear delivery estimates, beautiful packaging, and a candle that smells like a cabin in the best way.',
    name: 'Yash Patil',
    role: 'Architect · Pune',
    initials: 'YP',
    product: 'Hearth Scented Candle',
  },
  {
    quote:
      'I came for the watch and stayed for the curation. UrbanCart is the rare shop where I actually want to read every product description.',
    name: 'Lokesh Chavan',
    role: 'Creative director · Pune',
    initials: 'LC',
    product: 'Meridian Automatic Watch',
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export default function HomePage() {
  useDocumentMeta({})
  const reduceMotion = useReducedMotion()
  const [subscribedEmail, setSubscribedEmail] = useState('')
  const catalog = useCatalog()

  // API mode reads the live catalogue; demo mode keeps the bundled dataset.
  const categories = DEMO_MODE ? demoCategories : catalog.categories
  const counts = DEMO_MODE ? demoCounts : catalog.counts
  const featured = DEMO_MODE ? getFeaturedProducts(4) : catalog.getFeaturedProducts(4)
  const trending = DEMO_MODE ? getTrendingProducts(4) : catalog.getTrendingProducts(4)
  const arrivals = DEMO_MODE ? getNewArrivals(4) : catalog.getNewArrivals(4)
  const heroWatch =
    (DEMO_MODE ? getProductBySlug('meridian-automatic-watch') : catalog.getProductBySlug('meridian-automatic-watch')) ||
    catalog.products[0]
  const heroHeadphones =
    (DEMO_MODE ? getProductBySlug('halcyon-pro-headphones') : catalog.getProductBySlug('halcyon-pro-headphones')) ||
    catalog.products[1]

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: '' },
    mode: 'onBlur',
  })

  const onSubscribe = async ({ email }) => {
    try {
      const result = await subscribeToNewsletter(email)
      setSubscribedEmail(result.email)
      reset()
      toast.success(
        'You are on the list',
        'Welcome to UrbanCart — watch your inbox for the good stuff.'
      )
    } catch (error) {
      setError('root', { message: error.message })
      toast.error('Subscription failed', error.message)
    }
  }

  const heroMotion = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: 'hidden',
          animate: 'show',
          variants: fadeUp,
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
        }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden pb-14 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-20">
        <div className="shell grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div>
            <motion.p {...heroMotion(0)} className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              New season · 2026 collection
            </motion.p>
            <AnimatedHeading
              as="h1"
              delay={0.05}
              className="mt-6 text-[2.4rem] font-semibold leading-[1.02] sm:text-5xl lg:text-[3.9rem] xl:text-[4.4rem]"
              lines={[{ text: 'The everyday,' }, { text: 'edited for India.', className: 'text-accent' }]}
            />
            <motion.p
              {...heroMotion(0.12)}
              className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8"
            >
              A tightly edited collection of audio, wearables and home essentials — chosen for
              honest materials, quiet design and the small pleasure of using them every day.
            </motion.p>
            <motion.div {...heroMotion(0.18)} className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                Shop the collection
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                to="/shop?sort=rating"
                className={buttonStyles({ variant: 'outline', size: 'lg' })}
              >
                Shop top rated
              </Link>
            </motion.div>
            <motion.div
              {...heroMotion(0.24)}
              className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3"
            >
              <div className="flex -space-x-2.5" aria-hidden="true">
                {['DP', 'YP', 'LC', 'PP'].map((initials, index) => (
                  <span
                    key={initials}
                    className="grid h-9 w-9 place-items-center rounded-full border-2 border-bg text-[10px] font-semibold text-ink"
                    style={{
                      background: ['#2b3a2a', '#3a2f25', '#273244', '#3a2a33'][index],
                    }}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-pop" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} size={13} fill="currentColor" />
                  ))}
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  <span className="font-semibold text-ink">4.8 / 5</span> from 3,400+ demo reviews
                </p>
              </div>
            </motion.div>
          </div>

          <motion.div
            className="relative mx-auto aspect-[4/5] w-full max-w-[540px]"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="absolute right-0 top-0 h-[86%] w-[78%] overflow-hidden rounded-3xl border border-line/10"
            >
              <SmartImage
                src={heroWatch?.images?.[0]}
                alt={heroWatch?.name || 'Featured product'}
                eager
                className="h-full w-full"
                sizes="(min-width: 1024px) 420px, 78vw"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/[0.45] via-transparent to-transparent"
                aria-hidden="true"
              />
              <div className="absolute right-4 top-4 w-[46%] sm:right-5 sm:top-5">
                <div className="glass-strong rounded-2xl p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-semibold normal-case tracking-normal text-accent-strong">
                      Editor&apos;s pick
                    </p>
                    <Link
                      to={`/product/${heroWatch?.slug || ''}`}
                      aria-label={`View ${heroWatch?.name || 'featured product'}`}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-accent-ink transition hover:brightness-105"
                    >
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="mt-1.5 font-display text-sm font-semibold leading-snug text-ink">
                    {heroWatch?.name}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="absolute bottom-[12%] left-0 w-[43%] overflow-hidden rounded-2xl border-[3px] border-bg shadow-soft"
            >
              <Link to={`/product/${heroHeadphones?.slug || ''}`} className="block">
                <SmartImage
                  src={heroHeadphones?.images?.[0]}
                  alt={heroHeadphones?.name || 'Second featured product'}
                  className="aspect-square w-full"
                  sizes="(min-width: 1024px) 230px, 43vw"
                />
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Perks */}
        <div className="shell mt-14 sm:mt-20">
          <Reveal className="glass grid gap-px overflow-hidden rounded-3xl sm:grid-cols-2 lg:grid-cols-4">
            {perks.map(({ icon: Icon, title, copy }) => (
              <div key={title} className="flex items-center gap-3.5 px-5 py-5 sm:px-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{title}</p>
                  <p className="text-xs text-muted">{copy}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Categories */}
      <section className="shell py-14 sm:py-20" aria-labelledby="categories-heading">
        <Reveal>
          <SectionHeading
            eyebrow="Browse by category"
            title="Find your next everyday favourite"
            description="Six tight edits, each with a clear point of view. No endless aisles — just the pieces worth your attention."
            id="categories-heading"
            action={
              <Link to="/shop" className={buttonStyles({ variant: 'outline' })}>
                View all products
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>
        <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <StaggerItem key={category.slug}>
              <Link
                to={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-3xl border border-line/10"
              >
                <SmartImage
                  src={category.image}
                  alt={`${category.name} collection`}
                  className="h-full w-full"
                  imageClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/5"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-5 bottom-5 sm:inset-x-6 sm:bottom-6">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold normal-case tracking-normal text-white/[0.65]">
                        {counts[category.slug]} products
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                        {category.name}
                      </h3>
                      <p className="mt-1.5 hidden max-w-xs text-sm leading-6 text-white/70 sm:block">
                        {category.description}
                      </p>
                    </div>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/[0.12] text-white backdrop-blur-md transition duration-300 group-hover:bg-accent group-hover:text-accent-ink">
                      <ArrowUpRight size={19} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Featured */}
      <section className="shell py-14 sm:py-20" aria-labelledby="featured-heading">
        <Reveal>
          <SectionHeading
            eyebrow="Curated for you"
            title="The pieces we reach for most"
            description="Four essentials our team keeps coming back to — and the ones you are most likely to recommend to a friend."
            id="featured-heading"
            action={
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-accent-strong"
              >
                Shop all products
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <StaggerItem key={product.id} className="h-full">
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Promo */}
      <section className="shell py-6 sm:py-10">
        <Reveal className="relative grid overflow-hidden rounded-5xl border border-line bg-surface lg:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <p className="eyebrow">
              <Sparkles size={13} className="text-accent-strong" aria-hidden="true" />A little welcome gift
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-[1.05] sm:text-4xl lg:text-[2.9rem]">
              Your first listen,
              <br />
              <span className="text-accent-strong">10% lighter.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              New to UrbanCart? Take 10% off your first order — from a single candle to a complete desk
              reset. Apply the code in your bag and it is deducted straight away.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-accent/50 bg-accent/10 px-4 py-2 font-mono text-sm font-semibold tracking-normal text-accent-strong">
                WELCOME10
              </span>
              <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                Start shopping
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted">
              Demo coupon · one per order · cannot be combined with other codes. ₹300 off over
              ₹1,999 with SAVE20.
            </p>
          </div>
          <div className="relative min-h-[280px] overflow-hidden sm:min-h-[380px]">
            <SmartImage
              src="/products/1505740420928-5e560c06d30e.jpg"
              alt="Halcyon Pro Headphones in midnight black on a warm yellow backdrop"
              className="absolute inset-0 h-full w-full"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-surface via-surface/20 to-transparent lg:bg-gradient-to-r"
              aria-hidden="true"
            />
            <div className="glass-strong absolute bottom-5 right-5 rounded-2xl px-4 py-3 sm:bottom-7 sm:right-7">
              <p className="text-[10px] font-semibold normal-case tracking-normal text-muted">
                Member favourite
              </p>
              <p className="mt-0.5 font-display text-sm font-semibold text-ink">
                Halcyon Pro · {formatPrice(heroHeadphones?.price || 0)}
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Trending */}
      <section className="shell py-14 sm:py-20" aria-labelledby="trending-heading">
        <Reveal>
          <SectionHeading
            eyebrow="Trending now"
            title="What everyone is talking about"
            description="Ranked by what our community is adding to their bags this week."
            id="trending-heading"
            action={
              <Link
                to="/shop?sort=rating"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-accent-strong"
              >
                Shop top rated
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((product) => (
            <StaggerItem key={product.id} className="h-full">
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* New arrivals */}
      <section className="shell py-14 sm:py-20" aria-labelledby="arrivals-heading">
        <Reveal>
          <SectionHeading
            eyebrow="Just landed"
            title="New arrivals, fresh from the studio"
            description="The latest additions to the UrbanCart edit — small batches, released as they are ready."
            id="arrivals-heading"
            action={
              <Link
                to="/shop?sort=newest"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-accent-strong"
              >
                Shop new arrivals
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {arrivals.map((product) => (
            <StaggerItem key={product.id} className="h-full">
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Testimonials */}
      <section className="shell py-14 sm:py-20" aria-labelledby="testimonials-heading">
        <Reveal>
          <SectionHeading
            eyebrow="From the community"
            title="Loved in real life"
            description="A few notes from people who live with these objects every day. Demo reviews, real sentiment."
            id="testimonials-heading"
            align="center"
          />
        </Reveal>
        <Stagger className="mt-12 grid gap-5 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <StaggerItem
              key={testimonial.name}
              as="figure"
              className="glass flex h-full flex-col rounded-4xl p-6 sm:p-7"
            >
              <Quote size={26} className="text-accent-strong" aria-hidden="true" />
              <div
                className="mt-4 flex items-center gap-1 text-pop"
                aria-label="Rated 5 out of 5"
              >
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star key={star} size={14} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-[15px] leading-7 text-ink/90">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-line/10 pt-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent/[0.15] text-xs font-semibold text-accent-strong">
                  {testimonial.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{testimonial.name}</p>
                  <p className="truncate text-xs text-muted">{testimonial.role}</p>
                </div>
              </figcaption>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Newsletter */}
      <section className="shell pb-6 pt-8 sm:pb-12 sm:pt-12" aria-labelledby="newsletter-heading">
        <Reveal className="relative overflow-hidden rounded-5xl bg-accent px-6 py-12 text-accent-ink sm:px-12 sm:py-16 lg:px-20">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[28px] border-accent-ink/[0.07]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-accent-ink/[0.06]"
            aria-hidden="true"
          />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-[11px] font-semibold normal-case tracking-normal text-accent-ink/[0.65]">
                The UrbanCart letter
              </p>
              <h2
                id="newsletter-heading"
                className="mt-4 text-3xl font-semibold leading-[1.02] sm:text-4xl lg:text-5xl"
              >
                Good things, occasionally.
              </h2>
              <p className="mt-4 max-w-lg text-[15px] leading-7 text-accent-ink/80">
                Early access to new arrivals, studio notes and members-only offers. One thoughtful
                email a fortnight — never noise.
              </p>
            </div>

            <div>
              {subscribedEmail ? (
                <div className="rounded-3xl bg-accent-ink/[0.08] p-6" role="status">
                  <CheckCircle2 size={28} aria-hidden="true" />
                  <h3 className="mt-3 font-display text-xl font-semibold">You&apos;re on the list.</h3>
                  <p className="mt-1.5 text-sm leading-6 text-accent-ink/75">
                    A welcome note is on its way to{' '}
                    <span className="font-semibold">{subscribedEmail}</span>. (Demo only — nothing
                    was actually sent.)
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubscribedEmail('')}
                    className="mt-4 text-sm font-semibold underline underline-offset-4 transition hover:opacity-70"
                  >
                    Use a different email
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubscribe)} noValidate className="space-y-2">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <div className="flex flex-col gap-2.5 rounded-3xl bg-accent-ink/[0.08] p-2 sm:flex-row sm:items-center sm:rounded-full">
                    <span className="hidden pl-4 text-accent-ink/60 sm:block">
                      <Mail size={18} aria-hidden="true" />
                    </span>
                    <input
                      id="newsletter-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={errors.email ? 'true' : 'false'}
                      aria-describedby={errors.email ? 'newsletter-email-error' : 'newsletter-hint'}
                      disabled={isSubmitting}
                      {...register('email')}
                      className="h-12 min-w-0 flex-1 rounded-full border-0 bg-transparent px-4 text-[15px] font-medium text-accent-ink placeholder:text-accent-ink/50 focus:outline-none focus:ring-0 disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-bg transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                          Joining…
                        </>
                      ) : (
                        <>
                          Subscribe
                          <ArrowRight size={16} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                  {errors.email && (
                    <p
                      id="newsletter-email-error"
                      role="alert"
                      className="px-2 text-sm font-medium text-red-700"
                    >
                      {errors.email.message}
                    </p>
                  )}
                  {errors.root && (
                    <p role="alert" className="px-2 text-sm font-medium text-red-700">
                      {errors.root.message}
                    </p>
                  )}
                  <p id="newsletter-hint" className="px-2 text-xs text-accent-ink/[0.65]">
                    Demo only — your email stays in this browser. Unsubscribe anytime.
                  </p>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
