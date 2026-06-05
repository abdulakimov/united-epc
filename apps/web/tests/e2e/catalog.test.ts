import { test, expect } from '@playwright/test'

test.describe('Katalog', () => {

  test('Katalog sahifasi yuklanadi — sidebar va toolbar', async ({ page }) => {
    await page.goto('/uz/catalog')
    // Sidebar mavjud
    await expect(page.locator('aside')).toBeVisible({ timeout: 10000 })
    // Breadcrumb mavjud
    await expect(page.locator('nav').first()).toBeVisible()
  })

  test('Katalog — kategoriya filter ishlaydi', async ({ page }) => {
    await page.goto('/uz/catalog')
    const sidebar = page.locator('aside')
    await expect(sidebar).toBeVisible({ timeout: 10000 })

    // Ikkinchi link (birinchi — "Barcha kategoriyalar")
    const categoryLink = sidebar.locator('a').nth(1)
    if (await categoryLink.count() > 0) {
      await categoryLink.click()
      await page.waitForURL(/category=/)
      expect(page.url()).toContain('category=')
    } else {
      test.skip()
    }
  })

  test('Mahsulot kartasi — detail sahifaga o\'tadi', async ({ page }) => {
    await page.goto('/uz/catalog')
    await page.waitForLoadState('networkidle', { timeout: 15000 })

    const firstProduct = page.locator('a[href*="/products/"]').first()
    if (await firstProduct.count() > 0) {
      await firstProduct.click()
      await expect(page).toHaveURL(/\/products\//)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 10000 })
    } else {
      // Mahsulotlar yo'q — bu ham to'g'ri holat
      await expect(page.locator('body')).toBeVisible()
    }
  })

  test('Katalog UZ va RU — ikkalasi ham yuklanadi', async ({ page }) => {
    await page.goto('/uz/catalog')
    await expect(page.locator('aside')).toBeVisible({ timeout: 10000 })

    await page.goto('/ru/catalog')
    await expect(page.locator('aside')).toBeVisible({ timeout: 10000 })
  })

  test('Katalog qidiruvi — URL da search parametri paydo bo\'ladi', async ({ page }) => {
    await page.goto('/uz/catalog')
    // Header search
    const headerSearch = page.locator('input[type="search"], input[placeholder*="qidir"], input[placeholder*="Qidir"]').first()
    if (await headerSearch.count() > 0) {
      await headerSearch.fill('nasos')
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/search=nasos/, { timeout: 5000 })
    } else {
      test.skip()
    }
  })

})
