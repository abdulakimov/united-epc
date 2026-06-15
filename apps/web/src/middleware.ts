import createMiddleware from 'next-intl/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { routing } from '@/i18n/routing'
import { SESSION_COOKIE, verifySession } from '@/lib/session'

const intlMiddleware = createMiddleware(routing)

/**
 * Single middleware:
 *  - host `admin.*` (admin.unitedepc.uz) → the panel is served at the subdomain
 *    root. Requests are internally rewritten under `/admin/*`; the storefront is
 *    not reachable on this host.
 *  - path `/admin/*` on any host → custom admin auth guard (`/admin/login` open).
 *  - everything else → next-intl locale routing.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const host = request.headers.get('host') ?? ''
  const isAdminHost = host === 'admin.unitedepc.uz' || host.startsWith('admin.')

  // On the admin subdomain, map every path into the /admin/* tree so the panel
  // lives at the root (admin.unitedepc.uz/ → /admin) while existing /admin links
  // keep working (admin.unitedepc.uz/admin/products → /admin/products).
  const adminPath = isAdminHost
    ? pathname === '/'
      ? '/admin'
      : pathname.startsWith('/admin')
        ? pathname
        : `/admin${pathname}`
    : pathname

  const isAdmin = adminPath === '/admin' || adminPath.startsWith('/admin/')

  if (isAdmin) {
    if (adminPath !== '/admin/login') {
      const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value)
      if (!session) {
        const url = request.nextUrl.clone()
        url.pathname = '/admin/login'
        url.searchParams.set('next', adminPath)
        return NextResponse.redirect(url)
      }
    }
    // Rewrite when the admin subdomain stripped the /admin prefix from the URL.
    if (adminPath !== pathname) {
      // Keep the rewrite on the server's real (plain http) origin. Behind nginx,
      // request.url/nextUrl carry the forwarded `https` scheme on the internal
      // http port (3026); rewriting to https://<host>:3026 makes Next 16.2 proxy
      // over TLS to a plaintext port → `EPROTO: wrong version number` → 500.
      // Forcing the scheme back to http targets the actual server origin so the
      // request is served internally instead of proxied over TLS.
      const url = new URL(request.url)
      url.pathname = adminPath
      if (url.protocol === 'https:') url.protocol = 'http:'
      return NextResponse.rewrite(url)
    }
    return NextResponse.next()
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
