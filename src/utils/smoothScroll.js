/**
 * Lets non-React helpers, such as body-scroll locking, access the mounted
 * Lenis instance. Smooth scrolling remains optional at runtime.
 */
let activeLenis = null

export function setActiveLenis(lenis) {
  activeLenis = lenis || null
}

export function stopSmoothScroll() {
  activeLenis?.stop()
}

export function startSmoothScroll() {
  activeLenis?.start()
}

/**
 * The admin area relies on normal document scrolling for its sticky panels, so
 * Lenis is skipped on `/admin` routes.
 */
export function shouldBypassSmoothScroll(pathname = '') {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}
