import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import SmartImage from '@/components/common/SmartImage'
import { cn } from '@/utils/cn'

export default function ProductGallery({ images = [], name, badgeSlot = null }) {
  const [active, setActive] = useState(0)
  const reduceMotion = useReducedMotion()
  const total = images.length
  const current = images[active] || images[0]

  const go = (direction) => setActive((index) => (index + direction + total) % total)

  return (
    <div>
      <div className="group relative aspect-square overflow-hidden rounded-4xl border border-line/10 bg-raised">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current}
            initial={reduceMotion ? false : { opacity: 0, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full"
          >
            <SmartImage
              src={current}
              alt={`${name} — view ${active + 1} of ${total}`}
              eager
              className="h-full w-full"
              imageClassName="transition-transform duration-[1200ms] ease-out"
              sizes="(min-width: 1024px) 55vw, 100vw"
            />
          </motion.div>
        </AnimatePresence>

        {badgeSlot && (
          <div className="absolute left-5 top-5 z-10 flex flex-wrap gap-2">{badgeSlot}</div>
        )}

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="glass absolute left-4 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-ink transition hover:bg-line/[0.12]"
            >
              <ChevronLeft size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="glass absolute right-4 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-ink transition hover:bg-line/[0.12]"
            >
              <ChevronRight size={19} aria-hidden="true" />
            </button>
            <span className="glass absolute bottom-4 right-4 z-10 rounded-full px-3 py-1 text-[11px] font-semibold tabular-nums text-ink">
              {active + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="mt-4 flex gap-3" role="group" aria-label={`${name} image gallery`}>
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1} of ${total}`}
              aria-current={index === active}
              className={cn(
                'relative aspect-square w-20 overflow-hidden rounded-2xl border transition duration-200 sm:w-24',
                index === active
                  ? 'border-accent ring-2 ring-accent/30'
                  : 'border-line/10 opacity-65 hover:opacity-100'
              )}
            >
              <SmartImage src={image} alt="" className="h-full w-full" sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
