import { db } from '@repo/db'
import { getSession } from '@/lib/auth'
import { UsersManager } from '@/components/admin/users-manager'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage() {
  const [users, session] = await Promise.all([
    db.users.findMany({ orderBy: { created_at: 'asc' }, select: { id: true, email: true, name: true, role: true, created_at: true } }),
    getSession(),
  ])

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Foydalanuvchilar</h1>
      <UsersManager
        users={users.map((u) => ({ ...u, created_at: u.created_at.toISOString() }))}
        currentEmail={session?.email ?? ''}
      />
    </div>
  )
}
