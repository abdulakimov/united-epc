import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { AdminProviders } from '@/components/admin/admin-providers'

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-body' })

export const metadata: Metadata = {
  title: 'Admin — UNITED EPC',
  robots: { index: false, follow: false },
}

// Admin is outside the [locale] tree, so it provides its own html/body.
// `admin-root` scopes the V3 design tokens + dark mode to the admin only.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning className={`admin-root ${inter.variable}`}>
      <body className="min-h-screen bg-background font-body text-foreground antialiased">
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  )
}
