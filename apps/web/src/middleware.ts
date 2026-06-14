import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // /admin/* routlarini himoyalash
  if (pathname.startsWith('/admin')) {
    const secret = process.env.ADMIN_SECRET
    if (!secret) return NextResponse.next() // dev: secret yo'q bo'lsa o'tkazib yubor

    const keyParam = request.nextUrl.searchParams.get('key')
    const cookieKey = request.cookies.get('ue_admin')?.value

    // ?key to'g'ri bo'lsa — cookie o'rnat va keyini URLdan olib tashlab redirect
    if (keyParam === secret) {
      const url = request.nextUrl.clone()
      url.searchParams.delete('key')
      const response = NextResponse.redirect(url)
      response.cookies.set('ue_admin', secret, {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 60 * 60 * 8, // 8 soat
        path: '/',
      })
      return response
    }

    // Cookie to'g'ri bo'lsa — o'tkazib yubor
    if (cookieKey === secret) {
      return NextResponse.next()
    }

    // Ikkalasi ham yo'q — 401
    return new NextResponse(
      `<!DOCTYPE html><html><body style="font-family:sans-serif;padding:40px">
        <h2>401 — Ruxsat yo'q</h2>
        <p>Admin paneliga kirish uchun to'g'ri kalit kerak.</p>
        <p style="color:#999;font-size:12px">?key=*** parametri bilan kiring</p>
      </body></html>`,
      { status: 401, headers: { 'content-type': 'text/html' } },
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
