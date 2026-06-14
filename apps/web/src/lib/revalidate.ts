import { revalidateTag, revalidatePath } from 'next/cache'

/** Cache tags used across the public data layer. */
export type CacheTag = 'products' | 'categories' | 'brands' | 'banners' | 'settings' | 'pages'

/**
 * Revalidate public caches after an admin write. Invalidates the given
 * unstable_cache tags and the public locale routes (both uz/ru).
 * (Phase 4 will revisit the caching strategy / 'use cache'.)
 */
export function revalidate(...tags: CacheTag[]): void {
  for (const tag of tags) revalidateTag(tag, 'max')
  for (const locale of ['uz', 'ru']) revalidatePath(`/${locale}`, 'layout')
}
