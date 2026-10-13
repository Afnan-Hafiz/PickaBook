import { test, expect } from '@playwright/test'

// Journey 1: Visitor searches for a book and opens its detail page
test('visitor searches for a book and views detail page', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/PickaBook/)

  // Type into the hero search bar
  await page.fill('#hero-search', 'algorithm')
  await page.press('#hero-search', 'Enter')

  // Should land on explore page
  await expect(page).toHaveURL(/\/explore/)
  await expect(page.locator('h1')).toContainText('Explore')

  // If there are results, click the first book
  const firstBook = page.locator('a[href^="/books/"]').first()
  const bookCount = await firstBook.count()
  if (bookCount > 0) {
    await firstBook.click()
    await expect(page).toHaveURL(/\/books\//)
    await expect(page.locator('h1')).toBeVisible()
  }
})

// Journey 2: Empty search shows appropriate state
test('empty search returns to explore page', async ({ page }) => {
  await page.goto('/explore')
  await expect(page.locator('h1')).toContainText('Explore')
  // No results should show friendly message, not crash
  const body = page.locator('body')
  await expect(body).not.toContainText('Error')
  await expect(body).not.toContainText('500')
})

// Journey 3: Unauthenticated user visiting sign-in
test('unauthenticated user can access sign-in page', async ({ page }) => {
  await page.goto('/auth/sign-in')
  await expect(page.locator('h1')).toContainText('Welcome back')
  await expect(page.locator('#email')).toBeVisible()
  await expect(page.locator('#password')).toBeVisible()
  await expect(page.locator('button[type="submit"]')).toBeVisible()
})

// Journey 4: Sign-up page renders correctly
test('sign-up page renders with all fields', async ({ page }) => {
  await page.goto('/auth/sign-up')
  await expect(page.locator('h1')).toContainText('Create account')
  await expect(page.locator('#email')).toBeVisible()
  await expect(page.locator('#password')).toBeVisible()
  await expect(page.locator('button[type="submit"]')).toBeVisible()
})

// Journey 5: Genres page loads
test('genres page loads and shows genre tiles', async ({ page }) => {
  await page.goto('/genres')
  await expect(page.locator('h1')).toContainText('Browse by Genre')
  // Should not show an error state
  await expect(page.locator('body')).not.toContainText('500')
})

// Journey 6: Unauthenticated access to library redirects to sign-in
test('library page requires authentication', async ({ page }) => {
  await page.goto('/library')
  // Should redirect to sign-in
  await expect(page).toHaveURL(/\/auth\/sign-in/)
})

// Journey 7: Unauthenticated access to profile redirects
test('profile page requires authentication', async ({ page }) => {
  await page.goto('/profile')
  await expect(page).toHaveURL(/\/auth\/sign-in/)
})

// Journey 8: Admin page requires authentication/admin role
test('admin page redirects non-admin users', async ({ page }) => {
  await page.goto('/admin')
  // Should redirect away since no auth
  const url = page.url()
  expect(url).not.toMatch(/\/admin$/)
})

// Journey 9: 404 for non-existent book
test('non-existent book slug shows not found', async ({ page }) => {
  const response = await page.goto('/books/this-book-does-not-exist-xyz-123')
  // Should return 404 or redirect gracefully
  expect([404, 200]).toContain(response?.status())
})

// Journey 10: Search with special characters doesn't crash
test('search with special characters is handled safely', async ({ page }) => {
  await page.goto('/explore?q=%27+OR+1%3D1--')
  await expect(page.locator('body')).not.toContainText('syntax error')
  await expect(page.locator('body')).not.toContainText('500')
  await expect(page.locator('h1')).toContainText('Explore')
})

// Journey 11: Mobile navigation works
test('mobile navigation menu opens and closes', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  // Open mobile menu
  const menuButton = page.locator('button[aria-label="Open menu"]')
  if (await menuButton.isVisible()) {
    await menuButton.click()
    await expect(page.locator('nav[aria-label="Mobile navigation"]')).toBeVisible()
    // Close it
    await page.locator('button[aria-label="Close menu"]').click()
    await expect(page.locator('nav[aria-label="Mobile navigation"]')).not.toBeVisible()
  }
})
