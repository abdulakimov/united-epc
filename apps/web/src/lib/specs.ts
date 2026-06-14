/**
 * Single source of truth for product `specs` JSON normalization.
 * The DB holds specs in one of three shapes:
 *   1. Admin array:   [{ key_uz, key_ru, value_uz, value_ru }]
 *   2. Legacy object: { "Key": { value, value_ru } }  or  { "Key": "Value" }
 *   3. Simple array:  [{ key, value }]
 */

export interface SpecRow {
  key_uz: string
  key_ru: string
  value_uz: string
  value_ru: string
}

function asObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null
}

/** Normalize any stored specs into the admin form's bilingual row shape. */
export function specsToRows(raw: unknown): SpecRow[] {
  if (Array.isArray(raw)) {
    return raw
      .map((s) => {
        const o = asObj(s)
        if (!o) return null
        if ('key_uz' in o || 'value_uz' in o) {
          return {
            key_uz: String(o.key_uz ?? ''), key_ru: String(o.key_ru ?? ''),
            value_uz: String(o.value_uz ?? ''), value_ru: String(o.value_ru ?? ''),
          }
        }
        // simple { key, value }
        if ('key' in o || 'value' in o) {
          return { key_uz: String(o.key ?? ''), key_ru: String(o.key ?? ''), value_uz: String(o.value ?? ''), value_ru: '' }
        }
        return null
      })
      .filter((r): r is SpecRow => r != null)
  }
  const obj = asObj(raw)
  if (obj) {
    return Object.entries(obj).map(([k, v]) => {
      const nested = asObj(v)
      return {
        key_uz: k, key_ru: k,
        value_uz: nested ? String(nested.value ?? '') : String(v ?? ''),
        value_ru: nested ? String(nested.value_ru ?? nested.value ?? '') : '',
      }
    })
  }
  return []
}

/** Render specs for a given locale → [{ key, value }] (drops empty rows). */
export function specsForDisplay(raw: unknown, locale: string): { key: string; value: string }[] {
  const lang = locale === 'ru' ? 'ru' : 'uz'
  return specsToRows(raw)
    .map((r) => ({
      key: (lang === 'ru' ? r.key_ru || r.key_uz : r.key_uz || r.key_ru),
      value: (lang === 'ru' ? r.value_ru || r.value_uz : r.value_uz || r.value_ru),
    }))
    .filter((r) => r.key || r.value)
}
