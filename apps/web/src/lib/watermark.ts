import path from 'path'
import fs from 'fs'

/**
 * Rasmga UNITED EPC logo watermark qo'shadi (pastki o'ng burchakda).
 * sharp mavjud bo'lmasa yoki watermark fayl yo'q bo'lsa — asl rasmni qaytaradi.
 */
export async function addWatermark(imageBuffer: Buffer): Promise<Buffer> {
  try {
    // Dynamic import — build vaqtida muammo bo'lmasin
    const sharp = (await import('sharp')).default

    const watermarkPath = path.join(process.cwd(), 'public', 'brand-watermark.png')
    if (!fs.existsSync(watermarkPath)) {
      console.warn('[watermark] brand-watermark.png topilmadi, skip')
      return imageBuffer
    }

    // Asosiy rasm metadata
    const mainMeta = await sharp(imageBuffer).metadata()
    const mainW = mainMeta.width ?? 800
    const mainH = mainMeta.height ?? 600

    // Watermark kengligi: asosiy rasmning 25% (min 120px, max 300px)
    const wmWidth = Math.min(300, Math.max(120, Math.round(mainW * 0.25)))

    // Watermark ni kichraytir va 60% opacity qil
    const wmBuffer = await sharp(watermarkPath)
      .resize(wmWidth, null, { fit: 'inside' })
      .composite([{
        input: Buffer.from([255, 255, 255, 153]), // 60% oq overlay
        raw: { width: 1, height: 1, channels: 4 },
        tile: true,
        blend: 'dest-in',
      }])
      .png()
      .toBuffer()

    // Watermark metadata
    const wmMeta = await sharp(wmBuffer).metadata()
    const wmH = wmMeta.height ?? 60

    // Pastki o'ng burchak, 16px margin
    const left = mainW - wmWidth - 16
    const top = mainH - wmH - 16

    const result = await sharp(imageBuffer)
      .composite([{
        input: wmBuffer,
        left: Math.max(0, left),
        top: Math.max(0, top),
        blend: 'over',
      }])
      .jpeg({ quality: 88 })
      .toBuffer()

    return result
  } catch (err) {
    console.error('[watermark] Xatolik:', err)
    return imageBuffer
  }
}
