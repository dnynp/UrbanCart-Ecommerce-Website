import { Link } from 'react-router-dom'
import { ArrowRight, Award, Compass, HeartHandshake, Leaf, Search, Sparkles } from 'lucide-react'
import SmartImage from '@/components/common/SmartImage'
import SectionHeading from '@/components/common/SectionHeading'
import Reveal, { Stagger, StaggerItem } from '@/components/common/Reveal'
import { buttonStyles } from '@/utils/buttonStyles'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const stats = [
  { value: '25', label: 'Pieces in the edit' },
  { value: '6', label: 'Considered categories' },
  { value: '4.8', label: 'Average demo rating' },
  { value: '30', label: 'Day no-fuss returns' },
]

const values = [
  {
    icon: Compass,
    title: 'Curation over catalogue',
    copy: 'We would rather know 25 pieces deeply than list 2,500. Every item has to earn its place through daily use, not a trend report.',
  },
  {
    icon: Leaf,
    title: 'Materials that age well',
    copy: 'Organic cotton, vegetable-tanned leather, recycled canvas, solid oak. We look for finishes that get better with time, not ones that peel.',
  },
  {
    icon: Award,
    title: 'Quiet design',
    copy: 'No shouty logos, no feature soup. The best objects in your home should feel like they have always been there.',
  },
  {
    icon: HeartHandshake,
    title: 'Partners we know',
    copy: 'We work with small studios and family-run makers, and we pay them fairly. Fewer, closer relationships make better products.',
  },
]

const steps = [
  {
    number: '01',
    title: 'We live with it first',
    copy: 'Before a product reaches the edit, our team uses it for weeks — at the desk, in the kitchen, on the commute. If we stop reaching for it, it is out.',
  },
  {
    number: '02',
    title: 'We ask harder questions',
    copy: 'Where was it made? What happens at the end of its life? Can it be repaired? We choose partners who welcome those questions.',
  },
  {
    number: '03',
    title: 'We keep it simple for you',
    copy: 'Clear pricing, honest descriptions, a 30-day return window and a two-year warranty. The boring parts done properly.',
  },
]

export default function AboutPage() {
  useDocumentMeta({
    title: 'About UrbanCart',
    description:
      'UrbanCart is a fictional design-forward storefront built to show how premium e-commerce can feel calm, considered and human.',
  })

  return (
    <div className="pb-8">
      <section className="shell pt-10 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Our story
            </p>
            <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.98] sm:text-6xl lg:text-[4.25rem]">
              Fewer things.
              <br />
              <span className="text-ink">Better chosen.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">
              UrbanCart began with a simple frustration: shopping online had become an endless scroll.
              So we built the opposite — a small, opinionated shop of objects worth owning, each one
              chosen to make an ordinary day feel a little more considered.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                Explore the edit
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/contact" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                Talk to us
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <SmartImage
              src="/products/1505740420928-5e560c06d30e.jpg"
              alt="Halcyon Pro Headphones on a yellow backdrop"
              className="aspect-[4/5] rounded-4xl border border-line/10 sm:rounded-5xl"
              sizes="(min-width: 1024px) 24vw, 50vw"
              eager
            />
            <div className="grid gap-4 pt-8 sm:pt-12">
              <SmartImage
                src="/products/1567538096630-e0c55bd6374c.jpg"
                alt="Solace Lounge Chair in ivory bouclé"
                className="aspect-square rounded-4xl border border-line/10 sm:rounded-5xl"
                sizes="(min-width: 1024px) 24vw, 50vw"
              />
              <SmartImage
                src="/products/1587829741301-dc798b83add3.jpg"
                alt="Slate Mechanical Keyboard on a bright desk"
                className="aspect-[4/3] rounded-4xl border border-line/10 sm:rounded-5xl"
                sizes="(min-width: 1024px) 24vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="shell pt-16 sm:pt-24">
        <Reveal className="glass grid gap-px overflow-hidden rounded-4xl sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="px-6 py-8 text-center sm:py-9">
              <p className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-2 text-xs font-semibold normal-case tracking-normal text-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="shell pt-20 sm:pt-28" aria-labelledby="values-heading">
        <Reveal>
          <SectionHeading
            eyebrow="What we stand for"
            title="Four principles, no exceptions"
            description="They shape what we stock, who we work with and how we look after you after you press checkout."
            id="values-heading"
          />
        </Reveal>
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2">
          {values.map(({ icon: Icon, title, copy }) => (
            <StaggerItem key={title} as="article" className="surface-card p-6 sm:p-8">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-[15px] leading-7 text-muted">{copy}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="shell pt-20 sm:pt-28" aria-labelledby="process-heading">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">
              <Sparkles size={13} className="text-accent-strong" aria-hidden="true" />
              How we choose
            </p>
            <h2
              id="process-heading"
              className="mt-4 text-3xl font-semibold leading-[1.08] sm:text-4xl lg:text-[2.75rem]"
            >
              A slow process for a calmer shelf.
            </h2>
            <p className="mt-5 text-[15px] leading-7 text-muted">
              Most shops start with a spreadsheet of what might sell. We start with what we actually
              use. It takes longer, but it means almost everything here has a reason to exist.
            </p>
            <SmartImage
              src="/products/1511081692775-05d0f180a065.jpg"
              alt="Warm café interior with pendant lights and shelves"
              className="mt-8 hidden aspect-[16/10] rounded-4xl border border-line/10 lg:block"
              sizes="40vw"
            />
          </Reveal>
          <Stagger as="ol" className="space-y-4" delay={0.08}>
            {steps.map((step) => (
              <StaggerItem key={step.number} as="li" className="surface-card flex gap-5 p-6 sm:p-8">
                <span className="font-display text-3xl font-semibold tracking-tight text-accent-strong">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-7 text-muted">{step.copy}</p>
                </div>
              </StaggerItem>
            ))}
            <StaggerItem
              as="li"
              className="flex items-start gap-3 rounded-3xl border border-dashed border-line/[0.15] p-6 text-sm leading-6 text-muted"
            >
              <Search size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
              <span>
                UrbanCart is a fictional brand created for this front-end demo. Products, reviews,
                makers and testimonials are illustrative, and no real orders are fulfilled.
              </span>
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      <section className="shell pt-20 sm:pt-28">
        <Reveal className="relative overflow-hidden rounded-5xl border border-line bg-surface px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="relative mx-auto max-w-2xl">
            <p className="eyebrow justify-center">Come say hello</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
              Find something worth keeping.
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-muted">
              Browse the edit, save what speaks to you, and ask us anything along the way. We are a
              small team and we answer like one.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                Shop the collection
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/contact" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                Contact us
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
