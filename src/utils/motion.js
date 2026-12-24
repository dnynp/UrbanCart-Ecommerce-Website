/**
 * Central motion tokens. Reuse these instead of scattering durations and
 * easings through components, so the whole site moves at one tempo.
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

/** Viewport config shared by scroll reveals: animate once, slightly early. */
export const revealViewport = {
  once: true,
  amount: 0.15,
  margin: '0px 0px -6% 0px',
}
