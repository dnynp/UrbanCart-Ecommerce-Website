/**
 * Runtime mode flags.
 *
 * When `VITE_API_BASE_URL` is configured the storefront talks to the Spring
 * Boot API. Without it (unit tests, offline previews, E2E) the bundled demo
 * dataset and browser-local services are used, so the original experience
 * keeps working with no backend. `VITE_DEMO_MODE=true` forces demo mode even
 * when an API URL is present.
 */
export const DEMO_MODE =
  import.meta.env.MODE === 'test' ||
  import.meta.env.MODE === 'demo' ||
  import.meta.env.VITE_DEMO_MODE === 'true' ||
  !import.meta.env.VITE_API_BASE_URL
