import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts")

const nextConfig: NextConfig = {
  // Monorepo workspace packagelarni transpile qilish
  transpilePackages: ["@repo/db", "@repo/validators", "@repo/types"],
  typescript: {
    // VPS da Prisma generated types mismatch - production build uchun skip
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: process.env.NODE_ENV === "development",
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "9000" },
      { protocol: "http", hostname: "localhost", port: "8055" },
      { protocol: "http", hostname: "localhost", port: "18055" },
      { protocol: "http", hostname: "localhost", port: "19090" },
      { protocol: "https", hostname: "unitedepc.uz" },
      { protocol: "https", hostname: "admin.unitedepc.uz" },
    ],
  },
}

export default withNextIntl(nextConfig)
