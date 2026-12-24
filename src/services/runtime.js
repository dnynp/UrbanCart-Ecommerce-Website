/**
 * Flags that decide whether the app uses the API or local demo data.
 *
 * With `VITE_API_BASE_URL`, the storefront uses the Spring Boot API. Without
 * it, unit tests and offline previews use bundled data and browser-local
 * services. Set `VITE_DEMO_MODE=true` to use demo mode even with an API URL.
 */
export const DEMO_MODE =
  import.meta.env.MODE === 'test' ||
  import.meta.env.MODE === 'demo' ||
  import.meta.env.VITE_DEMO_MODE === 'true' ||
  !import.meta.env.VITE_API_BASE_URL
