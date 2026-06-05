import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts")

const nextConfig: NextConfig = {
  images: {
    // Dev da localhost private IP ni bypass qilish uchun unoptimized
    unoptimized: process.env.NODE_ENV === 'development',
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "9000" },
      { protocol: "http", hostname: "localhost", port: "8055" },
      { protocol: "https", hostname: "unitedepc.uz" },
    ],
  },
}

export default withNextIntl(nextConfig)
