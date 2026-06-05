export interface CatalogFilters {
  category?: string | undefined
  brand?: string | undefined
  inStock?: boolean | undefined
  search?: string | undefined
  sort?: string | undefined
  view?: string | undefined
  page?: number | undefined
}

export function buildCatalogUrl(filters: CatalogFilters = {}): string {
  const sp = new URLSearchParams()
  if (filters.category) sp.set('category', filters.category)
  if (filters.brand) sp.set('brand', filters.brand)
  if (filters.inStock) sp.set('inStock', '1')
  if (filters.search) sp.set('search', filters.search)
  if (filters.sort && filters.sort !== 'default') sp.set('sort', filters.sort)
  if (filters.view && filters.view !== 'list') sp.set('view', filters.view)
  if (filters.page && filters.page > 1) sp.set('page', String(filters.page))
  const qs = sp.toString()
  return `/catalog${qs ? `?${qs}` : ''}`
}
