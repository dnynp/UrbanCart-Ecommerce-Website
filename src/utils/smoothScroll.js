/**
 * Bridge between the mounted Lenis instance and non-React helpers such as the
 * body-scroll lock. Keeps the smooth-scroll dependency optional at runtime.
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
 * The admin console uses native document scrolling inside its own shell, so
 * Lenis is bypassed for `/admin` routes instead of fighting sticky panels.
 */
export function shouldBypassSmoothScroll(pathname = '') {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}
