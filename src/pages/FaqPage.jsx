import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronDown, MessageSquare, Search, X } from 'lucide-react'
import { faqCategories, faqs } from '@/data/faq'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/utils/cn'
import { buttonStyles } from '@/utils/buttonStyles'
import Reveal, { Stagger, StaggerItem } from '@/components/common/Reveal'

function AccordionItem({ item, open, onToggle }) {
  const panelId = `faq-panel-${item.id}`
  const buttonId = `faq-button-${item.id}`
  return (
    <div className="surface-card overflow-hidden">
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-line/[0.03] sm:px-6"
        >
          <span className="font-display text-base font-semibold tracking-tight text-ink sm:text-lg">
            {item.question}
          </span>
          <span
            className={cn(
              'grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line/[0.12] transition duration-300',
              open ? 'rotate-180 border-accent bg-accent text-accent-ink' : 'text-muted'
            )}
            aria-hidden="true"
          >
            <ChevronDown size={16} />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-6 text-[15px] leading-7 text-muted sm:px-6">{item.answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FaqPage() {
  useDocumentMeta({
    title: 'Frequently asked questions',
    description:
      'Answers to common questions about UrbanCart delivery, products, warranty, returns, demo coupons and how this demo storefront handles your data.',
  })

  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState(faqs[0].id)

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return faqs
    return faqs.filter((item) =>
      [item.question, item.answer, item.category].join(' ').toLowerCase().includes(term)
    )
  }, [query])

  const grouped = useMemo(
    () =>
      faqCategories
        .map((category) => ({
          category,
          items: filtered.filter((item) => item.category === category),
        }))
        .filter((group) => group.items.length > 0),
    [filtered]
  )

  return (
    <div className="shell pb-8 pt-8 sm:pt-12">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="eyebrow justify-center">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Help centre
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.0] sm:text-5xl lg:text-6xl">
          Questions, answered.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted">
          Delivery, care, coupons and how the demo works — everything you might want to know before
          you add to bag.
        </p>

        <div className="relative mx-auto mt-8 max-w-xl">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="faq-search" className="sr-only">
            Search frequently asked questions
          </label>
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search questions, e.g. “returns” or “coupon”"
            className="field h-13 rounded-full pl-12 pr-11 text-[15px] [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear FAQ search"
              className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-line/[0.08] hover:text-ink"
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>
        <p className="mt-3 text-xs text-muted" role="status" aria-live="polite">
          {query.trim()
            ? `${filtered.length} ${filtered.length === 1 ? 'answer' : 'answers'} matching “${query.trim()}”`
            : `${faqs.length} answers across ${faqCategories.length} topics`}
        </p>
      </Reveal>

      <div className="mx-auto mt-12 max-w-3xl">
        {grouped.length === 0 ? (
          <Reveal className="glass rounded-4xl px-6 py-12 text-center">
            <p className="font-display text-xl font-semibold text-ink">
              No answers matched “{query.trim()}”.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              Try a simpler word like “shipping”, “warranty” or “account”, or get in touch and we
              will help directly.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setQuery('')}
                className={buttonStyles({ variant: 'primary' })}
              >
                Clear search
              </button>
              <Link to="/contact" className={buttonStyles({ variant: 'outline' })}>
                Contact support
              </Link>
            </div>
          </Reveal>
        ) : (
          <div className="space-y-10">
            {grouped.map((group) => (
              <Reveal
                as="section"
                key={group.category}
                aria-labelledby={`faq-${group.category.replace(/\W+/g, '-').toLowerCase()}`}
              >
                <h2
                  id={`faq-${group.category.replace(/\W+/g, '-').toLowerCase()}`}
                  className="mb-4 text-xs font-semibold normal-case tracking-normal text-muted"
                >
                  {group.category}
                </h2>
                <Stagger className="space-y-3" as="ul">
                  {group.items.map((item) => (
                    <StaggerItem key={item.id} as="li">
                      <AccordionItem
                        item={item}
                        open={openId === item.id}
                        onToggle={() =>
                          setOpenId((current) => (current === item.id ? null : item.id))
                        }
                      />
                    </StaggerItem>
                  ))}
                </Stagger>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <Reveal className="mx-auto mt-16 max-w-3xl">
        <div className="glass flex flex-col items-start gap-5 rounded-4xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
              <MessageSquare size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Still curious about something?
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-muted">
                Send us a note and a real person will get back to you — usually within one business
                day.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className={buttonStyles({ variant: 'primary', className: 'shrink-0' })}
          >
            Contact us
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </div>
  )
}
