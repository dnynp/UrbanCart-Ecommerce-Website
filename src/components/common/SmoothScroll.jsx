import { useEffect } from 'react'
import { ReactLenis, useLenis } from 'lenis/react'
import { useReducedMotion } from 'framer-motion'
import 'lenis/dist/lenis.css'
import { useLocation } from 'react-router-dom'
import { setActiveLenis, shouldBypassSmoothScroll } from '@/utils/smoothScroll'

/**
 * Makes the mounted Lenis instance available to the scroll-lock helper.
 */
function LenisBridge() {
  const lenis = useLenis()

  useEffect(() => {
    setActiveLenis(lenis)
    return () => setActiveLenis(null)
  }, [lenis])

  return null
}

/**
 * Smooths wheel and trackpad scrolling without changing touch-device behavior.
 * People who prefer reduced motion keep standard instant scrolling.
 */
export default function SmoothScroll({ children }) {
  const reduceMotion = useReducedMotion()
  const { pathname } = useLocation()

  if (reduceMotion || shouldBypassSmoothScroll(pathname)) return <>{children}</>

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
        autoRaf: true,
        anchors: false,
      }}
    >
      <LenisBridge />
      {children}
    </ReactLenis>
  )
}
