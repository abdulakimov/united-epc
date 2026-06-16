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

// Linear sales funnel (Bitrix-style stages). `spam` is a separate reject state.
const FUNNEL: { value: InquiryStatus; label: string }[] = [
  { value: 'new', label: 'Yangi' },
  { value: 'contacted', label: "Bog'lanildi" },
  { value: 'quoted', label: 'Narx berildi' },
  { value: 'closed', label: 'Yopildi' },
]
const STATUS_LABEL: Record<InquiryStatus, string> = {
  new: 'Yangi',
  contacted: "Bog'lanildi",
  quoted: 'Narx berildi',
  closed: 'Yopildi',
  spam: 'Spam',
}

const CHEVRON_FIRST = 'polygon(0 0, calc(100% - 13px) 0, 100% 50%, calc(100% - 13px) 100%, 0 100%)'
const CHEVRON_MID = 'polygon(0 0, calc(100% - 13px) 0, 100% 50%, calc(100% - 13px) 100%, 0 100%, 13px 50%)'

function StatusPipeline({
  status,
  pending,
  onChange,
}: {
  status: InquiryStatus
  pending: boolean
  onChange: (s: InquiryStatus) => void
}) {
  const currentIndex = FUNNEL.findIndex((s) => s.value === status) // -1 when spam
  const isSpam = status === 'spam'
  return (
    <div className="flex items-stretch gap-2">
      <div className="flex flex-1 items-stretch">
        {FUNNEL.map((s, i) => {
          const reached = currentIndex >= 0 && i <= currentIndex
          const isCurrent = i === currentIndex
          return (
            <button
              key={s.value}
              type="button"
              disabled={pending}
              onClick={() => onChange(s.value)}
              title={s.label}
              style={{ clipPath: i === 0 ? CHEVRON_FIRST : CHEVRON_MID, zIndex: FUNNEL.length - i }}
              className={cn(
                'relative h-10 min-w-0 flex-1 text-[13px] font-semibold transition-colors disabled:opacity-70',
                i > 0 ? '-ml-[13px] pl-5 pr-2' : 'px-3',
                reached ? 'bg-brand text-white' : 'bg-muted text-muted-foreground hover:bg-accent',
                isCurrent && 'bg-brand-hover',
              )}
            >
              <span className="block truncate">{s.label}</span>
            </button>
          )
        })}
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() => onChange('spam')}
        className={cn(
          'h-10 shrink-0 rounded-md px-3.5 text-[13px] font-semibold transition-colors disabled:opacity-70',
          isSpam
            ? 'bg-destructive text-white'
            : 'bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive',
        )}
      >
        Spam
      </button>
    </div>
  )
}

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
    'flex flex-1 flex-col items-center gap-1.5 rounded-lg border border-border bg-card py-3 text-[13px] font-medium text-muted-foreground transition-colors hover:border-brand hover:bg-brand/5 hover:text-brand'
  const inner = (
    <>
      <Icon className="size-5" />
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
  full,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  full?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={cn('flex items-start gap-3 py-2.5', full && 'sm:col-span-2')}>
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
        toast.success(`Status: ${STATUS_LABEL[status]}`)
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
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 data-[side=right]:sm:max-w-3xl">
        <SheetHeader className="border-b border-border p-6">
          <SheetTitle className="pr-8 text-xl">{inq.name}</SheetTitle>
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

        <div className="space-y-6 p-6">
          {/* Contact deep-links */}
          <div className="flex gap-2">
            <ContactAction href={`tel:${tel}`} icon={Phone} label="Qo'ng'iroq" />
            <ContactAction href={`tg://resolve?phone=${wa}`} icon={Send} label="Telegram" />
            <ContactAction href={`https://wa.me/${wa}`} icon={MessageCircle} label="WhatsApp" />
            {inq.email && <ContactAction href={`mailto:${inq.email}`} icon={Mail} label="Email" />}
            <ContactAction onClick={copyPhone} icon={copied ? Check : Copy} label="Nusxa" />
          </div>

          {/* Status — Bitrix-style stage pipeline */}
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Holat</p>
            <StatusPipeline status={inq.status as InquiryStatus} pending={statusPending} onChange={changeStatus} />
          </div>

          {/* Details — two columns on the wider sheet */}
          <div className="divide-y divide-border rounded-xl border border-border bg-card px-5">
            <DetailRow icon={Phone} label="Telefon">
              <a href={`tel:${tel}`} className="tabular-nums hover:text-brand">
                {inq.phone}
              </a>
            </DetailRow>
            {inq.email && (
              <DetailRow icon={Mail} label="Email">
                <a href={`mailto:${inq.email}`} className="break-all hover:text-brand">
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
              rows={4}
              placeholder="Menejer izohi (mijozga ko'rinmaydi)…"
              className="w-full rounded-lg border border-input bg-transparent px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={saveNote}
                disabled={notePending || !noteDirty}
                className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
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
