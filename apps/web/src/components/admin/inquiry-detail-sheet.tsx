'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { toast } from 'sonner'
import {
  Phone,
  Send,
  MessageCircle,
  Mail,
  Copy,
  Check,
  Trash2,
  Building2,
  Hash,
  Package,
  Tag,
  Calendar,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { setInquiryStatus, setInquiryNote, deleteInquiry } from '@/lib/actions/inquiries'
import type { InquiryRow } from '@/components/admin/inquiries-table'

type InquiryStatus = 'new' | 'contacted' | 'quoted' | 'closed' | 'spam'

const STATUS_FLOW: { value: InquiryStatus; label: string; variant: React.ComponentProps<typeof Badge>['variant'] }[] = [
  { value: 'new', label: 'Yangi', variant: 'status-new' },
  { value: 'contacted', label: "Bog'lanildi", variant: 'status-contacted' },
  { value: 'quoted', label: 'Narx berildi', variant: 'status-quoted' },
  { value: 'closed', label: 'Yopildi', variant: 'status-closed' },
  { value: 'spam', label: 'Spam', variant: 'status-spam' },
]

function digits(phone: string): string {
  return phone.replace(/\D/g, '')
}

function ContactAction({
  href,
  onClick,
  icon: Icon,
  label,
}: {
  href?: string
  onClick?: () => void
  icon: React.ComponentType<{ className?: string }>
  label: string
}) {
  const cls =
    'flex flex-1 flex-col items-center gap-1 rounded-lg border border-border bg-card py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-brand hover:text-brand'
  const inner = (
    <>
      <Icon className="size-4" />
      {label}
    </>
  )
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  )
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="text-sm text-foreground">{children}</div>
      </div>
    </div>
  )
}

export function InquiryDetailSheet({
  inquiry,
  open,
  onOpenChange,
}: {
  inquiry: InquiryRow | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [statusPending, startStatus] = React.useTransition()
  const [notePending, startNote] = React.useTransition()
  const [note, setNote] = React.useState('')
  const [copied, setCopied] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const [deletePending, startDelete] = React.useTransition()

  // Sync the editable note whenever a different inquiry is opened.
  React.useEffect(() => {
    setNote(inquiry?.statusComment ?? '')
  }, [inquiry?.id, inquiry?.statusComment])

  if (!inquiry) return null
  const inq = inquiry

  const tel = inq.phone.startsWith('+') ? inq.phone : `+${digits(inq.phone)}`
  const wa = digits(inq.phone)

  function changeStatus(status: InquiryStatus) {
    if (status === inq.status) return
    const id = inq.id
    startStatus(async () => {
      const res = await setInquiryStatus(id, status)
      if (res.ok) {
        toast.success(`Status: ${STATUS_FLOW.find((s) => s.value === status)?.label}`)
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  function saveNote() {
    const id = inq.id
    startNote(async () => {
      const res = await setInquiryNote(id, note)
      if (res.ok) {
        toast.success('Izoh saqlandi')
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  function copyPhone() {
    void navigator.clipboard?.writeText(inq.phone).then(() => {
      setCopied(true)
      toast.success('Telefon nusxalandi')
      setTimeout(() => setCopied(false), 1500)
    })
  }

  function onDelete() {
    const id = inq.id
    startDelete(async () => {
      const res = await deleteInquiry(id)
      if (res.ok) {
        toast.success("So'rov o'chirildi")
        setConfirmDelete(false)
        onOpenChange(false)
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  const noteDirty = note.trim() !== (inq.statusComment ?? '').trim()

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border p-5">
          <SheetTitle className="pr-8 text-lg">{inq.name}</SheetTitle>
          <SheetDescription className="flex items-center gap-2">
            {inq.company ? (
              <span className="flex items-center gap-1.5">
                <Building2 className="size-3.5" /> {inq.company}
              </span>
            ) : (
              'Jismoniy shaxs'
            )}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 p-5">
          {/* Contact deep-links */}
          <div className="flex gap-2">
            <ContactAction href={`tel:${tel}`} icon={Phone} label="Qo'ng'iroq" />
            <ContactAction href={`tg://resolve?phone=${wa}`} icon={Send} label="Telegram" />
            <ContactAction href={`https://wa.me/${wa}`} icon={MessageCircle} label="WhatsApp" />
            {inq.email && <ContactAction href={`mailto:${inq.email}`} icon={Mail} label="Email" />}
            <ContactAction onClick={copyPhone} icon={copied ? Check : Copy} label={copied ? 'Nusxa' : 'Nusxa'} />
          </div>

          {/* Status pipeline */}
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Holat</p>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_FLOW.map((s) => {
                const active = s.value === inq.status
                return (
                  <button
                    key={s.value}
                    type="button"
                    disabled={statusPending}
                    onClick={() => changeStatus(s.value)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-medium transition-all disabled:opacity-60',
                      active
                        ? 'ring-2 ring-brand ring-offset-1 ring-offset-background'
                        : 'opacity-60 hover:opacity-100',
                    )}
                  >
                    <Badge variant={s.variant}>{s.label}</Badge>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Details */}
          <div className="divide-y divide-border rounded-xl border border-border bg-card px-4">
            <DetailRow icon={Phone} label="Telefon">
              <a href={`tel:${tel}`} className="tabular-nums hover:text-brand">
                {inq.phone}
              </a>
            </DetailRow>
            {inq.email && (
              <DetailRow icon={Mail} label="Email">
                <a href={`mailto:${inq.email}`} className="hover:text-brand">
                  {inq.email}
                </a>
              </DetailRow>
            )}
            {inq.quantity && (
              <DetailRow icon={Hash} label="Miqdor">
                {inq.quantity}
              </DetailRow>
            )}
            {inq.product && (
              <DetailRow icon={Package} label="Mahsulot">
                {inq.product}
              </DetailRow>
            )}
            {inq.source && (
              <DetailRow icon={Tag} label="Manba">
                {inq.source}
              </DetailRow>
            )}
            <DetailRow icon={Calendar} label="Sana">
              {inq.created ? format(new Date(inq.created), 'dd.MM.yyyy HH:mm') : '—'}
            </DetailRow>
          </div>

          {/* Message */}
          {inq.message && (
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">Xabar</p>
              <p className="whitespace-pre-wrap rounded-xl border border-border bg-muted/40 p-4 text-sm text-foreground">
                {inq.message}
              </p>
            </div>
          )}

          {/* Internal note */}
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Ichki izoh</p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Menejer izohi (mijozga ko'rinmaydi)…"
              className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={saveNote}
                disabled={notePending || !noteDirty}
                className="rounded-lg bg-brand px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
              >
                {notePending ? 'Saqlanmoqda…' : 'Izohni saqlash'}
              </button>
            </div>
          </div>

          {/* Danger */}
          <div className="border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="size-4" /> So'rovni o'chirish
            </button>
          </div>
        </div>

        <ConfirmDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          title="So'rov o'chirilsinmi?"
          description={`"${inq.name}" so'rovi butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi.`}
          confirmLabel="O'chirish"
          destructive
          loading={deletePending}
          onConfirm={onDelete}
        />
      </SheetContent>
    </Sheet>
  )
}
