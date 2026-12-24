import { expect, test } from '@playwright/test'

const ADMIN_EMAIL = 'admin@urbancart.test'
const DEMO_PASSWORD = 'secret1'

async function signIn(page, email) {
  await page.goto('/login')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(DEMO_PASSWORD)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  // Wait for the demo sign-in round trip before navigating away.
  await expect(page).toHaveURL(/\/profile$/)
}

async function expectNoGlassmorphism(page) {
  const count = await page.evaluate(() => {
    const UI = '.glass, .btn-glass, [class*="backdrop-blur"], [class*="glass-"]'
    return document.querySelectorAll(UI).length
  })
  expect(count, 'admin panel must not use glassmorphism or backdrop blur').toBe(0)
}

test.describe('UrbanCart admin console (demo)', () => {
  test('guards the console: guests sign in, customers are refused and can switch to demo admin', async ({
    page,
  }) => {
    await page.goto('/admin/orders')
    await expect(page).toHaveURL(/\/login$/)

    // A regular customer account cannot open the admin console.
    await page.getByLabel('Email address').fill('demo@urbancart.example')
    await page.getByLabel('Password', { exact: true }).fill(DEMO_PASSWORD)
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page).toHaveURL(/\/admin\/orders$/)
    await expect(page.getByRole('heading', { name: 'Admin access required' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Orders' })).toHaveCount(0)

    // Demo mode offers a one-click switch to the documented sample administrator.
    await page.getByRole('button', { name: 'Continue as demo admin' }).click()
    await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible()
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('urbancart-auth')).state.user)
    expect(stored).toMatchObject({ email: ADMIN_EMAIL, role: 'ADMIN', name: 'Dnyaneshwar Patil' })
  })

  test('administrator signs in, opens the dashboard from the storefront and toggles theme', async ({
    page,
  }) => {
    await signIn(page, ADMIN_EMAIL)
    await expect(page).toHaveURL(/\/profile$/)

    const adminLink = page.getByRole('link', { name: 'Admin panel' }).first()
    await expect(adminLink).toBeVisible()
    await adminLink.click()
    await expect(page).toHaveURL(/\/admin$/)

    await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible()
    await expect(page.getByText('Total revenue')).toBeVisible()
    await expect(page.getByText('Dnyaneshwar', { exact: false }).first()).toBeVisible()
    await expect(page.locator('section').filter({ hasText: 'All orders across every status' })).toContainText('16')
    await expect(
      page.locator('section').filter({ hasText: 'Active in the storefront catalogue' })
    ).toContainText('25')
    await expect(page.getByRole('heading', { name: 'Recent orders' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Orders by status' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Top products' })).toBeVisible()
    await expect(page.locator('a[href^="/admin/orders?search="]').first()).toBeVisible()
    await expectNoGlassmorphism(page)

    // Solid-surface theme toggle works inside the admin shell and persists.
    await page.getByRole('button', { name: 'Switch to light theme' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await page.getByRole('button', { name: 'Switch to dark theme' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    // Refresh keeps data on screen and "View store" returns to the storefront.
    await page.getByRole('button', { name: 'Refresh' }).click()
    await expect(page.locator('section').filter({ hasText: 'All orders across every status' })).toContainText('16')
    await page.getByRole('link', { name: 'View store', exact: true }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('The everyday,')
  })

  test('orders: search, deep link, inspect and advance fulfilment status', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL)
    await page.goto('/admin/orders')
    await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible()

    const firstRow = page.locator('tr[data-order-number]').first()
    await expect(firstRow).toBeVisible()
    const orderNumber = await firstRow.getAttribute('data-order-number')
    expect(orderNumber).toMatch(/^UC-\d{4}-\d+$/)
    // Newest seeded order is PAID, so only fulfilment transitions are offered.
    await expect(firstRow).toHaveAttribute('data-order-status', 'PAID')

    // Search narrows to one order.
    await page.locator('#orders-search').fill(orderNumber)
    await page.getByRole('button', { name: 'Apply' }).click()
    await expect(page.locator('tr[data-order-number]')).toHaveCount(1)
    await expect(page.locator('tr[data-order-number]')).toHaveAttribute('data-order-number', orderNumber)

    // Open the order detail modal.
    await page.getByRole('button', { name: `View order ${orderNumber}` }).click()
    const dialog = page.getByRole('dialog', { name: `Order ${orderNumber}` })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Items' })).toBeVisible()
    await expect(dialog.getByText('Aarav Kulkarni')).toBeVisible()
    await expect(dialog.getByText('Pune')).toBeVisible()

    const newStatus = dialog.locator('#order-new-status')
    await expect(newStatus.locator('option')).toHaveText(['Choose a status…', 'Processing', 'Cancelled'])
    await newStatus.selectOption('PROCESSING')
    await dialog.getByRole('button', { name: 'Update status' }).click()

    await expect(page.getByText('Order updated', { exact: true })).toBeVisible()
    await expect(dialog.getByText('Processing', { exact: true }).first()).toBeVisible()
    await expect(newStatus.locator('option')).toHaveText(['Choose a status…', 'Shipped', 'Cancelled'])
    await dialog.getByRole('button', { name: 'Close', exact: true }).click()
    await expect(dialog).toBeHidden()
    await expect(page.locator('tr[data-order-number]')).toHaveAttribute('data-order-status', 'PROCESSING')

    // The dashboard link deep-links into the filtered order list.
    await page.goto('/admin/orders?search=' + encodeURIComponent(orderNumber))
    await expect(page.locator('tr[data-order-number]')).toHaveCount(1)
  })

  test('products: validation, create, edit and deactivate', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL)
    await page.goto('/admin/products')
    await expect(page.getByRole('heading', { name: 'Products', level: 1 })).toBeVisible()
    await expectNoGlassmorphism(page)

    // Client-side validation blocks an empty product.
    await page.getByRole('button', { name: 'Add product' }).click()
    const formDialog = page.getByRole('dialog', { name: 'Add product' })
    await expect(formDialog).toBeVisible()
    await formDialog.getByRole('button', { name: 'Create product' }).click()
    await expect(formDialog.getByRole('alert')).toContainText('Product name is required.')

    // Fill the form; category and brand default to the first catalogue entries.
    await formDialog.locator('#product-name').fill('E2E Studio Lamp')
    await formDialog.locator('#product-tagline').fill('Warm light for late nights.')
    await formDialog.locator('#product-description').fill('A dimmable desk lamp with a brass arm.')
    await formDialog.locator('#product-price').fill('2490')
    await formDialog.locator('#product-compare-at').fill('2990')
    await formDialog.locator('#product-badge').selectOption('new')
    await formDialog.locator('#product-featured').check()
    await formDialog.locator('#product-new-arrival').check()
    await formDialog.locator('#product-images').fill('/products/lamp.jpg\ndata:image/gif;base64,R0lGODlhAQABAAAAACw=')
    await formDialog.locator('#product-features').fill('Dimmable\nUSB-C charging')
    await formDialog.locator('#product-specs').fill('Material: Brass\nWarranty: 2 years')
    await formDialog.locator('#variant-0-color').fill('Obsidian')
    await formDialog.locator('#variant-0-hex').fill('#101418')
    await formDialog.locator('#variant-0-size').fill('One size')
    await formDialog.locator('#variant-0-stock').fill('6')
    await formDialog.getByRole('button', { name: 'Add variant' }).click()
    await formDialog.locator('#variant-1-color').fill('Ivory')
    await formDialog.locator('#variant-1-size').fill('One size')
    await formDialog.locator('#variant-1-price').fill('2690')
    await formDialog.locator('#variant-1-stock').fill('0')
    await formDialog.getByRole('button', { name: 'Create product' }).click()

    await expect(page.getByText('Product created', { exact: true })).toBeVisible()
    await expectNoGlassmorphism(page)
    await expect(formDialog).toBeHidden()

    const row = page.locator('tr[data-product-name="E2E Studio Lamp"]')
    await expect(row).toBeVisible()
    await expect(row).toHaveAttribute('data-product-active', 'true')
    await expect(row).toContainText('Active')
    await expect(row).toContainText('Featured')
    await expect(row).toContainText('New')
    await expect(row).toContainText('₹2,490')

    // Edit name and price; the existing variant sku is kept.
    await page.getByRole('button', { name: 'Edit E2E Studio Lamp' }).click()
    const editDialog = page.getByRole('dialog', { name: 'Edit product' })
    await expect(editDialog).toBeVisible()
    await expect(editDialog.locator('#product-name')).toHaveValue('E2E Studio Lamp')
    await expect(editDialog.locator('#variant-0-color')).toHaveValue('Obsidian')
    await expect(editDialog.locator('#variant-1-price')).toHaveValue('2690')
    await editDialog.locator('#product-name').fill('E2E Studio Lamp Pro')
    await editDialog.locator('#product-price').fill('2590')
    await editDialog.getByRole('button', { name: 'Save product' }).click()
    await expect(page.getByText('Product updated', { exact: true })).toBeVisible()

    const editedRow = page.locator('tr[data-product-name="E2E Studio Lamp Pro"]')
    await expect(editedRow).toBeVisible()
    await expect(editedRow).toContainText('₹2,590')

    // Delete (deactivate) with confirmation.
    await page.getByRole('button', { name: 'Delete E2E Studio Lamp Pro' }).click()
    const confirm = page.getByRole('dialog', { name: 'Delete E2E Studio Lamp Pro?' })
    await expect(confirm).toBeVisible()
    await confirm.getByRole('button', { name: 'Delete product' }).click()
    await expect(page.getByText('Product deleted', { exact: true })).toBeVisible()
    await expect(editedRow).toHaveAttribute('data-product-active', 'false')
    await expect(editedRow).toContainText('Inactive')
    await expect(page.getByRole('button', { name: 'Delete E2E Studio Lamp Pro' })).toBeDisabled()
  })

  test('inventory: low-stock filter and stock adjustment', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL)
    await page.goto('/admin/inventory')
    await expect(page.getByRole('heading', { name: 'Inventory', level: 1 })).toBeVisible()

    const lowStock = page.locator('#inventory-low-stock')
    await expect(lowStock).not.toBeChecked()
    await lowStock.check()
    await expect(lowStock).toBeChecked()
    await expect(page.locator('p').filter({ hasText: /variant(s)?$/ }).first()).toBeVisible()

    const rows = page.locator('tr[data-sku]')
    await expect(rows.first()).toBeVisible()
    const row = rows.first()
    const sku = await row.getAttribute('data-sku')
    const productName = (await row.locator('td').first().locator('p').first().textContent()).trim()

    await page.getByRole('button', { name: `Adjust stock for ${sku}` }).click()
    const dialog = page.getByRole('dialog', { name: `Adjust stock · ${sku}` })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText(productName)
    await dialog.locator('#inventory-quantity').fill('150')
    await dialog.getByRole('button', { name: 'Save stock' }).click()

    await expect(page.getByText('Stock updated', { exact: true })).toBeVisible()
    await expect(dialog).toBeHidden()
    // The row is no longer low on stock, so it drops out of the filtered list.
    await expect(page.locator(`tr[data-sku="${sku}"]`)).toHaveCount(0)

    // Clearing the filter reveals the updated quantity on its new page.
    await lowStock.uncheck()
    await expect(lowStock).not.toBeChecked()
    await expect(page.getByText('94 variants', { exact: true })).toBeVisible()
    const updatedRow = page.locator(`tr[data-sku="${sku}"]`)
    const pagination = page.getByRole('navigation', { name: 'Inventory pagination' })
    await expect(pagination).toBeVisible()
    const pageIndicator = pagination.getByText(/Page \d+ of \d+/)
    for (let attempt = 0; attempt < 10 && (await updatedRow.count()) === 0; attempt += 1) {
      const [current, total] = (await pageIndicator.textContent()).match(/\d+/g).map(Number)
      await pagination.getByRole('button', { name: 'Next' }).click()
      await expect(pageIndicator).toHaveText(`Page ${current + 1} of ${total}`)
    }
    await expect(updatedRow).toBeVisible()
    await expect(updatedRow).toHaveAttribute('data-quantity', '150')
  })

  test('customers: administrator select is locked and customer status changes', async ({
    page,
  }) => {
    await signIn(page, ADMIN_EMAIL)
    await page.goto('/admin/customers')
    await expect(page.getByRole('heading', { name: 'Customers', level: 1 })).toBeVisible()

    // Filter to administrators: their status control is disabled.
    await page.locator('#customers-role').selectOption('ADMIN')
    await page.getByRole('button', { name: 'Apply' }).click()
    const adminRow = page.locator('tr[data-customer-email="admin@urbancart.test"]')
    await expect(adminRow).toBeVisible()
    await expect(adminRow.getByLabel('Status for admin@urbancart.test')).toBeDisabled()
    await adminRow.getByRole('button', { name: 'View admin@urbancart.test' }).click()
    const adminDialog = page.getByRole('dialog', { name: /Dnyaneshwar Patil/ })
    await expect(adminDialog).toContainText('Administrator accounts cannot be disabled')
    await adminDialog.getByRole('button', { name: 'Close', exact: true }).click()

    // Clear filters and disable a regular customer.
    await page.getByRole('button', { name: 'Clear' }).click()
    const statusSelect = page.getByLabel('Status for aditya.verma@example.in')
    await expect(statusSelect).toHaveValue('ACTIVE')
    await statusSelect.selectOption('DISABLED')
    await expect(page.getByText('Customer updated', { exact: true })).toBeVisible()
    await expect(page.getByLabel('Status for aditya.verma@example.in')).toHaveValue('DISABLED')

    // The change survives a reload and can be reverted.
    await page.reload()
    const reloadedSelect = page.getByLabel('Status for aditya.verma@example.in')
    await expect(reloadedSelect).toHaveValue('DISABLED')
    await reloadedSelect.selectOption('ACTIVE')
    await expect(page.getByLabel('Status for aditya.verma@example.in')).toHaveValue('ACTIVE')

    // Searching narrows the list to one account.
    await page.locator('#customers-search').fill('isha.deshmukh')
    await page.getByRole('button', { name: 'Apply' }).click()
    await expect(page.locator('tr[data-customer-email]')).toHaveCount(1)
    await expect(page.locator('tr[data-customer-email]')).toHaveAttribute(
      'data-customer-email',
      'isha.deshmukh@example.in'
    )
  })

  test('reviews: pending queue can be approved', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL)
    await page.goto('/admin/reviews?status=PENDING')
    await expect(page.getByRole('heading', { name: 'Reviews', level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Pending', pressed: true })).toBeVisible()

    const pendingRows = page.locator('tr[data-review-title]')
    await expect(pendingRows.first()).toBeVisible()
    const before = await pendingRows.count()
    await expect(pendingRows.first()).toHaveAttribute('data-review-status', 'PENDING')

    await pendingRows.first().getByRole('button', { name: /^Approve review:/ }).click()
    await expect(page.getByText('Review approved', { exact: true })).toBeVisible()
    await expect(pendingRows).toHaveCount(before - 1)

    // The same review can be rejected again from the Approved tab.
    await page.getByRole('button', { name: 'Approved' }).click()
    await expect(page.getByRole('button', { name: 'Approved', pressed: true })).toBeVisible()
    const approvedRows = page.locator('tr[data-review-title]')
    await expect(approvedRows.first()).toBeVisible()
  })

  test('coupons: validation, create, edit and delete', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL)
    await page.goto('/admin/coupons')
    await expect(page.getByRole('heading', { name: 'Coupons', level: 1 })).toBeVisible()
    await expect(page.locator('tr[data-coupon-code="WELCOME10"]')).toBeVisible()
    await expect(page.locator('tr[data-coupon-code="SAVE20"]')).toContainText('₹300.00 off')
    await expect(page.locator('tr[data-coupon-code="FREESHIP"]')).toContainText('Free shipping')

    await page.getByRole('button', { name: 'New coupon' }).click()
    const dialog = page.getByRole('dialog', { name: 'New coupon' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Create coupon' }).click()
    await expect(dialog.getByRole('alert')).toContainText('Coupon code is required.')

    await dialog.locator('#coupon-code').fill('e2e15')
    await dialog.locator('#coupon-label').fill('15% off E2E picks')
    await dialog.locator('#coupon-value').fill('15')
    await dialog.locator('#coupon-min-subtotal').fill('999')
    await dialog.locator('#coupon-usage-limit').fill('25')
    await dialog.getByRole('button', { name: 'Create coupon' }).click()
    await expect(page.getByText('Coupon created', { exact: true })).toBeVisible()
    await expect(dialog).toBeHidden()

    const row = page.locator('tr[data-coupon-code="E2E15"]')
    await expect(row).toBeVisible()
    await expect(row).toContainText('15% off')
    await expect(row).toContainText('15% off E2E picks')
    await expect(row).toContainText('₹999')
    await expect(row).toContainText('0 / 25')

    // Duplicate codes are rejected with the server-style message.
    await page.getByRole('button', { name: 'New coupon' }).click()
    const duplicateDialog = page.getByRole('dialog', { name: 'New coupon' })
    await duplicateDialog.locator('#coupon-code').fill('E2E15')
    await duplicateDialog.locator('#coupon-label').fill('Duplicate')
    await duplicateDialog.getByRole('button', { name: 'Create coupon' }).click()
    await expect(duplicateDialog.getByRole('alert')).toContainText('A coupon with this code already exists.')
    await duplicateDialog.getByRole('button', { name: 'Cancel' }).click()

    // Edit the value and label.
    await page.getByRole('button', { name: 'Edit coupon E2E15' }).click()
    const editDialog = page.getByRole('dialog', { name: 'Edit coupon' })
    await expect(editDialog.locator('#coupon-code')).toHaveValue('E2E15')
    await editDialog.locator('#coupon-value').fill('20')
    await editDialog.locator('#coupon-label').fill('20% off E2E picks')
    await editDialog.getByRole('button', { name: 'Save coupon' }).click()
    await expect(page.getByText('Coupon updated', { exact: true })).toBeVisible()
    await expect(row).toContainText('20% off')
    await expect(row).toContainText('20% off E2E picks')

    // Delete with confirmation.
    await page.getByRole('button', { name: 'Delete coupon E2E15' }).click()
    const confirm = page.getByRole('dialog', { name: 'Delete coupon E2E15?' })
    await expect(confirm).toBeVisible()
    await confirm.getByRole('button', { name: 'Delete coupon' }).click()
    await expect(page.getByText('Coupon deleted', { exact: true })).toBeVisible()
    await expect(page.locator('tr[data-coupon-code="E2E15"]')).toHaveCount(0)
  })

  test('catalog: category and brand CRUD plus guarded deletes', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL)
    await page.goto('/admin/catalog')
    await expect(page.getByRole('heading', { name: 'Catalog', level: 1 })).toBeVisible()
    await expect(page.locator('tr[data-category-name="Audio"]')).toBeVisible()

    // A category that still has products cannot be deleted.
    await page.getByRole('button', { name: 'Delete category Audio' }).click()
    const blocked = page.getByRole('dialog', { name: 'Delete category Audio?' })
    await expect(blocked).toContainText('still has')
    await blocked.getByRole('button', { name: 'Delete category' }).click()
    await expect(page.getByText('Could not delete', { exact: true })).toBeVisible()
    await expect(page.locator('tr[data-category-name="Audio"]')).toBeVisible()

    // Add a new category.
    await page.getByRole('button', { name: 'Add category' }).click()
    const categoryDialog = page.getByRole('dialog', { name: 'Add category' })
    await categoryDialog.getByRole('button', { name: 'Save category' }).click()
    await expect(categoryDialog.getByRole('alert')).toContainText('Name is required.')
    await categoryDialog.locator('#category-name').fill('E2E Desk Setup')
    await categoryDialog.locator('#category-slug').fill('e2e-desk-setup')
    await categoryDialog.locator('#category-description').fill('Lamps, stands and organisers.')
    await categoryDialog.getByRole('button', { name: 'Save category' }).click()
    await expect(page.getByText('Category created', { exact: true })).toBeVisible()
    const categoryRow = page.locator('tr[data-category-name="E2E Desk Setup"]')
    await expect(categoryRow).toBeVisible()
    await expect(categoryRow).toContainText('/e2e-desk-setup')

    // Edit it.
    await page.getByRole('button', { name: 'Edit category E2E Desk Setup' }).click()
    const editCategory = page.getByRole('dialog', { name: 'Edit category' })
    await expect(editCategory.locator('#category-name')).toHaveValue('E2E Desk Setup')
    await editCategory.locator('#category-name').fill('E2E Workspace')
    await editCategory.locator('#category-slug').fill('e2e-workspace')
    await editCategory.getByRole('button', { name: 'Save category' }).click()
    await expect(page.getByText('Category updated', { exact: true })).toBeVisible()
    const editedCategory = page.locator('tr[data-category-name="E2E Workspace"]')
    await expect(editedCategory).toBeVisible()
    await expect(page.locator('tr[data-category-name="E2E Desk Setup"]')).toHaveCount(0)

    // Delete the now-empty category.
    await page.getByRole('button', { name: 'Delete category E2E Workspace' }).click()
    const deleteCategory = page.getByRole('dialog', { name: 'Delete category E2E Workspace?' })
    await deleteCategory.getByRole('button', { name: 'Delete category' }).click()
    await expect(page.getByText('Category deleted', { exact: true })).toBeVisible()
    await expect(page.locator('tr[data-category-name="E2E Workspace"]')).toHaveCount(0)

    // Brand CRUD.
    await page.getByRole('button', { name: 'Add brand' }).click()
    const brandDialog = page.getByRole('dialog', { name: 'Add brand' })
    await brandDialog.locator('#brand-name').fill('E2E Northlight')
    await brandDialog.locator('#brand-slug').fill('e2e-northlight')
    await brandDialog.getByRole('button', { name: 'Save brand' }).click()
    await expect(page.getByText('Brand created', { exact: true })).toBeVisible()
    const brandRow = page.locator('tr[data-brand-name="E2E Northlight"]')
    await expect(brandRow).toBeVisible()

    await page.getByRole('button', { name: 'Edit brand E2E Northlight' }).click()
    const editBrand = page.getByRole('dialog', { name: 'Edit brand' })
    await editBrand.locator('#brand-name').fill('E2E Northlight Studio')
    await editBrand.getByRole('button', { name: 'Save brand' }).click()
    await expect(page.getByText('Brand updated', { exact: true })).toBeVisible()
    await expect(page.locator('tr[data-brand-name="E2E Northlight Studio"]')).toBeVisible()

    await page.getByRole('button', { name: 'Delete brand E2E Northlight Studio' }).click()
    const deleteBrand = page.getByRole('dialog', { name: 'Delete brand E2E Northlight Studio?' })
    await deleteBrand.getByRole('button', { name: 'Delete brand' }).click()
    await expect(page.getByText('Brand deleted', { exact: true })).toBeVisible()
    await expect(page.locator('tr[data-brand-name="E2E Northlight Studio"]')).toHaveCount(0)
  })
})

test.describe('UrbanCart admin console on mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('drawer navigation and solid layout without horizontal overflow', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL)
    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible()
    await expectNoGlassmorphism(page)

    // The desktop sidebar is hidden on phones; the drawer replaces it.
    await expect(page.getByRole('complementary').or(page.locator('aside')).first()).toBeHidden()

    const openDrawer = page.getByRole('button', { name: 'Open admin navigation' })
    await expect(openDrawer).toBeVisible()
    await openDrawer.click()
    const drawer = page.getByRole('dialog', { name: 'Admin navigation' })
    await expect(drawer).toBeVisible()
    await expect(drawer.getByRole('link', { name: 'Dashboard' })).toBeVisible()
    await drawer.getByRole('link', { name: 'Products' }).click()

    await expect(page).toHaveURL(/\/admin\/products$/)
    await expect(drawer).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Products', level: 1 })).toBeVisible()

    // Close the drawer with its close button on another page.
    await openDrawer.click()
    await expect(drawer).toBeVisible()
    await drawer.getByRole('button', { name: 'Close admin navigation' }).click()
    await expect(drawer).toBeHidden()

    for (const route of ['/admin', '/admin/orders', '/admin/products', '/admin/coupons']) {
      await page.goto(route)
      await expect(page.locator('main#admin-main')).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(1)
      await expectNoGlassmorphism(page)
    }
  })
})
