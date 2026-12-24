import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useCatalog } from '@/hooks/useCatalog'
import SectionHeading from '@/components/common/SectionHeading'
import Reveal, { Stagger, StaggerItem } from '@/components/common/Reveal'
import ProductCard from './ProductCard'

export default function RelatedProducts({ product, limit = 4 }) {
  const { products } = useCatalog()
  const sameCategory = products.filter(
    (item) => item.id !== product.id && item.category === product.category
  )
  const sameBrand = products.filter(
    (item) =>
      item.id !== product.id && item.brand === product.brand && item.category !== product.category
  )
  const fill = products
    .filter(
      (item) => item.id !== product.id && !sameCategory.includes(item) && !sameBrand.includes(item)
    )
    .sort((a, b) => b.rating - a.rating)

  const related = [...sameCategory, ...sameBrand, ...fill].slice(0, limit)

  return (
    <section aria-labelledby="related-heading">
      <Reveal>
        <SectionHeading
          eyebrow="Keep exploring"
          title="You may also like"
          id="related-heading"
          action={
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-accent-strong"
            >
              More in {product.category}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          }
        />
      </Reveal>
      <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <StaggerItem key={item.id} className="h-full">
            <ProductCard product={item} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
