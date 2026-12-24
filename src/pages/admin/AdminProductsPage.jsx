import { useState } from 'react'
import { Package, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react'
import {
  AdminButton,
  AdminCard,
  AdminConfirm,
  AdminModal,
  AdminPagination,
  EmptyRow,
  ErrorState,
  Field,
  FormAlert,
  LoadingState,
  PageHeader,
  StatusPill,
} from '@/components/admin/AdminUi'
import { toast } from '@/context/toastStore'
import {
  createProduct,
  deleteProduct,
  fetchBrands,
  fetchCategories,
  fetchProduct,
  fetchProducts,
  updateProduct,
} from '@/services/adminService'
import { PRODUCT_BADGES, formatPlainNumber } from '@/utils/admin'
import {
  adminCheckbox,
  adminFilterBar,
  adminInput,
  adminLabel,
  adminSelect,
  adminTd,
  adminTextarea,
  adminTh,
} from '@/utils/adminStyles'
import {
  buildProductPayload,
  toProductFormState,
  validateProductForm,
} from '@/utils/adminForm'
import { formatPrice } from '@/utils/format'
import { cn } from '@/utils/cn'
import { useAdminResource } from '@/hooks/useAdminResource'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const PAGE_SIZE = 10
const LOW_STOCK_THRESHOLD = 10
const EMPTY_VARIANT = {
  id: undefined,
  color: '',
  colorHex: '',
  size: '',
  sku: '',
  priceOverride: '',
  stock: '0',
  active: true,
}

function emptyForm(categories, brands) {
  return {
    name: '',
    slug: '',
    tagline: '',
    description: '',
    categoryId: categories[0] ? String(categories[0].id) : '',
    brandId: brands[0] ? String(brands[0].id) : '',
    price: '',
    compareAtPrice: '',
    badge: '',
    featured: false,
    newArrival: false,
    active: true,
    imagesText: '',
    featuresText: '',
    specsText: '',
    variants: [{ ...EMPTY_VARIANT }],
  }
}

function VariantRow({ index, variant, total, onChange, onRemove }) {
  const prefix = `variant-${index}`
  return (
    <div className="rounded-xl border border-line/10 bg-bg p-3">
      <div className="grid gap-3 sm:grid-cols-12">
        <Field label="Colour" htmlFor={`${prefix}-color`} className="sm:col-span-3">
          <input
            id={`${prefix}-color`}
            type="text"
            value={variant.color}
            onChange={(event) => onChange('color', event.target.value)}
            placeholder="Obsidian"
            className={adminInput}
          />
        </Field>
        <Field label="Colour hex" htmlFor={`${prefix}-hex`} className="sm:col-span-2">
          <input
            id={`${prefix}-hex`}
            type="text"
            value={variant.colorHex}
            onChange={(event) => onChange('colorHex', event.target.value)}
            placeholder="#101418"
            className={adminInput}
          />
        </Field>
        <Field label="Size" htmlFor={`${prefix}-size`} className="sm:col-span-2">
          <input
            id={`${prefix}-size`}
            type="text"
            value={variant.size}
            onChange={(event) => onChange('size', event.target.value)}
            placeholder="One size"
            className={adminInput}
          />
        </Field>
        <Field label="SKU" htmlFor={`${prefix}-sku`} className="sm:col-span-2">
          <input
            id={`${prefix}-sku`}
            type="text"
            value={variant.sku}
            onChange={(event) => onChange('sku', event.target.value)}
            placeholder="Auto-generated"
            className={adminInput}
          />
        </Field>
        <Field label="Price override (₹)" htmlFor={`${prefix}-price`} className="sm:col-span-3">
          <input
            id={`${prefix}-price`}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={variant.priceOverride}
            onChange={(event) => onChange('priceOverride', event.target.value)}
            placeholder="Same as product"
            className={adminInput}
          />
        </Field>
        <Field label="Stock" htmlFor={`${prefix}-stock`} className="sm:col-span-2">
          <input
            id={`${prefix}-stock`}
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={variant.stock}
            onChange={(event) => onChange('stock', event.target.value)}
            className={adminInput}
          />
        </Field>
        <div className="flex items-end justify-between gap-3 sm:col-span-10">
          <label htmlFor={`${prefix}-active`} className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              id={`${prefix}-active`}
              type="checkbox"
              checked={variant.active !== false}
              onChange={(event) => onChange('active', event.target.checked)}
              className={adminCheckbox}
            />
            Active
          </label>
        </div>
        <div className="flex items-end justify-end sm:col-span-12">
          <AdminButton
            variant="danger-soft"
            size="sm"
            icon={Trash2}
            aria-label={`Remove variant ${index + 1}`}
            disabled={total <= 1}
            onClick={onRemove}
          >
            Remove
          </AdminButton>
        </div>
      </div>
    </div>
  )
}

function ProductForm({ detail, editingId, catalog, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    detail ? toProductFormState(detail, catalog.categories, catalog.brands) : emptyForm(catalog.categories, catalog.brands)
  )
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  const updateVariant = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      variants: previous.variants.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, [field]: value } : variant
      ),
    }))
  }

  const addVariant = () => {
    setForm((previous) => ({ ...previous, variants: [...previous.variants, { ...EMPTY_VARIANT }] }))
  }

  const removeVariant = (index) => {
    setForm((previous) =>
      previous.variants.length > 1
        ? { ...previous, variants: previous.variants.filter((_, variantIndex) => variantIndex !== index) }
        : previous
    )
  }

  const handleSave = async (event) => {
    event.preventDefault()
    const validationError = validateProductForm(form)
    if (validationError) {
      setFormError(validationError)
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const payload = buildProductPayload(form)
      if (editingId) {
        const updated = await updateProduct(editingId, payload)
        toast.success('Product updated', `${updated.name} was saved.`)
      } else {
        const created = await createProduct(payload)
        toast.success('Product created', `${created.name} is now in the catalogue.`)
      }
      onSaved()
    } catch (error) {
      setFormError(error.message || 'The product could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form id="product-form" onSubmit={handleSave} className="space-y-6" noValidate>
      <FormAlert>{formError}</FormAlert>

      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-ink">Basics</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="product-name">
            <input
              id="product-name"
              type="text"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="Halcyon Pro Headphones"
              className={adminInput}
              required
            />
          </Field>
          <Field label="Slug" htmlFor="product-slug" hint="Leave blank to generate one from the name.">
            <input
              id="product-slug"
              type="text"
              value={form.slug}
              onChange={(event) => updateField('slug', event.target.value)}
              placeholder="halcyon-pro-headphones"
              className={adminInput}
            />
          </Field>
          <Field label="Tagline" htmlFor="product-tagline" className="sm:col-span-2">
            <input
              id="product-tagline"
              type="text"
              value={form.tagline}
              onChange={(event) => updateField('tagline', event.target.value)}
              placeholder="Quiet focus, anywhere."
              className={adminInput}
            />
          </Field>
          <Field label="Description" htmlFor="product-description" className="sm:col-span-2">
            <textarea
              id="product-description"
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              rows={3}
              placeholder="What makes this product worth owning?"
              className={adminTextarea}
              required
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-ink">Pricing &amp; classification</legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Category" htmlFor="product-category">
            <select
              id="product-category"
              value={form.categoryId}
              onChange={(event) => updateField('categoryId', event.target.value)}
              className={adminSelect}
            >
              <option value="">Choose a category…</option>
              {catalog.categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Brand" htmlFor="product-brand">
            <select
              id="product-brand"
              value={form.brandId}
              onChange={(event) => updateField('brandId', event.target.value)}
              className={adminSelect}
            >
              <option value="">Choose a brand…</option>
              {catalog.brands.map((brand) => (
                <option key={brand.id} value={String(brand.id)}>
                  {brand.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Badge" htmlFor="product-badge">
            <select
              id="product-badge"
              value={form.badge}
              onChange={(event) => updateField('badge', event.target.value)}
              className={adminSelect}
            >
              {PRODUCT_BADGES.map((badge) => (
                <option key={badge.value} value={badge.value}>
                  {badge.label}
                </option>
              ))}
              {form.badge && !PRODUCT_BADGES.some((badge) => badge.value === form.badge) && (
                <option value={form.badge}>{form.badge}</option>
              )}
            </select>
          </Field>
          <Field label="Price (₹)" htmlFor="product-price">
            <input
              id="product-price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.price}
              onChange={(event) => updateField('price', event.target.value)}
              placeholder="4990"
              className={adminInput}
              required
            />
          </Field>
          <Field label="Compare-at price (₹)" htmlFor="product-compare-at" hint="Optional MRP shown struck through.">
            <input
              id="product-compare-at"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.compareAtPrice}
              onChange={(event) => updateField('compareAtPrice', event.target.value)}
              placeholder="6990"
              className={adminInput}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-ink">Merchandising</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl border border-line/10 bg-bg px-4 py-3">
          <label htmlFor="product-featured" className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              id="product-featured"
              type="checkbox"
              checked={form.featured}
              onChange={(event) => updateField('featured', event.target.checked)}
              className={adminCheckbox}
            />
            Featured on the home page
          </label>
          <label htmlFor="product-new-arrival" className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              id="product-new-arrival"
              type="checkbox"
              checked={form.newArrival}
              onChange={(event) => updateField('newArrival', event.target.checked)}
              className={adminCheckbox}
            />
            New arrival
          </label>
          <label htmlFor="product-active" className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              id="product-active"
              type="checkbox"
              checked={form.active}
              onChange={(event) => updateField('active', event.target.checked)}
              className={adminCheckbox}
            />
            Active in the storefront
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-ink">Media &amp; details</legend>
        <div className="grid gap-4 lg:grid-cols-3">
          <Field label="Images (one URL per line)" htmlFor="product-images">
            <textarea
              id="product-images"
              value={form.imagesText}
              onChange={(event) => updateField('imagesText', event.target.value)}
              rows={4}
              placeholder="/products/headphones.jpg"
              className={adminTextarea}
            />
          </Field>
          <Field label="Features (one per line)" htmlFor="product-features">
            <textarea
              id="product-features"
              value={form.featuresText}
              onChange={(event) => updateField('featuresText', event.target.value)}
              rows={4}
              placeholder="40-hour battery"
              className={adminTextarea}
            />
          </Field>
          <Field label="Specifications (Key: Value per line)" htmlFor="product-specs">
            <textarea
              id="product-specs"
              value={form.specsText}
              onChange={(event) => updateField('specsText', event.target.value)}
              rows={4}
              placeholder="Battery: 40 hours"
              className={adminTextarea}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="text-sm font-semibold text-ink">
            Variants <span className="font-normal text-muted">({form.variants.length})</span>
          </legend>
          <AdminButton variant="secondary" size="sm" icon={Plus} onClick={addVariant}>
            Add variant
          </AdminButton>
        </div>
        <div className="space-y-3">
          {form.variants.map((variant, index) => (
            <VariantRow
              key={variant.id || `new-${index}`}
              index={index}
              variant={variant}
              total={form.variants.length}
              onChange={(field, value) => updateVariant(index, field, value)}
              onRemove={() => removeVariant(index)}
            />
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-2 border-t border-line/10 pt-4 sm:flex-row sm:justify-end">
        <AdminButton variant="secondary" onClick={onClose} disabled={saving}>
          Cancel
        </AdminButton>
        <AdminButton type="submit" loading={saving}>
          {editingId ? 'Save product' : 'Create product'}
        </AdminButton>
      </div>
    </form>
  )
}

function ProductFormModal({ open, editingId, catalog, onClose, onSaved }) {
  const detailResource = useAdminResource(
    open && editingId ? `product:${editingId}` : null,
    () => fetchProduct(editingId)
  )
  const editing = open && Boolean(editingId)
  const loading = editing && detailResource.loading
  const error = editing ? detailResource.error : null
  const detail = editing ? detailResource.data : null

  return (
    <AdminModal
      open={open}
      onClose={onClose}
      title={editingId ? 'Edit product' : 'Add product'}
      description={
        editingId
          ? 'Update pricing, merchandising and variants. Existing order history keeps its snapshot.'
          : 'Create a new product with at least one sellable variant.'
      }
      size="xl"
    >
      {loading && <LoadingState label="Loading product…" />}
      {error && <ErrorState message={error} onRetry={detailResource.reload} />}
      {open && !loading && !error && (editing ? detail && (
        <ProductForm
          key={detail.id}
          detail={detail}
          editingId={editingId}
          catalog={catalog}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : (
        <ProductForm
          key="new"
          detail={null}
          editingId={null}
          catalog={catalog}
          onClose={onClose}
          onSaved={onSaved}
        />
      ))}
    </AdminModal>
  )
}

export default function AdminProductsPage() {
  useDocumentMeta({
    title: 'Admin products',
    description: 'Create, edit and retire UrbanCart products, variants and merchandising flags.',
  })

  const catalogResource = useAdminResource('catalog', () =>
    Promise.all([fetchCategories(), fetchBrands()]).then(([categories, brands]) => ({ categories, brands }))
  )
  const catalog = {
    loading: catalogResource.loading,
    error: catalogResource.error,
    categories: catalogResource.data?.categories || [],
    brands: catalogResource.data?.brands || [],
  }

  const [searchInput, setSearchInput] = useState('')
  const [categoryInput, setCategoryInput] = useState('')
  const [brandInput, setBrandInput] = useState('')
  const [applied, setApplied] = useState({ search: '', category: '', brand: '' })
  const [page, setPage] = useState(0)
  const listResource = useAdminResource(
    `products:${applied.search}:${applied.category}:${applied.brand}:${page}`,
    () =>
      fetchProducts({
        search: applied.search,
        category: applied.category,
        brand: applied.brand,
        sort: 'newest',
        page,
        size: PAGE_SIZE,
      })
  )
  const list = { loading: listResource.loading, error: listResource.error, data: listResource.data }
  const reloadList = listResource.reload

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const applyFilters = (event) => {
    event.preventDefault()
    setPage(0)
    const next = { search: searchInput.trim(), category: categoryInput, brand: brandInput }
    if (next.search === applied.search && next.category === applied.category && next.brand === applied.brand) {
      reloadList()
    } else {
      setApplied(next)
    }
  }

  const resetFilters = () => {
    setSearchInput('')
    setCategoryInput('')
    setBrandInput('')
    setPage(0)
    setApplied({ search: '', category: '', brand: '' })
  }

  const openCreate = () => {
    setEditingId(null)
    setFormOpen(true)
  }

  const openEdit = (product) => {
    setEditingId(product.id)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingId(null)
  }

  const handleSaved = () => {
    closeForm()
    reloadList()
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteProduct(pendingDelete.id)
      toast.success('Product deleted', `${pendingDelete.name} is now inactive and hidden from the storefront.`)
      setPendingDelete(null)
      reloadList()
    } catch (error) {
      toast.error('Product not deleted', error.message || 'Please try again.')
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const hasFilters = Boolean(applied.search || applied.category || applied.brand)
  const rows = list.data?.data || []
  const meta = list.data?.meta

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Store operations"
        title="Products"
        description="Manage the catalogue, pricing, variants and merchandising flags shown in the storefront."
        actions={
          <AdminButton icon={Plus} onClick={openCreate} disabled={catalog.loading || Boolean(catalog.error)}>
            Add product
          </AdminButton>
        }
      />

      {catalog.error && <ErrorState message={catalog.error} onRetry={catalogResource.reload} />}

      <form className={adminFilterBar} onSubmit={applyFilters} role="search" aria-label="Filter products">
        <div className="min-w-0 flex-1">
          <label htmlFor="products-search" className={adminLabel}>
            Search products
          </label>
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="products-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, slug or badge"
              className={cn(adminInput, 'pl-9')}
            />
          </div>
        </div>
        <div className="sm:w-44">
          <label htmlFor="products-category" className={adminLabel}>
            Category
          </label>
          <select
            id="products-category"
            value={categoryInput}
            onChange={(event) => setCategoryInput(event.target.value)}
            className={adminSelect}
          >
            <option value="">All categories</option>
            {catalog.categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:w-40">
          <label htmlFor="products-brand" className={adminLabel}>
            Brand
          </label>
          <select
            id="products-brand"
            value={brandInput}
            onChange={(event) => setBrandInput(event.target.value)}
            className={adminSelect}
          >
            <option value="">All brands</option>
            {catalog.brands.map((brand) => (
              <option key={brand.id} value={brand.name}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <AdminButton type="submit" icon={Search}>
            Apply
          </AdminButton>
          {hasFilters && (
            <AdminButton variant="secondary" icon={RotateCcw} onClick={resetFilters}>
              Clear
            </AdminButton>
          )}
        </div>
      </form>

      <AdminCard className="overflow-hidden">
        {list.loading && !list.data && <LoadingState label="Loading products…" />}
        {list.error && !list.data && (
          <div className="p-4">
            <ErrorState message={list.error} onRetry={reloadList} />
          </div>
        )}
        {list.data && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-line/10 px-4 py-3 sm:px-5">
              <p className="text-sm font-semibold text-ink">
                {formatPlainNumber(meta?.totalElements ?? rows.length)} {rows.length === 1 ? 'product' : 'products'}
              </p>
              {list.loading && <span className="text-xs text-muted">Updating…</span>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead className="border-b border-line/10 bg-bg/40">
                  <tr>
                    <th scope="col" className={adminTh}>Product</th>
                    <th scope="col" className={adminTh}>Category</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Price</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Stock</th>
                    <th scope="col" className={adminTh}>Status</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {!list.loading && rows.length === 0 && (
                    <EmptyRow colSpan={6}>
                      No products match these filters. Try clearing the search or add a new product.
                    </EmptyRow>
                  )}
                  {rows.map((product) => (
                    <tr
                      key={product.id}
                      data-product-name={product.name}
                      data-product-active={String(Boolean(product.active))}
                      className="transition-colors hover:bg-line/[0.04]"
                    >
                      <td className={adminTd}>
                        <div className="flex items-center gap-3">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt=""
                              loading="lazy"
                              className="h-11 w-11 shrink-0 rounded-lg border border-line/10 bg-raised object-cover"
                            />
                          ) : (
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line/10 bg-raised text-muted">
                              <Package size={17} aria-hidden="true" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="max-w-[240px] truncate font-semibold text-ink">{product.name}</p>
                            <p className="mt-0.5 max-w-[240px] truncate text-xs text-muted">/{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className={adminTd}>
                        <p className="text-sm text-ink">{product.category || '—'}</p>
                        <p className="mt-0.5 text-xs text-muted">{product.brand || '—'}</p>
                      </td>
                      <td className={cn(adminTd, 'text-right')}>
                        <p className="font-semibold tabular-nums">{formatPrice(product.price)}</p>
                        {product.compareAtPrice != null && product.compareAtPrice > product.price && (
                          <p className="mt-0.5 text-xs tabular-nums text-muted line-through">
                            {formatPrice(product.compareAtPrice)}
                          </p>
                        )}
                      </td>
                      <td className={cn(adminTd, 'text-right')}>
                        <p className="font-semibold tabular-nums">{formatPlainNumber(product.stock)}</p>
                        {product.stock <= LOW_STOCK_THRESHOLD && (
                          <span className="mt-0.5 inline-block text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                            {product.stock <= 0 ? 'Out of stock' : 'Low stock'}
                          </span>
                        )}
                      </td>
                      <td className={adminTd}>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusPill tone={product.active ? 'positive' : 'neutral'}>
                            {product.active ? 'Active' : 'Inactive'}
                          </StatusPill>
                          {product.featured && <StatusPill tone="info">Featured</StatusPill>}
                          {product.newArrival && <StatusPill tone="neutral">New</StatusPill>}
                        </div>
                      </td>
                      <td className={cn(adminTd, 'text-right')}>
                        <div className="flex justify-end gap-1.5">
                          <AdminButton
                            variant="secondary"
                            size="sm"
                            icon={Pencil}
                            aria-label={`Edit ${product.name}`}
                            onClick={() => openEdit(product)}
                          >
                            Edit
                          </AdminButton>
                          <AdminButton
                            variant="danger-soft"
                            size="sm"
                            icon={Trash2}
                            aria-label={`Delete ${product.name}`}
                            disabled={!product.active}
                            onClick={() => setPendingDelete(product)}
                          >
                            Delete
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta && (
              <AdminPagination
                label="Products pagination"
                page={meta.page}
                totalPages={meta.totalPages}
                totalElements={meta.totalElements}
                onChange={setPage}
              />
            )}
          </>
        )}
      </AdminCard>

      <ProductFormModal
        open={formOpen}
        editingId={editingId}
        catalog={catalog}
        onClose={closeForm}
        onSaved={handleSaved}
      />

      <AdminConfirm
        open={Boolean(pendingDelete)}
        title={`Delete ${pendingDelete?.name || 'product'}?`}
        description="The product is deactivated and hidden from the storefront. Existing orders and reports keep their history."
        confirmLabel="Delete product"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
