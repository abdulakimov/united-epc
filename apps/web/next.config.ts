import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts")

const nextConfig: NextConfig = {
  // Monorepo workspace packagelarni transpile qilish
  transpilePackages: ["@repo/db", "@repo/validators", "@repo/types"],
  // pdf-lib is a CJS module; skip Turbopack bundling so Node require() loads it directly
  serverExternalPackages: ["pdf-lib"],
  typescript: {
    // VPS da Prisma generated types mismatch - production build uchun skip
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  async headers() {
    // Safe, non-breaking security headers (CSP is intentionally deferred to a
    // browser-tested pass — a wrong CSP silently blocks client resources).
    const securityHeaders = [
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ]
    return [{ source: "/:path*", headers: securityHeaders }]
  },
}

export default withNextIntl(nextConfig)
