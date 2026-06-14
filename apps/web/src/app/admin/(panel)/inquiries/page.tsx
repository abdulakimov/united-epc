import { db } from '@repo/db'
import { PageHeader } from '@/components/admin/ui/page-header'
import { InquiriesTable, type InquiryRow } from '@/components/admin/inquiries-table'

export const dynamic = 'force-dynamic'

export default async function AdminInquiriesPage() {
  const inquiries = await db.inquiries.findMany({
    orderBy: { date_created: 'desc' },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      company: true,
      message: true,
      quantity: true,
      status: true,
      source: true,
      status_comment: true,
      date_created: true,
      products: { select: { name_uz: true } },
    },
  })

  const rows: InquiryRow[] = inquiries.map((i) => ({
    id: i.id,
    name: i.name,
    phone: i.phone,
    email: i.email,
    company: i.company,
    message: i.message,
    quantity: i.quantity,
    status: i.status,
    source: i.source,
    statusComment: i.status_comment,
    product: i.products?.name_uz ?? null,
    created: i.date_created ? i.date_created.toISOString() : null,
  }))

  return (
    <div className="space-y-6">
      <PageHeader title="So'rovlar" description={`Jami ${rows.length} ta so'rov`} />

      <InquiriesTable data={rows} />
    </div>
  )
}
