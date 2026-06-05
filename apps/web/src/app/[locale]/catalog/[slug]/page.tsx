import { redirect } from 'next/navigation'

interface CategoryCatalogPageProps {
  params: Promise<{ locale: string; slug: string }>
}

export default async function CategoryCatalogPage({ params }: CategoryCatalogPageProps) {
  const { locale, slug } = await params
  redirect(`/${locale}/catalog?category=${slug}`)
}
