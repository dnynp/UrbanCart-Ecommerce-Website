import { useEffect } from 'react'
import { ReactLenis, useLenis } from 'lenis/react'
import { useReducedMotion } from 'framer-motion'
import 'lenis/dist/lenis.css'
import { useLocation } from 'react-router-dom'
import { setActiveLenis, shouldBypassSmoothScroll } from '@/utils/smoothScroll'

/**
 * Keeps the mounted Lenis instance reachable from the scroll-lock helper.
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
 * Buttery, native-backed smooth scrolling on wheel/trackpad only.
 * Touch devices keep their native momentum scrolling, and visitors who ask
 * for reduced motion get plain instant scrolling with no extra work.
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
