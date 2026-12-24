import { Link, useParams } from 'react-router-dom'
import { ArrowRight, FileText, ShieldCheck } from 'lucide-react'
import { getPolicyBySlug, policies } from '@/data/policies'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/utils/cn'
import { buttonStyles } from '@/utils/buttonStyles'
import EmptyState from '@/components/common/EmptyState'

export default function PoliciesPage() {
  const { section } = useParams()
  const policy = section ? getPolicyBySlug(section) : null
  const isIndex = !section

  useDocumentMeta({
    title: policy ? policy.title : isIndex ? 'Store policies' : 'Policy not found',
    description: policy
      ? `${policy.title} for UrbanCart — ${policy.summary}`
      : 'Read the UrbanCart demo store policies: how the demo works, shipping and returns, privacy and terms of service.',
  })

  if (!policy && !isIndex) {
    return (
      <div className="shell py-20 sm:py-28">
        <EmptyState
          icon={FileText}
          title="We couldn't find that policy"
          description="The page you were looking for may have moved. You can browse all of our policy documents instead."
          action={
            <Link to="/policies/demo" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
              How the demo works
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="shell pb-8 pt-8 sm:pt-12">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs font-medium text-muted"
      >
        <Link to="/" className="transition hover:text-ink">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink" aria-current="page">
          {policy ? 'Policies' : 'Policies'}
        </span>
      </nav>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] xl:gap-12">
        <aside
          className="glass rounded-4xl p-5 sm:p-6 lg:sticky lg:top-28"
          aria-label="Policy documents"
        >
          <p className="flex items-center gap-2 text-[11px] font-semibold normal-case tracking-normal text-ink">
            <ShieldCheck size={15} className="text-accent-strong" aria-hidden="true" />
            The fine print
          </p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Everything you need to know about how this demo works and how we would look after you in
            a live store.
          </p>
          <nav className="mt-5">
            <ul className="space-y-1.5">
              {policies.map((entry) => {
                const active = policy?.slug === entry.slug
                return (
                  <li key={entry.slug}>
                    <Link
                      to={`/policies/${entry.slug}`}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition',
                        active
                          ? 'bg-accent text-accent-ink'
                          : 'text-muted hover:bg-line/[0.06] hover:text-ink'
                      )}
                    >
                      {entry.title}
                      <ArrowRight
                        size={14}
                        className={cn('shrink-0 transition', active ? 'opacity-100' : 'opacity-0')}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="mt-6 rounded-2xl border border-line/10 bg-white/[0.04] p-4 text-xs leading-5 text-muted">
            This is a fictional demo storefront. Policies are illustrative and not legal advice.
          </div>
        </aside>

        <div>
          {isIndex ? (
            <div>
              <p className="eyebrow">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Policies & demo notes
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.0] sm:text-5xl">
                Clear, plain and honest.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-muted">
                UrbanCart is a front-end demonstration, so the most important policy is simple: nothing
                here is real. These pages explain the demo, how delivery and returns would work in a
                live store, and what stays in your browser.
              </p>
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {policies.map((entry) => (
                  <Link
                    key={entry.slug}
                    to={`/policies/${entry.slug}`}
                    className="group surface-card p-6 transition hover:border-accent/30"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
                      <FileText size={19} aria-hidden="true" />
                    </span>
                    <h2 className="mt-5 text-xl font-semibold transition group-hover:text-accent-strong">
                      {entry.title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-muted">{entry.summary}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                      Read more
                      <ArrowRight
                        size={15}
                        className="transition group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <article className="glass rounded-5xl p-6 sm:p-10 lg:p-12">
              <header className="border-b border-line/10 pb-8">
                <p className="eyebrow">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  Last updated · {policy.updated}
                </p>
                <h1 className="mt-4 text-3xl font-semibold leading-[1.05] sm:text-4xl lg:text-5xl">
                  {policy.title}
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-8 text-muted sm:text-lg">
                  {policy.intro}
                </p>
              </header>

              {policy.slug === 'demo' && (
                <div className="mt-8 flex items-start gap-3 rounded-3xl border border-accent/25 bg-accent/[0.07] p-5">
                  <ShieldCheck
                    size={20}
                    className="mt-0.5 shrink-0 text-accent-strong"
                    aria-hidden="true"
                  />
                  <p className="text-sm leading-6 text-ink/90">
                    <span className="font-semibold">No real payments, accounts or deliveries.</span>{' '}
                    Every figure and confirmation on this site is simulated inside your browser.
                  </p>
                </div>
              )}

              <div className="prose-urbancart mt-9">
                {policy.blocks.map((block) => (
                  <section key={block.heading}>
                    <h2>{block.heading}</h2>
                    {block.paragraphs?.map((paragraph) => (
                      <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                    ))}
                    {block.list && (
                      <ul>
                        {block.list.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              <footer className="mt-10 flex flex-col gap-4 border-t border-line/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">Questions about this policy?</p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/contact" className={buttonStyles({ variant: 'outline' })}>
                    Contact us
                  </Link>
                  <Link to="/faq" className={buttonStyles({ variant: 'primary' })}>
                    Read the FAQ
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </footer>
            </article>
          )}
        </div>
      </div>
    </div>
  )
}
