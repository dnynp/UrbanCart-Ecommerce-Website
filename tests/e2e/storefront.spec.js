import { expect, test } from '@playwright/test'

test.describe('UrbanCart storefront', () => {
  test('home, shop search, filters, sorting, layout toggle and pagination', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('The everyday,')
    await expect(page.getByRole('link', { name: 'Shop the collection' }).first()).toBeVisible()

    await page.getByRole('link', { name: 'Shop the collection' }).first().click()
    await expect(page).toHaveURL(/\/shop$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The full collection')

    const showing = page.locator('p[aria-live="polite"]')
    await expect(showing).toContainText('of 25 products')
    await expect(page.getByRole('heading', { name: 'Halcyon Pro Headphones' })).toBeVisible()

    // Search (debounced) narrows results and keeps the URL shareable.
    await page.locator('#shop-search').fill('headphones')
    await expect(page).toHaveURL(/search=headphones/)
    await expect(showing).toContainText('of 1 product')
    await expect(page.getByRole('heading', { name: 'Halcyon Pro Headphones' })).toBeVisible()

    await page.getByRole('button', { name: 'Clear search' }).click()
    await expect(showing).toContainText('of 25 products')

    // Category filter
    const filters = page.getByRole('complementary', { name: 'Product filters' })
    await filters.getByText('Audio', { exact: true }).click()
    await expect(filters.getByRole('checkbox', { name: /Audio/ })).toBeChecked()
    await expect(page).toHaveURL(/category=Audio/)
    await expect(showing).toContainText('of 4 products')
    await expect(page.getByRole('heading', { name: 'Studio Heavyweight Hoodie' })).toHaveCount(0)

    // Sorting
    await page.locator('#sort').selectOption('price-asc')
    await expect(page).toHaveURL(/sort=price-asc/)
    await expect(showing).toContainText('of 4 products')

    // Remove the category chip to get back to the full catalogue.
    await page.getByRole('button', { name: 'Audio Remove filter' }).click()
    await expect(showing).toContainText('of 25 products')

    // Pagination
    await page.getByRole('button', { name: 'Page 2' }).click()
    await expect(page).toHaveURL(/page=2/)
    await expect(showing).toContainText('Showing 10–18 of 25')

    // List layout toggle
    await page.getByRole('button', { name: 'List view' }).click()
    await expect(page).toHaveURL(/view=list/)
    await expect(page.getByRole('button', { name: 'Add to bag' }).first()).toBeVisible()

    // An impossible combination shows a helpful empty state.
    await page.locator('#shop-search').fill('zzzz-no-such-product')
    await expect(page.getByText('No products match those filters')).toBeVisible()
    await page.getByRole('button', { name: 'Clear all filters' }).click()
    await expect(showing).toContainText('of 25 products')
  })

  test('product page, coupon, three-step demo checkout and order confirmation', async ({
    page,
  }) => {
    await page.goto('/product/halcyon-pro-headphones')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halcyon Pro Headphones')

    // Colour + quantity + add to bag
    await page.getByRole('button', { name: 'Mist' }).click()
    await page.getByRole('button', { name: 'Increase quantity' }).click()
    await expect(page.getByRole('button', { name: /^Add to bag/ })).toBeVisible()
    await page.getByRole('button', { name: /^Add to bag/ }).click()

    const drawer = page.getByRole('dialog', { name: 'Shopping bag' })
    await expect(drawer).toBeVisible()
    await expect(drawer.getByText('Halcyon Pro Headphones')).toBeVisible()
    await drawer.getByRole('button', { name: 'Close bag' }).click()
    await expect(drawer).toBeHidden()

    await page.goto('/cart')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Your bag')
    await expect(page.getByText('Halcyon Pro Headphones').first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Proceed to checkout' })).toBeVisible()

    // An unknown coupon is rejected with a helpful message.
    await page.locator('#coupon-code').fill('NOPE')
    await page.getByRole('button', { name: 'Apply', exact: true }).click()
    await expect(page.getByRole('alert')).toContainText('not a valid coupon')

    // SAVE20 applies to the ₹13,998 subtotal.
    await page.locator('#coupon-code').fill('save20')
    await page.getByRole('button', { name: 'Apply', exact: true }).click()
    await expect(page.getByText('SAVE20 applied')).toBeVisible()
    await expect(page.getByText(/Discount · SAVE20/)).toBeVisible()

    await page.getByRole('link', { name: 'Proceed to checkout' }).click()
    await expect(page).toHaveURL(/\/checkout$/)
    await expect(page.getByRole('heading', { name: /A few details/ })).toBeVisible()

    // Step 1 validation
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await expect(page.getByText('Email is required')).toBeVisible()
    await expect(page.getByText('First name is required')).toBeVisible()
    await expect(page.getByText('Enter a valid 10-digit Indian mobile number')).toBeVisible()

    await page.getByLabel('Email address').fill('dnyaneshwar@urbancart.example')
    await page.getByLabel('First name').fill('Dnyaneshwar')
    await page.getByLabel('Last name').fill('Morgan')
    await page.getByLabel('Phone number').fill('9876543210')
    await page.getByRole('button', { name: 'Continue to delivery' }).click()

    // Step 2 validation + shipping selection
    await expect(page.getByText('Shipping address')).toBeVisible()
    await page.getByLabel('Street address').fill('')
    await page.getByRole('button', { name: 'Continue to payment' }).click()
    await expect(page.getByText('Street address is required')).toBeVisible()

    await page.getByLabel('Street address').fill('Shop 12, FC Road, Shivaji Nagar')
    await page.getByLabel('City').fill('Pune')
    await page.getByLabel('State').selectOption('Maharashtra')
    await page.getByLabel('PIN code').fill('411005')
    await page.locator('label').filter({ hasText: 'Express delivery' }).click()
    await expect(page.getByRole('radio', { name: /Express delivery/ })).toBeChecked()
    await page.getByRole('button', { name: 'Continue to payment' }).click()

    // Step 3: demo payment method + terms
    await expect(page.getByText('Payment method', { exact: true })).toBeVisible()
    await page.getByRole('checkbox').check()
    const placeOrder = page.getByRole('button', { name: /^Place order/ })
    await expect(placeOrder).toContainText('₹16,292.64')
    await placeOrder.click()

    await expect(page).toHaveURL(/\/order\/VY-[A-Z0-9]+$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Thank you, Dnyaneshwar.')
    await expect(page.getByText('Demo order confirmed')).toBeVisible()
    await expect(page.getByText('₹16,292.64').first()).toBeVisible()
    await expect(page.getByRole('button', { name: /Open shopping bag, 0 items/ })).toBeVisible()

    // The demo order is persisted locally.
    const storedOrders = await page.evaluate(
      () => JSON.parse(localStorage.getItem('urbancart-orders')).state.orders
    )
    expect(storedOrders).toHaveLength(1)
    expect(storedOrders[0].shippingMethod.id).toBe('express')
    expect(storedOrders[0].items[0]).toMatchObject({ quantity: 2, color: 'Mist' })
    expect(storedOrders[0].totals.couponCode).toBe('SAVE20')
  })

  test('wishlist persistence, move to bag and theme persistence', async ({ page }) => {
    await page.goto('/shop')
    await expect(page.getByRole('heading', { name: 'Halcyon Pro Headphones' })).toBeVisible()

    await page
      .getByRole('button', { name: /^Save .* to wishlist$/ })
      .first()
      .click()
    await expect(page.getByRole('link', { name: 'Wishlist, 1 saved' })).toBeVisible()

    await page.goto('/wishlist')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Your wishlist (1)')
    await expect(page.getByRole('button', { name: /^Move (?!all).+ to bag$/ })).toBeVisible()

    await page.getByRole('button', { name: 'Move all to bag' }).click()
    await expect(page.getByText('Nothing saved — yet')).toBeVisible()
    await expect(page.getByRole('button', { name: /Open shopping bag, 1 item/ })).toBeVisible()

    // Theme choice survives a reload and updates the document palette.
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.getByRole('button', { name: 'Switch to light theme' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible()
    await page.getByRole('button', { name: 'Switch to dark theme' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    // The bag also survives a reload.
    await page.reload()
    await expect(page.getByRole('button', { name: /Open shopping bag, 1 item/ })).toBeVisible()
  })

  test('demo auth: protected profile, sign-up, profile edit, sign-out and sign-in', async ({
    page,
  }) => {
    await page.goto('/profile')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Sign in to your account' })).toBeVisible()

    await page.getByRole('tab', { name: 'Create account' }).click()
    await expect(page).toHaveURL(/\/signup$/)

    // Validation
    await page.getByRole('button', { name: 'Create account', exact: true }).click()
    await expect(page.getByText('Name must be at least 2 characters')).toBeVisible()
    await expect(page.getByText('Email is required')).toBeVisible()
    await expect(page.getByText('Use at least 8 characters')).toBeVisible()

    await page.getByLabel('Full name').fill('Yash Patil')
    await page.getByLabel('Email address').fill('yash@urbancart.example')
    await page.getByLabel('Password', { exact: true }).fill('vellum123')
    await page.getByLabel('Confirm password').fill('vellum123')
    await page.getByRole('checkbox').check()
    await page.getByRole('button', { name: 'Create account', exact: true }).click()

    await expect(page).toHaveURL(/\/profile$/)
    await expect(page.getByRole('heading', { name: 'Hello, Yash.' })).toBeVisible()
    await expect(page.getByText('Demo account').first()).toBeVisible()

    // Passwords must never be persisted.
    const storageKeys = await page.evaluate(() => Object.keys(localStorage))
    expect(storageKeys).toContain('urbancart-auth')
    const authRaw = await page.evaluate(() => localStorage.getItem('urbancart-auth'))
    expect(authRaw).not.toContain('vellum123')
    expect(authRaw).not.toContain('password')

    // Edit profile
    await page.getByLabel('Full name').fill('Yash Chavan')
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByText('Saved locally.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Hello, Yash.' })).toBeVisible()

    // Sign out with confirmation
    await page.getByRole('button', { name: 'Sign out' }).click()
    const dialog = page.getByRole('dialog', { name: 'Sign out of your demo account?' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Sign out' }).click()
    // The guard sends signed-out visitors to the demo sign-in screen…
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Sign in to your account' })).toBeVisible()
    // …and signing back in returns to the page they were trying to reach.
    await page.getByLabel('Email address').fill('demo@urbancart.example')
    await page.getByLabel('Password', { exact: true }).fill('secret1')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page).toHaveURL(/\/profile$/)
    await expect(page.getByRole('heading', { name: 'Hello, demo.' })).toBeVisible()
  })

  test('FAQ search, contact form, newsletter and 404 page', async ({ page }) => {
    // FAQ
    await page.goto('/faq')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Questions, answered.')
    await page.getByLabel('Search frequently asked questions').fill('coupon')
    await expect(page.getByText(/answers? matching/)).toBeVisible()
    const question = page.getByRole('button', { name: 'Which coupon codes can I use?' })
    await expect(question).toBeVisible()
    await question.click()
    await expect(page.getByText(/WELCOME10 gives 10% off/)).toBeVisible()

    // Contact
    await page.goto('/contact')
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText('Please tell us your name')).toBeVisible()
    await expect(page.getByText('Add a short subject')).toBeVisible()

    await page.getByLabel('Your name *').fill('Lokesh Chavan')
    await page.getByLabel('Email address *').fill('lokesh@urbancart.example')
    await page.getByLabel('Subject *').fill('Question about delivery')
    await page
      .getByLabel('Message *')
      .fill('Hello, I would love to know when the Meridian watch is back in stock.')
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(
      page.getByRole('heading', { name: /Thanks, Lokesh/ })
    ).toBeVisible()
    await expect(page.getByText(/VY-/).first()).toBeVisible()

    // Newsletter (home)
    await page.goto('/')
    await page.locator('#newsletter-email').scrollIntoViewIfNeeded()
    await page.locator('#newsletter-email').fill('not-an-email')
    await page.getByRole('button', { name: 'Subscribe' }).click()
    await expect(page.getByText('Enter a valid email address')).toBeVisible()
    await page.locator('#newsletter-email').fill('reader@urbancart.example')
    await page.getByRole('button', { name: 'Subscribe' }).click()
    await expect(page.getByRole('heading', { name: "You're on the list." })).toBeVisible()

    // 404
    await page.goto('/this-page-does-not-exist')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("This aisle doesn't exist.")
    await page.getByRole('link', { name: 'Back to home' }).click()
    await expect(page).toHaveURL(/\/$/)
  })
})
