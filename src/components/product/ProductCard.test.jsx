import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ProductCard from './ProductCard'
import { getProductBySlug, products } from '@/data/products'
import { useCartStore } from '@/context/cartStore'
import { useWishlistStore } from '@/context/wishlistStore'

const headphones = getProductBySlug('halcyon-pro-headphones')
const soldOut = products.find((product) => product.stock <= 0)

function renderCard(props = {}) {
  return render(
    <MemoryRouter>
      <ProductCard product={props.product || headphones} {...props} />
    </MemoryRouter>
  )
}

beforeEach(() => {
  useCartStore.setState({ items: [], couponCode: '' })
  useWishlistStore.setState({ ids: [] })
})

describe('ProductCard', () => {
  it('renders product details, rating and a link to the product page', () => {
    renderCard()
    expect(screen.getByRole('heading', { name: headphones.name })).toBeInTheDocument()
    expect(screen.getByText(headphones.brand)).toBeInTheDocument()
    expect(
      screen.getByText(`(${headphones.reviewCount.toLocaleString('en-IN')})`)
    ).toBeInTheDocument()
    const links = screen.getAllByRole('link', { name: `View ${headphones.name}` })
    links.forEach((link) => expect(link).toHaveAttribute('href', `/product/${headphones.slug}`))
  })

  it('quick-adds the product with default options', async () => {
    const user = userEvent.setup()
    renderCard()
    await user.click(screen.getByRole('button', { name: `Add ${headphones.name} to bag` }))

    const items = useCartStore.getState().items
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({
      productId: headphones.id,
      quantity: 1,
      color: headphones.colors[0].name,
      size: '',
    })
  })

  it('toggles the wishlist and reflects the pressed state', async () => {
    const user = userEvent.setup()
    renderCard()
    const save = screen.getByRole('button', { name: `Save ${headphones.name} to wishlist` })
    expect(save).toHaveAttribute('aria-pressed', 'false')

    await user.click(save)
    expect(useWishlistStore.getState().ids).toEqual([headphones.id])
    const remove = screen.getByRole('button', { name: `Remove ${headphones.name} from wishlist` })
    expect(remove).toHaveAttribute('aria-pressed', 'true')

    await user.click(remove)
    expect(useWishlistStore.getState().ids).toEqual([])
  })

  it('moves a saved item to the bag in wishlist mode', async () => {
    const user = userEvent.setup()
    useWishlistStore.setState({ ids: [headphones.id] })
    renderCard({ wishlistMode: true })

    await user.click(screen.getByRole('button', { name: `Move ${headphones.name} to bag` }))
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useWishlistStore.getState().ids).toEqual([])
  })

  it('disables adding for sold-out products and shows the badge', () => {
    renderCard({ product: soldOut })
    expect(screen.getAllByText('Sold out').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: `${soldOut.name} is sold out` })).toBeDisabled()
  })

  it('renders the list layout', () => {
    renderCard({ view: 'list' })
    expect(screen.getByRole('button', { name: 'Add to bag' })).toBeInTheDocument()
    expect(screen.getByText(headphones.tagline)).toBeInTheDocument()
  })
})
