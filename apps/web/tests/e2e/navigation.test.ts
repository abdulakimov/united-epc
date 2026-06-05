import { test, expect } from '@playwright/test'

test.describe('Navigatsiya va locale', () => {

  test('Bosh sahifa UZ — asosiy elementlar ko\'rinadi', async ({ page }) => {
    await page.goto('/uz')
    await expect(page.locator('img[alt="UNITED EPC"]').first()).toBeVisible()
    await expect(page.locator('header')).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()
  })

  test('Bosh sahifa RU — rus tilida yuklanadi', async ({ page }) => {
    await page.goto('/ru')
    await expect(page.locator('img[alt="UNITED EPC"]').first()).toBeVisible()
    // Ruscha Katalog linki (header)
    await expect(page.getByRole('link', { name: /каталог/i }).first()).toBeVisible()
  })

  test('UZ → RU locale almashtirish', async ({ page }) => {
    await page.goto('/uz')
    await page.getByRole('button', { name: /UZ/i }).click()
    await page.getByText('Русский').click()
    await expect(page).toHaveURL(/\/ru/)
  })

  test('Header → Katalog linki ishlaydi', async ({ page }) => {
    await page.goto('/uz')
    await page.getByRole('link', { name: /katalog/i }).first().click()
    await expect(page).toHaveURL('/uz/catalog')
    await expect(page.locator('aside')).toBeVisible({ timeout: 10000 })
  })

  test('/uz/brands — sahifa yuklanadi', async ({ page }) => {
    await page.goto('/uz/brands')
    await expect(page).toHaveURL('/uz/brands')
    await expect(page.locator('h1')).toBeVisible()
  })

  test('/uz/contact — sahifa yuklanadi', async ({ page }) => {
    // To'g'ridan-to'g'ri URL ga o'tamiz (header linkni kutmaymiz)
    await page.goto('/uz/contact')
    await page.waitForLoadState('domcontentloaded')
    await expect(page).toHaveURL('/uz/contact')
    await expect(page.locator('h1')).toBeVisible({ timeout: 15000 })
  })

  test('/uz/about — sahifa yuklanadi', async ({ page }) => {
    await page.goto('/uz/about')
    await expect(page.locator('h1')).toBeVisible({ timeout: 10000 })
  })

  test('Footer ko\'rinadi va logotipi bor', async ({ page }) => {
    await page.goto('/uz')
    const footer = page.locator('footer')
    await expect(footer).toBeVisible()
    await expect(footer.locator('img[alt="UNITED EPC"]')).toBeVisible()
  })

  test('404 sahifasi — mavjud bo\'lmagan URL', async ({ page }) => {
    const res = await page.goto('/uz/bu-sahifa-yoq-123')
    expect(res?.status()).toBe(404)
  })

})
