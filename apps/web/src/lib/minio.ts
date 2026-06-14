/**
 * Directus Files API orqali rasm yuklash.
 * Bu usul:
 * 1. Faylni Directus orqali MinIO ga yuklaydi
 * 2. directus_files jadvalida ro'yxatdan o'tkazadi
 * 3. Real Directus file ID qaytaradi
 * 4. https://admin.unitedepc.uz/assets/{id} orqali ko'rish mumkin
 */
export async function uploadToMinio(
  buffer: Buffer,
  mimeType: string,
  ext: string,
): Promise<string> {
  const directusUrl = process.env.DIRECTUS_URL ?? 'http://127.0.0.1:18055'
  const token = process.env.DIRECTUS_TOKEN ?? ''

  const formData = new FormData()
  const blob = new Blob([buffer as unknown as ArrayBuffer], { type: mimeType })
  formData.append('file', blob, `product-image.${ext}`)

  const res = await fetch(`${directusUrl}/files`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Directus upload failed: ${res.status} ${text}`)
  }

  const data = await res.json() as { data: { id: string } }
  return data.data.id
}
