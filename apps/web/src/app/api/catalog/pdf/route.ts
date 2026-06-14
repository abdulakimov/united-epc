import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { PDFDocument, rgb, StandardFonts, type PDFFont } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import { getProducts } from '@/lib/products'
import { getCategories } from '@/lib/catalog'
import { lf } from '@/lib/locale'

/** Resolve a bundled public asset across run contexts (VPS cwd=/opt/united-epc, dev cwd=apps/web). */
function assetPath(...parts: string[]): string | null {
  const candidates = [
    join(process.cwd(), 'apps', 'web', 'public', ...parts),
    join(process.cwd(), 'public', ...parts),
  ]
  for (const c of candidates) if (existsSync(c)) return c
  return null
}

const BRAND = rgb(0.961, 0.620, 0.043) // #F59E0B
const DARK  = rgb(0.102, 0.102, 0.102)  // #1a1a1a
const GRAY  = rgb(0.42,  0.42,  0.42)
const LGRAY = rgb(0.91,  0.91,  0.91)
const WHITE = rgb(1, 1, 1)
const ROW_ALT = rgb(0.98, 0.98, 0.98)

function formatPrice(price: number | null, onRequest: boolean, locale: string): string {
  if (onRequest || price === null)
    return locale === 'ru' ? 'Po zaprosu' : "So'rov asosida"
  const formatted = new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 0 }).format(price)
  return locale === 'ru' ? `${formatted} sum` : `${formatted} so'm`
}

function truncate(text: string, maxLen: number): string {
  return text.length > maxLen ? text.slice(0, maxLen - 1) + '…' : text
}

export async function GET(req: NextRequest) {
  try {
  const sp  = req.nextUrl.searchParams
  const locale   = sp.get('locale') ?? 'uz'
  const category = sp.get('category') ?? undefined
  const brand    = sp.get('brand')    ?? undefined
  const search   = sp.get('search')   ?? undefined
  const sort     = (sp.get('sort') ?? 'default') as 'default' | 'newest'
  const pageNum  = Math.max(1, Number(sp.get('page') ?? '1') || 1)

  const [result, categories] = await Promise.all([
    getProducts({ categorySlug: category, brandSlug: brand, search, sortBy: sort, page: pageNum, pageSize: 100 }),
    getCategories(),
  ])

  const catMap = new Map(categories.map(c => [c.id, lf(c as Record<string, unknown>, 'name', locale)]))

  // ----- build PDF -----
  const pdfDoc = await PDFDocument.create()
  pdfDoc.registerFontkit(fontkit)

  // Unicode font (Cyrillic + Latin + Uzbek). The catalog has Russian product
  // names, which StandardFonts (WinAnsi) cannot encode — embed DejaVu Sans.
  // Fall back to Helvetica + ASCII sanitization if the font files are missing.
  let fontRegular: PDFFont
  let fontBold: PDFFont
  let unicodeFont = false
  const regPath = assetPath('fonts', 'DejaVuSans.ttf')
  const boldPath = assetPath('fonts', 'DejaVuSans-Bold.ttf')
  if (regPath && boldPath) {
    fontRegular = await pdfDoc.embedFont(readFileSync(regPath), { subset: true })
    fontBold = await pdfDoc.embedFont(readFileSync(boldPath), { subset: true })
    unicodeFont = true
  } else {
    fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)
    fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  }
  // When falling back to Helvetica, strip glyphs it cannot encode so drawText never throws.
  const enc = (s: string): string => (unicodeFont ? s : s.replace(/[^\x00-\xFF]/g, '?'))

  // Embed logo (use pre-resized 300x109 version to keep PDF small)
  let logoImage: Awaited<ReturnType<typeof pdfDoc.embedPng>> | null = null
  try {
    const logoPath = assetPath('logo-pdf.png')
    if (logoPath) logoImage = await pdfDoc.embedPng(readFileSync(logoPath))
  } catch {
    // fallback: draw text if logo not found
  }

  const MARGIN   = 36
  const PAGE_W   = 595.28  // A4
  const PAGE_H   = 841.89  // A4
  const COL_WIDTHS = [24, 210, 80, 110, 80]  // №, Name, SKU, Category, Price
  const TABLE_W  = COL_WIDTHS.reduce((a, b) => a + b, 0)
  const ROW_H    = 18
  const HDR_H    = 68

  const dateStr = new Date().toLocaleDateString('en-GB')
  const title   = locale === 'ru' ? 'Price list' : "Narxlar ro'yxati"

  let curPage = pdfDoc.addPage([PAGE_W, PAGE_H])
  let y = PAGE_H - MARGIN

  function ensureSpace(needed: number) {
    if (y - needed < MARGIN + 30) {
      curPage = pdfDoc.addPage([PAGE_W, PAGE_H])
      y = PAGE_H - MARGIN
      drawTableHeader()
    }
  }

  function drawText(text: string, x: number, yPos: number, opts?: {
    font?: PDFFont, size?: number, color?: ReturnType<typeof rgb>
  }) {
    curPage.drawText(enc(text), {
      x, y: yPos,
      font: opts?.font ?? fontRegular,
      size: opts?.size ?? 8,
      color: opts?.color ?? DARK,
    })
  }

  function drawTableHeader() {
    // Header row background
    curPage.drawRectangle({ x: MARGIN, y: y - ROW_H, width: TABLE_W, height: ROW_H, color: BRAND })
    let x = MARGIN + 3
    const headers = locale === 'ru'
      ? ['#', 'Наименование', 'SKU / Артикул', 'Категория', 'Цена']
      : ['#', 'Nomi', 'SKU', 'Kategoriya', 'Narx']
    headers.forEach((h, i) => {
      drawText(h, x, y - ROW_H + 5, { font: fontBold, size: 8, color: WHITE })
      x += COL_WIDTHS[i] ?? 0
    })
    y -= ROW_H
  }

  // ── Page header ──────────────────────────────────────────────
  if (logoImage) {
    // Scale logo to 150pt wide, maintain aspect ratio
    const logoW = 150
    const logoH = Math.round((logoImage.height / logoImage.width) * logoW)
    curPage.drawImage(logoImage, { x: MARGIN, y: y - logoH + 8, width: logoW, height: logoH })
    curPage.drawText(title, { x: MARGIN, y: y - logoH - 8, font: fontRegular, size: 10, color: GRAY })
  } else {
    curPage.drawText('UNITED EPC', { x: MARGIN, y, font: fontBold, size: 18, color: DARK })
    curPage.drawText(title, { x: MARGIN, y: y - 22, font: fontRegular, size: 10, color: GRAY })
  }
  curPage.drawText(dateStr, { x: PAGE_W - MARGIN - 60, y, font: fontRegular, size: 8, color: GRAY })
  curPage.drawText(`unitedepc.uz`, { x: PAGE_W - MARGIN - 60, y: y - 12, font: fontRegular, size: 8, color: GRAY })
  const countLabel = locale === 'ru'
    ? `Товаров: ${result.items.length}`
    : `Mahsulotlar: ${result.items.length}`
  curPage.drawText(countLabel, { x: PAGE_W - MARGIN - 60, y: y - 24, font: fontRegular, size: 8, color: GRAY })
  y -= HDR_H
  // Divider line
  curPage.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_W - MARGIN, y }, thickness: 1.5, color: BRAND })
  y -= 10

  drawTableHeader()

  // ── Table rows ────────────────────────────────────────────────
  result.items.forEach((product, i) => {
    ensureSpace(ROW_H)

    const name    = truncate(lf(product as Record<string, unknown>, 'name', locale), 42)
    const catName = truncate(product.category_id ? (catMap.get(product.category_id) ?? '') : '', 22)
    const sku     = truncate(product.sku ?? '—', 16)
    const onReq   = product.price_on_request ?? true
    const price   = product.price != null ? Number(product.price) : null
    const priceStr = formatPrice(price, onReq, locale)

    // Alt row background
    if (i % 2 === 1) {
      curPage.drawRectangle({ x: MARGIN, y: y - ROW_H, width: TABLE_W, height: ROW_H, color: ROW_ALT })
    }

    let x = MARGIN + 3
    const cells = [`${i + 1}`, name, sku, catName, priceStr]
    cells.forEach((cell, ci) => {
      const isPrice = ci === 4
      drawText(cell, x, y - ROW_H + 5, {
        font: isPrice ? fontBold : fontRegular,
        size: 8,
        color: isPrice && onReq ? BRAND : DARK,
      })
      x += COL_WIDTHS[ci] ?? 0
    })

    // Bottom border
    curPage.drawLine({
      start: { x: MARGIN, y: y - ROW_H },
      end:   { x: MARGIN + TABLE_W, y: y - ROW_H },
      thickness: 0.3,
      color: LGRAY,
    })
    y -= ROW_H
  })

  // ── Footer on each page ───────────────────────────────────────
  const pages = pdfDoc.getPages()
  pages.forEach((p, pi) => {
    p.drawText(`UNITED EPC — unitedepc.uz`, {
      x: MARGIN, y: MARGIN - 12,
      font: fontRegular, size: 7, color: GRAY,
    })
    p.drawText(`${pi + 1} / ${pages.length}`, {
      x: PAGE_W - MARGIN - 20, y: MARGIN - 12,
      font: fontRegular, size: 7, color: GRAY,
    })
  })

  const pdfBytes = await pdfDoc.save()
  const filename = `unitedepc-pricelist-${dateStr.replace(/\//g, '-')}.pdf`

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
  } catch (err) {
    console.error('[pdf] generation error:', err)
    return NextResponse.json({ error: 'PDF generation failed' }, { status: 500 })
  }
}
