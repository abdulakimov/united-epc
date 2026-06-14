/** Read a localized field: obj.field_uz | obj.field_ru */
export function lf(
  obj: Record<string, unknown>,
  field: string,
  locale: string,
): string {
  const lang = locale === 'ru' ? 'ru' : 'uz';
  const val = obj[`${field}_${lang}`] ?? obj[`${field}_uz`] ?? '';
  return String(val);
}

/**
 * Resolve a media URL. Images are now stored as full Cloudinary URLs on the
 * row (products_images.url, categories.image_url, etc.), so this is a passthrough.
 * Phase 1 will add a Cloudinary transform builder keyed on public_id.
 */
export function mediaUrl(url: string | null | undefined): string | null {
  return url ?? null;
}
