import { motion, useReducedMotion } from 'framer-motion'
import { motionTokens, revealViewport } from '@/utils/motion'

/**
 * Subtle scroll-reveal wrapper. Content stays fully visible when the visitor
 * prefers reduced motion (or when JS animation is disabled).
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  y = motionTokens.distance.md,
  as = 'div',
  amount = revealViewport.amount,
  once = true,
  ...rest
}) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    const Tag = as
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    )
  }

  const MotionTag = motion[as] || motion.div
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ ...revealViewport, amount, once }}
      transition={{
        duration: motionTokens.duration.normal,
        delay,
        ease: motionTokens.easing.smooth,
      }}
      {...rest}
    >
      {children}
    </MotionTag>
  )
}

/**
 * Parent for staggered lists and grids. Wrap each item in <StaggerItem>.
 * `delay` shifts the start of the whole sequence; `stagger` is the gap
 * between consecutive items (default 0.07s, within ECC's 0.05–0.10s range).
 */
export function Stagger({
  children,
  className,
  delay = 0,
  stagger = motionTokens.stagger,
  amount = revealViewport.amount,
  once = true,
  as = 'div',
  ...rest
}) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    const Tag = as
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    )
  }

  const MotionTag = motion[as] || motion.div
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ ...revealViewport, amount, once }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      {...rest}
    >
      {children}
    </MotionTag>
  )
}

/** Child of <Stagger>; rises and fades in sequence. */
export function StaggerItem({
  children,
  className,
  as = 'div',
  y = motionTokens.distance.md,
  ...rest
}) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    const Tag = as
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    )
  }

  const MotionTag = motion[as] || motion.div
  return (
    <MotionTag
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        show: {
          opacity: 1,
          y: 0,
          transition: {
            duration: motionTokens.duration.normal,
            ease: motionTokens.easing.smooth,
          },
        },
      }}
      {...rest}
    >
      {children}
    </MotionTag>
  )
}
