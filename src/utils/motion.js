/**
 * Shared motion values for the site. Keeping durations and easing here helps
 * every interaction feel like part of the same experience.
 */
export const motionTokens = {
  duration: {
    fast: 0.28,
    normal: 0.55,
    slow: 0.7,
  },
  easing: {
    smooth: [0.22, 1, 0.36, 1],
  },
  distance: {
    sm: 10,
    md: 18,
    lg: 28,
  },
  stagger: 0.07,
}

/** Shared viewport settings for reveals that should animate once, just before entering view. */
export const revealViewport = {
  once: true,
  amount: 0.15,
  margin: '0px 0px -6% 0px',
}
