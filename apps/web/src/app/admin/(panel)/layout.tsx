import { redirect } from 'next/navigation'
import { db } from '@repo/db'
import { getSession } from '@/lib/auth'
import { AdminShell } from '@/components/admin/admin-shell'
import type { AdminRole } from '@/components/admin/nav-config'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  // Defense-in-depth (middleware already guards /admin/*).
  const session = await getSession()
  if (!session) redirect('/admin/login')

  const [user, inquiriesCount] = await Promise.all([
    db.users.findUnique({ where: { id: session.userId }, select: { role: true, name: true } }),
    db.inquiries.count({ where: { status: 'new' } }),
  ])

  const role = (user?.role as AdminRole) ?? 'admin'

  return (
    <AdminShell
      userName={user?.name ?? ''}
      userEmail={session.email}
      role={role}
      inquiriesCount={inquiriesCount}
    >
      {children}
    </AdminShell>
  )
}
