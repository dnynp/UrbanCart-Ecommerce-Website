import { BadgeCheck } from 'lucide-react'
import RatingStars from '@/components/common/RatingStars'
import Reveal, { Stagger, StaggerItem } from '@/components/common/Reveal'
import { formatDate } from '@/utils/format'

export default function ProductReviews({ product }) {
  return (
    <Reveal
      as="section"
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-28"
    >
      <div className="grid gap-8 lg:grid-cols-[0.85fr_2fr]">
        <Reveal className="glass h-fit rounded-4xl p-6 sm:p-7" delay={0.05}>
          <p className="eyebrow">Customer reviews</p>
          <h2 id="reviews-heading" className="mt-3 text-2xl font-semibold">
            What owners say
          </h2>
          <div className="mt-6 flex items-end gap-3">
            <span className="font-display text-5xl font-semibold leading-none tracking-tight text-ink">
              {product.rating.toFixed(1)}
            </span>
            <div className="pb-1">
              <RatingStars rating={product.rating} size={16} showValue={false} />
              <p className="mt-1 text-xs text-muted">
                Based on {product.reviewCount.toLocaleString('en-IN')} reviews
              </p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-muted">
            Reviews are illustrative demo content. Every purchase includes our 30-day return window
            and a 2-year limited warranty unless noted otherwise.
          </p>
        </Reveal>

        <Stagger as="ul" className="space-y-4" delay={0.08}>
          {(product.reviews || []).map((review) => (
            <StaggerItem key={review.id} as="li" className="surface-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                    {review.author}
                    <BadgeCheck size={15} className="text-accent-strong" aria-hidden="true" />
                    <span className="text-[11px] font-medium text-accent-strong">Verified demo buyer</span>
                  </p>
                  <div className="mt-1.5">
                    <RatingStars rating={review.rating} showValue={false} size={13} />
                  </div>
                </div>
                <time dateTime={review.date} className="text-xs text-muted">
                  {formatDate(review.date)}
                </time>
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-ink">{review.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{review.body}</p>
            </StaggerItem>
          ))}
          {(product.reviews || []).length === 0 && (
            <StaggerItem as="li" className="surface-card p-5 text-sm text-muted sm:p-6">
              No written reviews yet. Be the first to share your experience after your order
              arrives.
            </StaggerItem>
          )}
        </Stagger>
      </div>
    </Reveal>
  )
}
