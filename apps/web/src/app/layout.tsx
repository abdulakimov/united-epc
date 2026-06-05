import type { Metadata } from "next"
import "@/lib/env"
import "@/styles/globals.css"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://unitedepc.uz'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: "%s | UNITED EPC",
    default: "UNITED EPC — Sanoat uskunalari katalogi",
  },
  description:
    "UNITED EPC — Sanoat uskunalari va ehtiyot qismlar bo'yicha ishonchli hamkor. Neft-gaz, energetika va sanoat korxonalari uchun 10 000+ mahsulot.",
  keywords: [
    "sanoat uskunalari", "ehtiyot qismlar", "industrial equipment",
    "neft-gaz uskunalari", "energetika uskunalari", "UNITED EPC",
  ],
  authors: [{ name: "UNITED EPC", url: SITE_URL }],
  creator: "UNITED EPC",
  publisher: "UNITED EPC",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    locale: "uz_UZ",
    alternateLocale: ["ru_RU"],
    url: SITE_URL,
    siteName: "UNITED EPC",
    title: "UNITED EPC — Sanoat uskunalari katalogi",
    description:
      "Neft-gaz, energetika va sanoat korxonalari uchun sifatli uskunalar. 10 000+ mahsulot.",
    images: [
      {
        url: "/og-default.png",
        width: 1200,
        height: 630,
        alt: "UNITED EPC",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "UNITED EPC — Sanoat uskunalari katalogi",
    description:
      "Neft-gaz, energetika va sanoat korxonalari uchun sifatli uskunalar.",
    images: ["/og-default.png"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
