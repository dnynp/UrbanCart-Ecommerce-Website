import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * Responsive, lazy-loaded image with a shimmer placeholder and graceful
 * fallback if the asset fails to load. State is tracked per-URL so swapping
 * the `src` automatically returns to the loading state without an effect.
 */
export default function SmartImage({
  src,
  alt,
  className,
  imageClassName,
  eager = false,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
}) {
  const [loadedSrc, setLoadedSrc] = useState(null)
  const [failedSrc, setFailedSrc] = useState(null)

  const failed = failedSrc === src
  const loaded = loadedSrc === src

  return (
    <div className={cn('relative overflow-hidden bg-raised', className)}>
      {!loaded && !failed && (
        <div className="skeleton absolute inset-0 rounded-none" aria-hidden="true" />
      )}
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-2 bg-raised text-muted"
        >
          <ImageOff size={24} aria-hidden="true" />
          <span className="text-[11px] font-medium normal-case tracking-widest">
            Image unavailable
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          sizes={sizes}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={cn(
            'h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out',
            loaded ? 'opacity-100' : 'opacity-0',
            imageClassName
          )}
        />
      )}
    </div>
  )
}
