import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { notifyNewInquiry } from '@/lib/telegram'
import { createBitrixLead } from '@/lib/bitrix'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const { name, phone, email, company, quantity, message, product_id, source } = body

    // Basic validation
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }
    if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
      return NextResponse.json({ error: 'Phone is required' }, { status: 400 })
    }

    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      req.headers.get('x-real-ip') ??
      null

    const cleanData = {
      name: name.trim().slice(0, 255),
      phone: phone.trim().slice(0, 50),
      email: email ? String(email).trim().slice(0, 255) : null,
      company: company ? String(company).trim().slice(0, 255) : null,
      quantity: quantity ? String(quantity).trim().slice(0, 100) : null,
      message: message ? String(message).trim() : null,
      product_id: product_id ?? null,
      source: source ?? 'website',
      ip_address: ip,
      date_created: new Date(),
      status: 'new',
    }

    // Save to DB
    const inquiry = await db.inquiries.create({ data: cleanData })

    // Fetch product info for Telegram (if product_id provided)
    let productName: string | null = null
    let productSku: string | null = null
    let productSlug: string | null = null

    if (product_id) {
      const product = await db.products.findUnique({
        where: { id: product_id },
        select: { name_uz: true, sku: true, slug: true },
      })
      if (product) {
        productName = product.name_uz
        productSku = product.sku
        productSlug = product.slug
      }
    }

    // Send Bitrix24 lead (non-blocking)
    createBitrixLead({
      name: cleanData.name,
      phone: cleanData.phone,
      email: cleanData.email,
      company: cleanData.company,
      quantity: cleanData.quantity,
      message: cleanData.message,
      productName,
      productSku,
      source: cleanData.source,
    }).catch((err) => {
      console.error('[inquiry] Bitrix24 lead failed:', err)
    })

    // Send Telegram notification (non-blocking, don't fail request on error)
    notifyNewInquiry({
      id: inquiry.id,
      name: cleanData.name,
      phone: cleanData.phone,
      email: cleanData.email,
      company: cleanData.company,
      quantity: cleanData.quantity,
      message: cleanData.message,
      productName,
      productSku,
      productSlug,
      source: cleanData.source,
      createdAt: cleanData.date_created,
    }).catch((err) => {
      console.error('[inquiry] Telegram notify failed:', err)
    })

    return NextResponse.json({ ok: true, id: inquiry.id })
  } catch (err) {
    console.error('[inquiry] POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
