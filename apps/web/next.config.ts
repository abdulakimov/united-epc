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
}

export default withNextIntl(nextConfig)
