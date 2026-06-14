/**
 * Pure, client-safe Cloudinary delivery URL builder.
 * No SDK import — usable in client and server components.
 */

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? ''

/** Public id of the brand watermark logo (set after uploading it once). */
export const WATERMARK_PUBLIC_ID = 'unitedepc/brand/watermark'

export interface CldUrlOptions {
  /** Target display width in px (maps to a Cloudinary w_ transform). */
  width?: number
  /** Apply the brand watermark overlay (bottom-right). */
  watermark?: boolean
  /** crop mode, default 'limit' (never upscale, preserve aspect). */
  crop?: 'limit' | 'fill' | 'fit' | 'pad'
}

/**
 * Build an optimized Cloudinary URL from a stored public_id.
 * Always applies f_auto (webp/avif) + q_auto (smart compression).
 */
export function cldUrl(publicId: string | null | undefined, opts: CldUrlOptions = {}): string | null {
  if (!publicId || !CLOUD) return null
  const t: string[] = ['f_auto', 'q_auto']
  if (opts.width) {
    t.push(`w_${opts.width}`)
    t.push(`c_${opts.crop ?? 'limit'}`)
  }
  if (opts.watermark) {
    // bottom-right overlay, 25% width of base, slight opacity
    t.push(`l_${WATERMARK_PUBLIC_ID.replace(/\//g, ':')},w_0.25,fl_relative,o_60,g_south_east,x_16,y_16`)
  }
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${t.join(',')}/${publicId}`
}
