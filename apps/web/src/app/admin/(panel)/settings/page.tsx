import { db } from '@repo/db'
import { SettingsForm, type SettingsValues } from '@/components/admin/settings-form'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  const s = await db.settings.findFirst({ where: { id: 1 } })
  const initial: SettingsValues = {
    phone: s?.phone ?? '', phone_secondary: s?.phone_secondary ?? '', email: s?.email ?? '',
    address_uz: s?.address_uz ?? '', address_ru: s?.address_ru ?? '',
    telegram: s?.telegram ?? '', instagram: s?.instagram ?? '',
    working_hours_uz: s?.working_hours_uz ?? '', working_hours_ru: s?.working_hours_ru ?? '',
    about_short_uz: s?.about_short_uz ?? '', about_short_ru: s?.about_short_ru ?? '',
  }
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Sozlamalar</h1>
      <SettingsForm initial={initial} />
    </div>
  )
}
