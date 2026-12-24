import ProductCard from './ProductCard'
import { Stagger, StaggerItem } from '@/components/common/Reveal'
import { cn } from '@/utils/cn'

export default function ProductGrid({
  products = [],
  view = 'grid',
  wishlistMode = false,
  className,
}) {
  return (
    <Stagger
      className={cn(
        view === 'list' ? 'flex flex-col gap-4' : 'grid gap-5 sm:grid-cols-2 md:grid-cols-3',
        className
      )}
      amount={0.05}
    >
      {products.map((product) => (
        <StaggerItem
          key={product.id}
          className={view === 'list' ? 'w-full' : 'h-full'}
          y={view === 'list' ? 10 : 18}
        >
          <ProductCard product={product} view={view} wishlistMode={wishlistMode} />
        </StaggerItem>
      ))}
    </Stagger>
  )
}
