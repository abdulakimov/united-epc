import { NextRequest, NextResponse } from 'next/server'

function checkAuth(req: NextRequest): boolean {
  const secret = process.env.ADMIN_SECRET
  if (!secret) return true
  const key = req.nextUrl.searchParams.get('key')
    ?? req.headers.get('x-admin-key')
    ?? req.cookies.get('ue_admin')?.value
  return key === secret
}

export async function GET(req: NextRequest) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const directusUrl = process.env.DIRECTUS_URL ?? 'http://localhost:8055'
  const token = process.env.DIRECTUS_TOKEN ?? ''

  const headers = { Authorization: `Bearer ${token}` }

  const [catRes, brandRes] = await Promise.all([
    fetch(`${directusUrl}/items/categories?fields=id,name_uz,name_ru&limit=-1&sort=name_uz`, { headers }),
    fetch(`${directusUrl}/items/brands?fields=id,name&limit=-1&sort=name`, { headers }),
  ])

  const [categories, brands] = await Promise.all([
    catRes.ok ? catRes.json() : { data: [] },
    brandRes.ok ? brandRes.json() : { data: [] },
  ])

  return NextResponse.json({
    categories: categories.data ?? [],
    brands: brands.data ?? [],
  })
}
