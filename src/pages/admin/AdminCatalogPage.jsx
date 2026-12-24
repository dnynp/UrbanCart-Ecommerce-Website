import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  AdminButton,
  AdminCard,
  AdminConfirm,
  AdminModal,
  CardHeader,
  EmptyRow,
  ErrorState,
  Field,
  FormAlert,
  LoadingState,
  PageHeader,
} from '@/components/admin/AdminUi'
import { toast } from '@/context/toastStore'
import {
  createBrand,
  createCategory,
  deleteBrand,
  deleteCategory,
  fetchBrands,
  fetchCategories,
  updateBrand,
  updateCategory,
} from '@/services/adminService'
import { adminInput, adminTd, adminTextarea, adminTh } from '@/utils/adminStyles'
import { cn } from '@/utils/cn'
import { useAdminResource } from '@/hooks/useAdminResource'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const EMPTY_CATEGORY = { name: '', slug: '', description: '', imageUrl: '' }
const EMPTY_BRAND = { name: '', slug: '', logoUrl: '' }
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function validateNamedForm(form, { slugLimit, nameLimit }) {
  const name = form.name.trim()
  if (!name) return 'Name is required.'
  if (name.length > nameLimit) return `Name must be ${nameLimit} characters or fewer.`
  const slug = form.slug.trim().toLowerCase()
  if (slug && (slug.length > slugLimit || !SLUG_PATTERN.test(slug))) {
    return 'Slug can use lowercase letters, digits and single hyphens only.'
  }
  return null
}

export default function AdminCatalogPage() {
  useDocumentMeta({
    title: 'Admin catalog',
    description: 'Manage UrbanCart product categories and brands.',
  })

  const resource = useAdminResource('catalog', () =>
    Promise.all([fetchCategories(), fetchBrands()]).then(([categories, brands]) => ({ categories, brands }))
  )
  const categories = resource.data?.categories || []
  const brands = resource.data?.brands || []
  const catalog = { loading: resource.loading, error: resource.error, categories, brands }
  const reload = resource.reload

  const [categoryModal, setCategoryModal] = useState({ open: false, id: null, form: EMPTY_CATEGORY, error: '' })
  const [brandModal, setBrandModal] = useState({ open: false, id: null, form: EMPTY_BRAND, error: '' })
  const [saving, setSaving] = useState(false)

  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  /* ------------------------------------------------------------ categories */

  const openCategoryCreate = () => {
    setCategoryModal({ open: true, id: null, form: EMPTY_CATEGORY, error: '' })
  }

  const openCategoryEdit = (category) => {
    setCategoryModal({
      open: true,
      id: category.id,
      form: {
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || '',
        imageUrl: category.imageUrl || '',
      },
      error: '',
    })
  }

  const updateCategoryField = (field, value) => {
    setCategoryModal((previous) => ({ ...previous, form: { ...previous.form, [field]: value } }))
  }

  const saveCategory = async (event) => {
    event.preventDefault()
    const { id, form } = categoryModal
    const validationError = validateNamedForm(form, { slugLimit: 90, nameLimit: 80 })
    if (validationError) {
      setCategoryModal((previous) => ({ ...previous, error: validationError }))
      return
    }
    setSaving(true)
    setCategoryModal((previous) => ({ ...previous, error: '' }))
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
      }
      if (id) {
        const updated = await updateCategory(id, payload)
        toast.success('Category updated', `${updated.name} was saved.`)
      } else {
        const created = await createCategory(payload)
        toast.success('Category created', `${created.name} is now available for products.`)
      }
      setCategoryModal({ open: false, id: null, form: EMPTY_CATEGORY, error: '' })
      reload()
    } catch (error) {
      setCategoryModal((previous) => ({ ...previous, error: error.message || 'The category could not be saved.' }))
    } finally {
      setSaving(false)
    }
  }

  /* ---------------------------------------------------------------- brands */

  const openBrandCreate = () => {
    setBrandModal({ open: true, id: null, form: EMPTY_BRAND, error: '' })
  }

  const openBrandEdit = (brand) => {
    setBrandModal({
      open: true,
      id: brand.id,
      form: { name: brand.name || '', slug: brand.slug || '', logoUrl: brand.logoUrl || '' },
      error: '',
    })
  }

  const updateBrandField = (field, value) => {
    setBrandModal((previous) => ({ ...previous, form: { ...previous.form, [field]: value } }))
  }

  const saveBrand = async (event) => {
    event.preventDefault()
    const { id, form } = brandModal
    const validationError = validateNamedForm(form, { slugLimit: 140, nameLimit: 120 })
    if (validationError) {
      setBrandModal((previous) => ({ ...previous, error: validationError }))
      return
    }
    setSaving(true)
    setBrandModal((previous) => ({ ...previous, error: '' }))
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase(),
        logoUrl: form.logoUrl.trim(),
      }
      if (id) {
        const updated = await updateBrand(id, payload)
        toast.success('Brand updated', `${updated.name} was saved.`)
      } else {
        const created = await createBrand(payload)
        toast.success('Brand created', `${created.name} is now available for products.`)
      }
      setBrandModal({ open: false, id: null, form: EMPTY_BRAND, error: '' })
      reload()
    } catch (error) {
      setBrandModal((previous) => ({ ...previous, error: error.message || 'The brand could not be saved.' }))
    } finally {
      setSaving(false)
    }
  }

  /* ----------------------------------------------------------------- delete */

  const confirmDelete = async () => {
    if (!pendingDelete) return
    const { kind, item } = pendingDelete
    setDeleting(true)
    try {
      if (kind === 'category') {
        await deleteCategory(item.id)
        toast.success('Category deleted', `${item.name} was removed from the catalogue.`)
      } else {
        await deleteBrand(item.id)
        toast.success('Brand deleted', `${item.name} was removed from the catalogue.`)
      }
      setPendingDelete(null)
      reload()
    } catch (error) {
      toast.error('Could not delete', error.message || 'Move or delete its products first.')
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Marketing & catalogue"
        title="Catalog"
        description="Categories and brands power storefront navigation and the filters on the shop page."
      />

      {catalog.error && <ErrorState message={catalog.error} onRetry={reload} />}
      {catalog.loading && categories.length === 0 && brands.length === 0 && !catalog.error && (
        <AdminCard>
          <LoadingState label="Loading catalogue…" />
        </AdminCard>
      )}

      {!(catalog.loading && categories.length === 0 && brands.length === 0) && !catalog.error && (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          <AdminCard className="overflow-hidden">
            <CardHeader
              title={`Categories (${categories.length})`}
              description="Used for shop filters and navigation menus"
              action={
                <AdminButton variant="secondary" size="sm" icon={Plus} onClick={openCategoryCreate}>
                  Add category
                </AdminButton>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-left">
                <thead className="border-b border-line/10 bg-bg/40">
                  <tr>
                    <th scope="col" className={adminTh}>Category</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Products</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {categories.length === 0 && <EmptyRow colSpan={3}>No categories yet.</EmptyRow>}
                  {categories.map((category) => (
                    <tr
                      key={category.id}
                      data-category-name={category.name}
                      className="transition-colors hover:bg-line/[0.04]"
                    >
                      <td className={adminTd}>
                        <p className="font-semibold text-ink">{category.name}</p>
                        <p className="mt-0.5 text-xs text-muted">/{category.slug}</p>
                        {category.description && (
                          <p className="mt-0.5 max-w-[260px] truncate text-xs text-muted">{category.description}</p>
                        )}
                      </td>
                      <td className={cn(adminTd, 'text-right tabular-nums')}>{category.productCount ?? 0}</td>
                      <td className={cn(adminTd, 'text-right')}>
                        <div className="flex justify-end gap-1.5">
                          <AdminButton
                            variant="secondary"
                            size="icon-sm"
                            icon={Pencil}
                            aria-label={`Edit category ${category.name}`}
                            onClick={() => openCategoryEdit(category)}
                          />
                          <AdminButton
                            variant="danger-soft"
                            size="icon-sm"
                            icon={Trash2}
                            aria-label={`Delete category ${category.name}`}
                            onClick={() => setPendingDelete({ kind: 'category', item: category })}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminCard>

          <AdminCard className="overflow-hidden">
            <CardHeader
              title={`Brands (${brands.length})`}
              description="Shown on product pages and used for brand filters"
              action={
                <AdminButton variant="secondary" size="sm" icon={Plus} onClick={openBrandCreate}>
                  Add brand
                </AdminButton>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-left">
                <thead className="border-b border-line/10 bg-bg/40">
                  <tr>
                    <th scope="col" className={adminTh}>Brand</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Products</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {brands.length === 0 && <EmptyRow colSpan={3}>No brands yet.</EmptyRow>}
                  {brands.map((brand) => (
                    <tr
                      key={brand.id}
                      data-brand-name={brand.name}
                      className="transition-colors hover:bg-line/[0.04]"
                    >
                      <td className={adminTd}>
                        <p className="font-semibold text-ink">{brand.name}</p>
                        <p className="mt-0.5 text-xs text-muted">/{brand.slug}</p>
                      </td>
                      <td className={cn(adminTd, 'text-right tabular-nums')}>{brand.productCount ?? 0}</td>
                      <td className={cn(adminTd, 'text-right')}>
                        <div className="flex justify-end gap-1.5">
                          <AdminButton
                            variant="secondary"
                            size="icon-sm"
                            icon={Pencil}
                            aria-label={`Edit brand ${brand.name}`}
                            onClick={() => openBrandEdit(brand)}
                          />
                          <AdminButton
                            variant="danger-soft"
                            size="icon-sm"
                            icon={Trash2}
                            aria-label={`Delete brand ${brand.name}`}
                            onClick={() => setPendingDelete({ kind: 'brand', item: brand })}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>
      )}

      <AdminModal
        open={categoryModal.open}
        onClose={() => !saving && setCategoryModal((previous) => ({ ...previous, open: false }))}
        title={categoryModal.id ? 'Edit category' : 'Add category'}
        description="Categories group products in navigation and shop filters. A category with products cannot be deleted."
        size="md"
        footer={
          <>
            <AdminButton
              variant="secondary"
              disabled={saving}
              onClick={() => setCategoryModal((previous) => ({ ...previous, open: false }))}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="category-form" loading={saving}>
              Save category
            </AdminButton>
          </>
        }
      >
        <form id="category-form" onSubmit={saveCategory} className="space-y-4" noValidate>
          <FormAlert>{categoryModal.error}</FormAlert>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="category-name">
              <input
                id="category-name"
                type="text"
                value={categoryModal.form.name}
                onChange={(event) => updateCategoryField('name', event.target.value)}
                placeholder="Home & Living"
                className={adminInput}
                required
              />
            </Field>
            <Field label="Slug" htmlFor="category-slug" hint="Leave blank to derive it from the name.">
              <input
                id="category-slug"
                type="text"
                value={categoryModal.form.slug}
                onChange={(event) => updateCategoryField('slug', event.target.value)}
                placeholder="home-living"
                className={adminInput}
              />
            </Field>
          </div>
          <Field label="Description" htmlFor="category-description">
            <textarea
              id="category-description"
              value={categoryModal.form.description}
              onChange={(event) => updateCategoryField('description', event.target.value)}
              rows={2}
              placeholder="Warm lighting, quiet ceramics and considered storage."
              className={adminTextarea}
            />
          </Field>
          <Field label="Image URL" htmlFor="category-image-url" hint="Optional; shown on category cards.">
            <input
              id="category-image-url"
              type="text"
              value={categoryModal.form.imageUrl}
              onChange={(event) => updateCategoryField('imageUrl', event.target.value)}
              placeholder="/products/1513506003901-1e6a229e2d15.jpg"
              className={adminInput}
            />
          </Field>
        </form>
      </AdminModal>

      <AdminModal
        open={brandModal.open}
        onClose={() => !saving && setBrandModal((previous) => ({ ...previous, open: false }))}
        title={brandModal.id ? 'Edit brand' : 'Add brand'}
        description="Brands appear on product pages and power the brand filter. A brand with products cannot be deleted."
        size="md"
        footer={
          <>
            <AdminButton
              variant="secondary"
              disabled={saving}
              onClick={() => setBrandModal((previous) => ({ ...previous, open: false }))}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="brand-form" loading={saving}>
              Save brand
            </AdminButton>
          </>
        }
      >
        <form id="brand-form" onSubmit={saveBrand} className="space-y-4" noValidate>
          <FormAlert>{brandModal.error}</FormAlert>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="brand-name">
              <input
                id="brand-name"
                type="text"
                value={brandModal.form.name}
                onChange={(event) => updateBrandField('name', event.target.value)}
                placeholder="Aural"
                className={adminInput}
                required
              />
            </Field>
            <Field label="Slug" htmlFor="brand-slug" hint="Leave blank to derive it from the name.">
              <input
                id="brand-slug"
                type="text"
                value={brandModal.form.slug}
                onChange={(event) => updateBrandField('slug', event.target.value)}
                placeholder="aural"
                className={adminInput}
              />
            </Field>
          </div>
          <Field label="Logo URL" htmlFor="brand-logo-url" hint="Optional; used where a brand mark is shown.">
            <input
              id="brand-logo-url"
              type="text"
              value={brandModal.form.logoUrl}
              onChange={(event) => updateBrandField('logoUrl', event.target.value)}
              placeholder="https://example.com/aural-logo.svg"
              className={adminInput}
            />
          </Field>
        </form>
      </AdminModal>

      <AdminConfirm
        open={Boolean(pendingDelete)}
        title={`Delete ${pendingDelete?.kind === 'brand' ? 'brand' : 'category'} ${pendingDelete?.item?.name || ''}?`}
        description={
          pendingDelete?.item?.productCount > 0
            ? `This ${pendingDelete.kind} still has ${pendingDelete.item.productCount} product(s). Move or delete those products first, otherwise the request will be rejected.`
            : `This ${pendingDelete?.kind || 'item'} has no products and will be removed from the catalogue.`
        }
        confirmLabel={pendingDelete?.kind === 'brand' ? 'Delete brand' : 'Delete category'}
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
