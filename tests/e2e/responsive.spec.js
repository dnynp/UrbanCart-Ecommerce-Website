import { expect, test } from '@playwright/test'

const VIEWPORTS = [
  { name: 'small-mobile', width: 320, height: 568 },
  { name: 'mobile', width: 375, height: 812 },
  { name: 'large-mobile', width: 430, height: 932 },
  { name: 'tablet-portrait', width: 768, height: 1024 },
  { name: 'tablet-landscape', width: 1024, height: 768 },
  { name: 'laptop', width: 1366, height: 768 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'large-desktop', width: 1920, height: 1080 },
]

const ROUTES = [
  '/',
  '/shop',
  '/shop?category=Audio&sort=price-asc',
  '/product/halcyon-pro-headphones',
  '/cart',
  '/checkout',
  '/login',
  '/signup',
  '/forgot-password',
  '/wishlist',
  '/about',
  '/contact',
  '/faq',
  '/policies',
  '/policies/privacy',
  '/this-route-does-not-exist',
]

async function seedCart(page) {
  await page.goto('/product/halcyon-pro-headphones')
  await page.getByRole('button', { name: /^Add to bag/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Shopping bag' })
  await expect(drawer).toBeVisible()
  await drawer.getByRole('button', { name: 'Close bag' }).click()
  await expect(drawer).toBeHidden()
}

for (const viewport of VIEWPORTS) {
  test(`${viewport.name} (${viewport.width}x${viewport.height}) has no layout breakage`, async ({
    page,
  }) => {
    const consoleErrors = []
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text())
    })
    page.on('pageerror', (error) => consoleErrors.push(error.message))

    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await seedCart(page)

    for (const route of ROUTES) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(350)

      const audit = await page.evaluate(() => {
        const root = document.documentElement
        return {
          overflow: root.scrollWidth - window.innerWidth,
          brokenImages: [...document.images]
            .filter((image) => image.complete && image.naturalWidth === 0)
            .map((image) => image.currentSrc || image.src),
          emptyButtons: [...document.querySelectorAll('button')]
            .filter((button) => {
              const rect = button.getBoundingClientRect()
              return rect.width > 0 && rect.height > 0 && !button.textContent.trim() && !button.getAttribute('aria-label')
            })
            .length,
        }
      })

      expect(audit.overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(1)
      expect(audit.brokenImages, `broken images on ${route}`).toEqual([])
      expect(audit.emptyButtons, `unlabelled buttons on ${route}`).toBe(0)
      await expect(page.getByRole('banner')).toBeVisible()
      await expect(page.locator('main')).toBeVisible()
    }

    expect(consoleErrors, 'browser console errors').toEqual([])
  })
}

test('navigation adapts between mobile, tablet and desktop', async ({ page }) => {
  // Mobile: hamburger opens the animated drawer.
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  const mobileNav = page.getByRole('dialog', { name: 'Site navigation' })
  await expect(mobileNav).toBeVisible()
  await expect(mobileNav.getByRole('link', { name: 'New Arrivals' })).toBeVisible()
  await mobileNav.getByRole('link', { name: 'Shop', exact: true }).click()
  await expect(mobileNav).toBeHidden()
  await expect(page).toHaveURL(/\/shop$/)

  // Tablet keeps the compact header with the drawer.
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible()
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toBeVisible()
  await page.getByRole('button', { name: 'Close navigation menu' }).click()

  // Desktop shows the floating pill navigation and the categories dropdown.
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeHidden()
  await page.getByRole('button', { name: 'Categories' }).click()
  const categoriesMenu = page.getByRole('banner')
  await expect(categoriesMenu.getByRole('link', { name: /Audio/ })).toBeVisible()
  await categoriesMenu.getByRole('link', { name: /Audio/ }).click()
  await expect(page).toHaveURL(/category=Audio/)
})

test('search, gallery, quantity and cart interactions work on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/shop')
  await page.locator('#shop-search').fill('watch')
  await expect(page).toHaveURL(/search=watch/)
  await expect(page.getByText(/of \d+ products?/)).toBeVisible()

  await page.goto('/product/halcyon-pro-headphones')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halcyon Pro Headphones')

  // Gallery navigation.
  await expect(page.getByText('1 / 2')).toBeVisible()
  await page.getByRole('button', { name: 'View image 2 of 2' }).click()
  await expect(page.getByText('2 / 2')).toBeVisible()

  // Quantity stepper.
  const quantity = page.getByRole('group', { name: 'Quantity' })
  await quantity.getByRole('button', { name: 'Increase quantity' }).click()
  await expect(quantity.getByText('2')).toBeVisible()

  // Add to bag and open the drawer.
  await page.getByRole('button', { name: /^Add to bag/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Shopping bag' })
  await expect(drawer).toBeVisible()
  await expect(drawer.getByText('Halcyon Pro Headphones')).toBeVisible()
  await drawer.getByRole('button', { name: 'Close bag' }).click()

  // Wishlist state updates (the header link is hidden on the smallest screens).
  await page.getByRole('button', { name: /Save .* to wishlist$/ }).first().click()
  await expect(page.getByRole('button', { name: /Remove .* from wishlist$/ }).first()).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('urbancart-wishlist')).state.ids)
  expect(saved.length).toBeGreaterThan(0)
})
