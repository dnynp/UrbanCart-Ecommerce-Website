import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Logo from '@/components/common/Logo'
import { useCatalog } from '@/hooks/useCatalog'

/* Minimal inline brand marks — kept local so the icon bundle stays tree-shakeable. */
function InstagramIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

function YoutubeIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10 9.2l5 2.8-5 2.8V9.2z" fill="currentColor" stroke="none" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path
        d="M7.5 10.5v6M7.5 7.6v.1M11.5 16.5v-3.4a2 2 0 014 0v3.4M11.5 10.5v6"
        strokeLinecap="round"
      />
    </svg>
  )
}

const buildColumns = (categories) => [
  {
    title: 'Shop',
    links: categories.slice(0, 5).map((category) => ({
      label: category.name,
      to: `/shop?category=${encodeURIComponent(category.name)}`,
    })),
  },
  {
    title: 'Company',
    links: [
      { label: 'About UrbanCart', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Your profile', to: '/profile' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Shipping & returns', to: '/policies/shipping-returns' },
      { label: 'Privacy policy', to: '/policies/privacy' },
      { label: 'Terms of service', to: '/policies/terms' },
      { label: 'Demo accounts', to: '/policies/demo' },
    ],
  },
]

const socials = [
  { label: 'Instagram', href: 'https://www.instagram.com/', icon: InstagramIcon },
  { label: 'YouTube', href: 'https://www.youtube.com/', icon: YoutubeIcon },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/', icon: LinkedinIcon },
]

export default function Footer() {
  const { categories } = useCatalog()
  const columns = buildColumns(categories)

  return (
    <footer className="mt-24 border-t border-line/[0.08] bg-surface/50">
      <div className="shell py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-[15px] leading-7 text-muted">
              Considered objects for everyday life. We curate a small collection of audio,
              workspace, home and wellness essentials — chosen for how they feel to use, not how
              loudly they shout.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`${label} (opens in a new tab)`}
                  className="grid h-10 w-10 place-items-center rounded-full border border-line/[0.12] text-muted transition hover:border-accent/40 hover:text-ink"
                >
                  <Icon size={17} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-xs font-semibold normal-case tracking-normal text-ink">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to} className="text-sm text-muted transition hover:text-ink">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} UrbanCart. A fictional storefront built as a front-end
            portfolio demo.
          </p>
          <Link
            to="/policies/demo"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-ink"
          >
            No real payments · demo data only
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  )
}
