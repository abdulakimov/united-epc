const BITRIX_WEBHOOK = process.env.BITRIX_WEBHOOK_URL

interface BitrixLeadData {
  name: string
  phone: string
  email: string | null
  company: string | null
  quantity: string | null
  message: string | null
  productName: string | null
  productSku: string | null
  source: string
}

export async function createBitrixLead(data: BitrixLeadData): Promise<void> {
  if (!BITRIX_WEBHOOK) {
    console.error('BITRIX_WEBHOOK_URL is not set — skipping Bitrix lead')
    return
  }
  const title = data.productName
    ? `So'rov: ${data.productName} — ${data.name}`
    : `So'rov: ${data.name} (${data.source})`

  const comments = [
    data.productSku ? `SKU: ${data.productSku}` : null,
    data.quantity ? `Miqdor: ${data.quantity}` : null,
    data.message ? `Xabar: ${data.message}` : null,
    `Manba: ${data.source}`,
  ]
    .filter(Boolean)
    .join('\n')

  const fields: Record<string, unknown> = {
    TITLE: title,
    NAME: data.name,
    PHONE: [{ VALUE: data.phone, VALUE_TYPE: 'WORK' }],
    SOURCE_ID: 'WEB',
    SOURCE_DESCRIPTION: data.source,
    STATUS_ID: 'NEW',
    COMMENTS: comments || undefined,
  }

  if (data.email) {
    fields.EMAIL = [{ VALUE: data.email, VALUE_TYPE: 'WORK' }]
  }
  if (data.company) {
    fields.COMPANY_TITLE = data.company
  }

  const res = await fetch(`${BITRIX_WEBHOOK}/crm.lead.add.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  })

  if (!res.ok) {
    throw new Error(`Bitrix24 error: ${res.status}`)
  }

  const json = await res.json() as { result?: number; error?: string }
  if (json.error) {
    throw new Error(`Bitrix24 API error: ${json.error}`)
  }
}
