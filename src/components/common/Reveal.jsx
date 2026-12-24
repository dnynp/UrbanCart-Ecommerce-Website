import { motion, useReducedMotion } from 'framer-motion'
import { motionTokens, revealViewport } from '@/utils/motion'

/**
 * A subtle scroll-reveal wrapper. Content stays visible for people who prefer
 * reduced motion or browse without JavaScript animation.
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
 * Parent for staggered lists and grids; wrap each item in <StaggerItem>.
 * `delay` moves the full sequence, while `stagger` sets the gap between
 * items.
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

/** A <Stagger> child that rises and fades in as part of the sequence. */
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
