import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { AdminSidebar } from '@/components/admin/admin-sidebar'

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Defense-in-depth (middleware already guards /admin/*).
  const session = await getSession()
  if (!session) redirect('/admin/login')

  return (
    <div className="flex">
      <AdminSidebar userName={session.email} />
      <main className="h-screen flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-8 py-8">{children}</div>
      </main>
    </div>
  )
}
