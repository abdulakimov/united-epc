import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:3000'

// ── Barcha muhim URLlar 200 qaytaradimi ────────────────────────────────────
const PAGES = [
  '/uz',
  '/ru',
  '/uz/catalog',
  '/ru/catalog',
  '/uz/about',
  '/ru/about',
  '/uz/contact',
  '/ru/contact',
  '/uz/brands',
  '/ru/brands',
  '/robots.txt',
  '/sitemap.xml',
]

for (const path of PAGES) {
  test(`smoke: ${path} → 200`, async ({ request }) => {
    const res = await request.get(`${BASE}${path}`)
    expect(res.status(), `${path} should return 200`).toBe(200)
  })
}

// ── SEO fayllar to'g'ri kontent qaytaradimi ────────────────────────────────
test('robots.txt — to\'g\'ri content', async ({ request }) => {
  const res = await request.get(`${BASE}/robots.txt`)
  expect(res.status()).toBe(200)
  const body = await res.text()
  // Next.js robots.ts "User-Agent" yozadi (katta A)
  expect(body.toLowerCase()).toContain('user-agent')
  expect(body.toLowerCase()).toContain('sitemap')
})

test('sitemap.xml — to\'g\'ri XML tuzilmasi', async ({ request }) => {
  const res = await request.get(`${BASE}/sitemap.xml`)
  expect(res.status()).toBe(200)
  const body = await res.text()
  expect(body).toContain('<urlset')
  expect(body).toContain('<loc>')
  // Dev da localhost, prod da unitedepc.uz — ikkalasini ham qabul qilamiz
  expect(body.includes('localhost:3000') || body.includes('unitedepc.uz')).toBe(true)
  // UZ va RU sahifalar bor
  expect(body).toContain('/uz/')
  expect(body).toContain('/ru/')
})

// ── API endpoint ishlayaptimi ──────────────────────────────────────────────
test('POST /api/inquiry — validation error (bo\'sh so\'rov)', async ({ request }) => {
  const res = await request.post(`${BASE}/api/inquiry`, {
    data: {},
    headers: { 'Content-Type': 'application/json' },
  })
  expect([400, 422]).toContain(res.status())
})
