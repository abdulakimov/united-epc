import { NextRequest, NextResponse } from 'next/server'

function checkAuth(req: NextRequest): boolean {
  const secret = process.env.ADMIN_SECRET
  if (!secret) return true
  const key = req.nextUrl.searchParams.get('key')
    ?? req.headers.get('x-admin-key')
    ?? req.cookies.get('ue_admin')?.value
  return key === secret
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const directusUrl = process.env.DIRECTUS_URL ?? 'http://localhost:8055'
  const token = process.env.DIRECTUS_TOKEN ?? ''
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'JSON parse xatoligi' }, { status: 400 })
  }

  const {
    name_uz, name_ru, description_uz, description_ru,
    sku, slug, specs, category_id, brand_id, status,
    imageFileId,
  } = body

  // Majburiy maydonlarni tekshirish
  if (!name_uz || !name_ru || !slug) {
    return NextResponse.json(
      { error: 'name_uz, name_ru va slug majburiy' },
      { status: 400 },
    )
  }

  // 1. Products collection ga mahsulot qo'shish
  const productPayload: Record<string, unknown> = {
    name_uz,
    name_ru,
    slug,
    status: status ?? 'draft',
    description_uz: description_uz || null,
    description_ru: description_ru || null,
    sku: sku || null,
    specs: specs ?? null,
    category_id: category_id || null,
    brand_id: brand_id || null,
    price_on_request: true,
    in_stock: true,
    is_featured: false,
  }

  const productRes = await fetch(`${directusUrl}/items/products`, {
    method: 'POST',
    headers,
    body: JSON.stringify(productPayload),
  })

  if (!productRes.ok) {
    const errText = await productRes.text()
    console.error('[create-product] Directus error:', errText)

    // Slug conflict xatosi
    if (errText.includes('unique') || errText.includes('duplicate')) {
      return NextResponse.json(
        { error: 'Bu slug allaqachon mavjud. Boshqa slug kiriting.', code: 'SLUG_CONFLICT' },
        { status: 409 },
      )
    }

    return NextResponse.json(
      { error: 'Mahsulot yaratishda xatolik', detail: errText },
      { status: 502 },
    )
  }

  const productData = await productRes.json() as { data: { id: string; slug: string } }
  const productId = productData.data.id

  // 2. Rasm bo'lsa — products_images ga bog'lash
  if (imageFileId && typeof imageFileId === 'string') {
    const imgRes = await fetch(`${directusUrl}/items/products_images`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        product_id: productId,
        directus_files_id: imageFileId,
        is_primary: true,
        sort: 1,
      }),
    })

    if (!imgRes.ok) {
      console.error('[create-product] Rasm bog\'lashda xatolik:', await imgRes.text())
      // Mahsulot yaratildi, lekin rasm bog'lanmadi — warning qaytaramiz
      return NextResponse.json({
        success: true,
        productId,
        slug: productData.data.slug,
        warning: 'Mahsulot yaratildi, lekin rasm bog\'lanmadi',
      })
    }
  }

  return NextResponse.json({
    success: true,
    productId,
    slug: productData.data.slug,
  })
}
