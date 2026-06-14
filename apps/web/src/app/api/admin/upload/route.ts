import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { uploadImage } from '@/lib/cloudinary'

const ALLOWED_FOLDERS = new Set([
  'unitedepc/products',
  'unitedepc/categories',
  'unitedepc/brands',
  'unitedepc/banners',
])

// POST /api/admin/upload — multipart form: file + optional folder
export async function POST(req: NextRequest) {
  if (!(await getSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const form = await req.formData()
  const file = form.get('file')
  const folderRaw = String(form.get('folder') ?? 'unitedepc/products')
  const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : 'unitedepc/products'

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Fayl topilmadi' }, { status: 400 })
  }
  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'Faqat rasm yuklash mumkin' }, { status: 400 })
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'Rasm 10MB dan katta' }, { status: 400 })
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const result = await uploadImage(buffer, folder)
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: 'Yuklashda xatolik', detail: String(err) },
      { status: 500 },
    )
  }
}
