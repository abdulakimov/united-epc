import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { uploadImage } from '@/lib/cloudinary'

const ALLOWED_FOLDERS = new Set([
  'unitedepc/products',
  'unitedepc/categories',
  'unitedepc/brands',
  'unitedepc/banners',
])

// Raster formats only — SVG is rejected (inline scripts -> stored XSS risk).
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])

function looksLikeSvgOrXml(buf: Buffer): boolean {
  // skip BOM/whitespace, then check for an XML/SVG opener
  const head = buf.subarray(0, 256).toString('utf8').replace(/^﻿/, '').trimStart().toLowerCase()
  return head.startsWith('<?xml') || head.startsWith('<svg') || head.includes('<svg')
}

// POST /api/admin/upload — multipart form: file + optional folder
export async function POST(req: NextRequest) {
  if (!(await getSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return NextResponse.json({ error: "Noto'g'ri so'rov" }, { status: 400 })
  }

  const file = form.get('file')
  const folderRaw = String(form.get('folder') ?? 'unitedepc/products')
  const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : 'unitedepc/products'

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Fayl topilmadi' }, { status: 400 })
  }
  // file.type is client-supplied; enforce a raster allowlist and verify bytes below.
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: 'Faqat JPG/PNG/WEBP/AVIF/GIF' }, { status: 400 })
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'Rasm 10MB dan katta' }, { status: 400 })
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    if (looksLikeSvgOrXml(buffer)) {
      return NextResponse.json({ error: 'SVG/XML rasm qabul qilinmaydi' }, { status: 400 })
    }
    const result = await uploadImage(buffer, folder)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[admin/upload] upload failed:', err)
    return NextResponse.json({ error: 'Yuklashda xatolik' }, { status: 500 })
  }
}
