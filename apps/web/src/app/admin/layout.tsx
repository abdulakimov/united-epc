import type { Metadata } from 'next'
import { displayFont } from '@/lib/fonts'
import { AdminProviders } from '@/components/admin/admin-providers'

export const metadata: Metadata = {
  title: 'Admin — UNITED EPC',
  robots: { index: false, follow: false },
}

// Admin is outside the [locale] tree, so it provides its own html/body.
// `admin-root` scopes the V3 design tokens + dark mode to the admin only.
// Use the same shared Onest font as the public site: defining --font-onest here
// lets globals.css resolve --font-body / --font-display (and the base body rule)
// to Onest, so the admin and storefront share one typeface.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning className={`admin-root ${displayFont.variable}`}>
      <body className="min-h-screen bg-background font-body text-foreground antialiased">
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  )
}
