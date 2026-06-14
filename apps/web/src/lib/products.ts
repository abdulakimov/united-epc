import { unstable_cache } from 'next/cache';
import { db } from '@repo/db';

const REVALIDATE = process.env.NODE_ENV === 'development' ? 1 : 3600;

const PRODUCT_SELECT = {
  id: true,
  slug: true,
  sku: true,
  name_uz: true,
  name_ru: true,
  price_on_request: true,
  price: true,
  currency: true,
  in_stock: true,
  is_featured: true,
  category_id: true,
  brand_id: true,
  categories: { select: { name_uz: true, name_ru: true, slug: true } },
  brands: { select: { name_uz: true, name_ru: true } },
  products_images: {
    where: { is_primary: true },
    select: { url: true, cloudinary_public_id: true, width: true, height: true },
    take: 1,
  },
} as const;

interface GetProductsParams {
  categorySlug?: string | undefined;
  brandSlug?: string | undefined;
  search?: string | undefined;
  inStock?: boolean | undefined;
  sortBy?: 'default' | 'newest' | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
}

async function _getProducts({
  categorySlug,
  brandSlug,
  search,
  inStock,
  sortBy = 'default',
  page = 1,
  pageSize = 24,
}: GetProductsParams = {}) {
  const where = {
    status: 'published' as const,
    ...(categorySlug && { categories: { slug: categorySlug } }),
    ...(brandSlug && { brands: { slug: brandSlug } }),
    ...(inStock && { in_stock: true }),
    ...(search && {
      OR: [
        { name_uz: { contains: search, mode: 'insensitive' as const } },
        { name_ru: { contains: search, mode: 'insensitive' as const } },
        { sku: { contains: search, mode: 'insensitive' as const } },
      ],
    }),
  };

  const orderBy =
    sortBy === 'newest'
      ? [{ date_created: 'desc' as const }, { id: 'asc' as const }]
      : [{ sort: 'asc' as const }, { id: 'asc' as const }];

  const [items, total] = await Promise.all([
    db.products.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: PRODUCT_SELECT,
    }),
    db.products.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

// Cached: keyed by the filter params; invalidated on the 'products' tag.
export const getProducts = unstable_cache(_getProducts, ['get-products'], {
  tags: ['products'],
  revalidate: REVALIDATE,
});

export const getProductBySlug = unstable_cache(
  async (slug: string) => {
    return db.products.findFirst({
      where: { slug, status: 'published' },
      select: {
        id: true,
        slug: true,
        name_uz: true,
        name_ru: true,
        description_uz: true,
        description_ru: true,
        price_on_request: true,
        price: true,
        currency: true,
        in_stock: true,
        is_featured: true,
        sku: true,
        specs: true,
        seo_title_uz: true,
        seo_title_ru: true,
        seo_description_uz: true,
        seo_description_ru: true,
        category_id: true,
        brand_id: true,
        categories: {
          select: { name_uz: true, name_ru: true, slug: true },
        },
        brands: {
          select: { name_uz: true, name_ru: true, slug: true },
        },
        products_images: {
          orderBy: [{ is_primary: 'desc' }, { sort: 'asc' }],
          select: {
            id: true,
            url: true,
            cloudinary_public_id: true,
            width: true,
            height: true,
            is_primary: true,
            alt_uz: true,
            alt_ru: true,
          },
        },
        products_documents: {
          select: {
            id: true,
            url: true,
            cloudinary_public_id: true,
            name_uz: true,
            name_ru: true,
            doc_type: true,
          },
        },
      },
    });
  },
  ['product-by-slug'],
  { tags: ['products'], revalidate: REVALIDATE },
);

export const getFeaturedProducts = unstable_cache(
  async (limit = 8) => {
    return db.products.findMany({
      where: { status: 'published', is_featured: true },
      orderBy: [{ sort: 'asc' }, { id: 'asc' }],
      take: limit,
      select: PRODUCT_SELECT,
    });
  },
  ['featured-products'],
  { tags: ['products'], revalidate: REVALIDATE },
);

export const getSimilarProducts = unstable_cache(
  async (productId: string, categoryId: string, limit = 4) => {
    return db.products.findMany({
      where: {
        status: 'published',
        category_id: categoryId,
        NOT: { id: productId },
      },
      orderBy: [{ sort: 'asc' }, { id: 'asc' }],
      take: limit,
      select: PRODUCT_SELECT,
    });
  },
  ['similar-products'],
  { tags: ['products'], revalidate: REVALIDATE },
);

export const getAllProductSlugs = unstable_cache(
  async () => {
    const rows = await db.products.findMany({
      where: { status: 'published' },
      select: { slug: true },
    });
    return rows
      .map((r: { slug: string | null }) => r.slug)
      .filter((s): s is string => s != null);
  },
  ['product-slugs'],
  { tags: ['products'], revalidate: REVALIDATE },
);
