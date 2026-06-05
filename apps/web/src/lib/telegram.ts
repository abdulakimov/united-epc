/**
 * Telegram Bot notification service
 * Uses Telegram Bot API to send messages to a configured chat/channel
 */

const TELEGRAM_API = 'https://api.telegram.org'

interface InquiryNotificationData {
  id: string
  name: string
  phone: string
  email?: string | null
  company?: string | null
  quantity?: string | null
  message?: string | null
  productName?: string | null
  productSku?: string | null
  productSlug?: string | null
  source?: string | null
  createdAt: Date
}

/** Escape special MarkdownV2 characters */
function escMd(text: string): string {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, '\\$&')
}

/** Build a nicely formatted Telegram message (MarkdownV2) */
export function buildInquiryMessage(data: InquiryNotificationData): string {
  const lines: string[] = []

  lines.push('📬 *Yangi so\\`rov keldi\\!*')
  lines.push('')

  if (data.productName) {
    const prod = data.productSku
      ? `${data.productName} \\(${escMd(data.productSku)}\\)`
      : escMd(data.productName)
    lines.push(`📦 *Mahsulot:* ${prod}`)
  }

  lines.push(`👤 *Mijoz:* ${escMd(data.name)}`)
  lines.push(`📞 *Telefon:* ${escMd(data.phone)}`)

  if (data.email) {
    lines.push(`📧 *Email:* ${escMd(data.email)}`)
  }
  if (data.company) {
    lines.push(`🏢 *Kompaniya:* ${escMd(data.company)}`)
  }
  if (data.quantity) {
    lines.push(`📊 *Miqdor:* ${escMd(data.quantity)}`)
  }
  if (data.message) {
    lines.push(`💬 *Xabar:* ${escMd(data.message)}`)
  }

  lines.push('')

  if (data.productSlug) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://unitedepc.uz'
    lines.push(`🔗 ${escMd(`${siteUrl}/uz/products/${data.productSlug}`)}`)
  }

  const date = data.createdAt.toLocaleString('uz-UZ', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  lines.push(`🕐 ${escMd(date)} \\(Toshkent\\)`)

  if (data.source) {
    lines.push(`📍 *Manba:* ${escMd(data.source)}`)
  }

  return lines.join('\n')
}

/** Send a Telegram message. Returns true on success, false on failure. */
export async function sendTelegramMessage(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID

  if (!token || !chatId) {
    // Silently skip if not configured
    return true
  }

  try {
    const res = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'MarkdownV2',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(10_000),
    })

    if (!res.ok) {
      const body = await res.text()
      console.error('[telegram] Send failed:', res.status, body)
      return false
    }

    return true
  } catch (err) {
    console.error('[telegram] Network error:', err)
    return false
  }
}

/** Notify about a new inquiry — wraps build + send */
export async function notifyNewInquiry(data: InquiryNotificationData): Promise<void> {
  const text = buildInquiryMessage(data)
  await sendTelegramMessage(text)
}
