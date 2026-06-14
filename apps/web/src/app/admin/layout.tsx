import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-body' })

export const metadata: Metadata = {
  title: 'Admin — UNITED EPC',
  robots: { index: false, follow: false },
}

// Admin is outside the [locale] tree, so it provides its own html/body.
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="uz" className={inter.variable}>
      <body className="min-h-screen bg-neutral-100 font-body text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  )
}
