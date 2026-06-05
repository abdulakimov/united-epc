import createMiddleware from "next-intl/middleware"
import { routing } from "./src/i18n/routing"

export default createMiddleware(routing)

export const config = {
  matcher: [
    // Match all pathnames except API routes, static files, _next internals
    "/((?!api|_next|_vercel|admin|.*\\..*).*)",
  ],
}
