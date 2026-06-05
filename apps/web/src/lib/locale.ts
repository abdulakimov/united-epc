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

/** Build a MinIO public URL from a Directus file ID */
export function mediaUrl(fileId: string | null | undefined): string | null {
  if (!fileId) return null;
  const base =
    process.env.NEXT_PUBLIC_MEDIA_URL ?? 'http://localhost:9000/unitedepc-media';
  // Directus stores files in /<uuid> inside the bucket
  return `${base}/${fileId}`;
}
