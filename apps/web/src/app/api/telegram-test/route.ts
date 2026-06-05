/**
 * Development-only endpoint to test Telegram bot integration.
 * Send GET /api/telegram-test to send a test message.
 * Remove or protect this endpoint in production.
 */
import { NextResponse } from 'next/server'
import { sendTelegramMessage } from '@/lib/telegram'

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID

  if (!token || !chatId) {
    return NextResponse.json({
      ok: false,
      error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set in .env.local',
    })
  }

  const ok = await sendTelegramMessage(
    '✅ *UNITED EPC* — Test xabari muvaffaqiyatli yetib keldi\\!\n\nTelegram integratsiya ishlayapti\\.',
  )

  return NextResponse.json({ ok, token: token.slice(0, 8) + '***', chatId })
}
