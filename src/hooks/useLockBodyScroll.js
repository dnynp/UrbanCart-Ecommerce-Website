import { useEffect } from 'react'
import { startSmoothScroll, stopSmoothScroll } from '@/utils/smoothScroll'

let lockCount = 0
let previousOverflow = ''

function acquireLock() {
  if (typeof document === 'undefined') return
  if (lockCount === 0) {
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    stopSmoothScroll()
  }
  lockCount += 1
}

function releaseLock() {
  if (typeof document === 'undefined') return
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) {
    document.body.style.overflow = previousOverflow
    startSmoothScroll()
  }
}

/** Stops the page behind an open drawer, modal, or mobile menu from scrolling. */
export function useLockBodyScroll(locked = true) {
  useEffect(() => {
    if (!locked) return undefined
    acquireLock()
    return releaseLock
  }, [locked])
}
