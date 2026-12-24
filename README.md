# UrbanCart

A polished, responsive e-commerce storefront built with React, Vite, Tailwind CSS, and Zustand. UrbanCart provides a complete shopping experience—from product discovery through checkout—alongside a role-protected admin workspace for store operations.

## Highlights

- Responsive storefront with light and dark themes
- Product catalogue with search, filtering, sorting, pagination, and related products
- Product detail pages with image galleries, reviews, ratings, and quantity controls
- Persistent cart, wishlist, recently viewed products, and coupon support
- Authentication flows, customer profiles, and order history
- Checkout and order-confirmation experience
- Role-protected admin area for orders, products, inventory, customers, reviews, coupons, and catalogue management
- Offline demo mode with browser-local data, plus optional API integration
- Accessibility-minded UI primitives, loading states, error boundaries, transitions, and toast feedback
- Unit, component, and Playwright end-to-end test coverage

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, React Router 7, Tailwind CSS |
| State & forms | Zustand, React Hook Form, Zod |
| Motion & UX | Framer Motion, Lenis, Lucide React |
| Tooling | Vite, ESLint, Prettier |
| Testing | Vitest, Testing Library, Playwright |

## Getting started

### Prerequisites

- Node.js 20 or later
- npm 10 or later

### Installation

```bash
git clone https://github.com/dnynp/UrbanCart-Ecommerce-Website.git
cd UrbanCart-Ecommerce-Website
npm install
```

### Run locally

```bash
npm run dev
```

Vite will print the local URL, typically `http://localhost:5173`.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create an optimized production build. |
| `npm run build:demo` | Build explicitly in offline demo mode. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint checks. |
| `npm run format:check` | Check code formatting with Prettier. |
| `npm run format` | Apply Prettier formatting. |
| `npm test` | Run the Vitest suite once. |
| `npm run test:watch` | Run unit tests in watch mode. |
| `npm run test:e2e` | Run the Playwright end-to-end suite. |

## API and demo mode

UrbanCart works immediately with its bundled demo data. To connect an API, copy the environment template and adjust it for your server:

```powershell
Copy-Item .env.example .env.local
```

```env
VITE_API_BASE_URL=/api/v1
VITE_API_PROXY_TARGET=http://localhost:8080
VITE_DEMO_MODE=false
```

Leaving `VITE_API_BASE_URL` unset enables the offline demo experience. Set `VITE_DEMO_MODE=true` to force demo mode even when an API URL is configured. `.env.local` is intentionally ignored by Git.

## Project structure

```text
src/
├── components/    # Reusable storefront, cart, layout, and admin UI
├── context/       # Zustand stores for session, cart, catalogue, UI, and more
├── data/          # Demo catalogue and static application data
├── hooks/         # Shared React hooks
├── layouts/       # Storefront and admin application shells
├── pages/         # Route-level storefront and admin screens
├── routes/        # Public, protected, and admin route definitions
├── services/      # API clients, mappers, and demo-service implementations
├── styles/        # Global styles and Tailwind entry points
└── utils/         # Validation, pricing, filtering, and other helpers
public/            # Brand assets, product images, SEO files
tests/e2e/         # Playwright browser tests
```

## Quality checks

Before submitting changes, run:

```bash
npm run lint
npm test
npm run build
```

Run `npm run test:e2e` after installing the Playwright browser dependencies if you are validating browser flows locally.

## Deployment

The repository includes configuration for both Netlify and Vercel. Build with `npm run build` and deploy the generated `dist/` directory, or connect the repository to either platform and use the included configuration.

## License

This project is available for personal and educational use. Add a formal license file before using it in a different context.
