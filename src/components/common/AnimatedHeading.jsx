import { motion, useReducedMotion } from 'framer-motion'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { motionTokens } from '@/utils/motion'
import { cn } from '@/utils/cn'

/**
 * Blur-in headline inspired by React Bits' BlurText, built on the project's
 * existing Motion dependency. Words rise and sharpen in sequence while the
 * heading keeps a clean accessible name for assistive tech.
 *
 * `lines` accepts strings or { text, className } objects for per-line accents.
 */
export default function AnimatedHeading({
  as: Tag = 'h2',
  lines = [],
  className,
  lineClassName,
  delay = 0,
  stagger = 0.055,
}) {
  const reduceMotion = useReducedMotion()
  const compact = useMediaQuery('(max-width: 639px)')
  const normalized = lines.map((line) => (typeof line === 'string' ? { text: line } : line))
  const label = normalized.map((line) => line.text).join(' ')

  if (reduceMotion) {
    return (
      <Tag className={className} aria-label={label}>
        {normalized.map((line, index) => (
          <span key={index} className={cn('block', lineClassName, line.className)}>
            {line.text}
            {index < normalized.length - 1 ? ' ' : null}
          </span>
        ))}
      </Tag>
    )
  }

  return (
    <Tag className={className} aria-label={label}>
      <span aria-hidden="true">
        {normalized.map((line, lineIndex) => {
          const words = line.text.split(' ')
          const offset = normalized
            .slice(0, lineIndex)
            .reduce((total, entry) => total + entry.text.split(' ').length, 0)

          return (
            <span key={lineIndex} className={cn('block', lineClassName, line.className)}>
              {words.map((word, index) => {
                const order = offset + index
                return (
                  <span key={`${word}-${index}`}>
                    <motion.span
                      className="inline-block will-change-transform"
                      initial={{
                        opacity: 0,
                        y: compact ? motionTokens.distance.sm : motionTokens.distance.lg,
                        filter: compact ? 'blur(0px)' : 'blur(10px)',
                      }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{
                        duration: motionTokens.duration.slow,
                        delay: delay + order * stagger,
                        ease: motionTokens.easing.smooth,
                      }}
                    >
                      {word}
                    </motion.span>
                    {index < words.length - 1 ? ' ' : null}
                  </span>
                )
              })}
              {lineIndex < normalized.length - 1 ? ' ' : null}
            </span>
          )
        })}
      </span>
    </Tag>
  )
}
