import { unstable_cache } from 'next/cache';
import { db } from '@repo/db';

// Dev da cache o'chiriladi, prod da 1 soat
const REVALIDATE = process.env.NODE_ENV === 'development' ? 1 : 3600;

// ── Categories ────────────────────────────────────────────────────────────────

export const getCategories = unstable_cache(
  async () => {
    return db.categories.findMany({
      where: { status: 'published' },
      orderBy: { sort: 'asc' },
      select: {
        id: true,
        slug: true,
        name_uz: true,
        name_ru: true,
        image_url: true,
        image_public_id: true,
        icon: true,
        show_in_menu: true,
        parent_id: true,
      },
    });
  },
  ['categories'],
  { tags: ['categories'], revalidate: REVALIDATE },
);

export const getCategoryBySlug = unstable_cache(
  async (slug: string) => {
    return db.categories.findFirst({
      where: { slug, status: 'published' },
      select: {
        id: true,
        slug: true,
        name_uz: true,
        name_ru: true,
        description_uz: true,
        description_ru: true,
        image_url: true,
        image_public_id: true,
        parent_id: true,
      },
    });
  },
  ['category-by-slug'],
  { tags: ['categories'], revalidate: 3600 },
);

// ── Brands ────────────────────────────────────────────────────────────────────

export const getBrands = unstable_cache(
  async () => {
    return db.brands.findMany({
      where: { status: 'published' },
      orderBy: { sort: 'asc' },
      select: {
        id: true,
        slug: true,
        name_uz: true,
        name_ru: true,
        logo_url: true,
        logo_public_id: true,
        show_in_menu: true,
      },
    });
  },
  ['brands'],
  { tags: ['brands'], revalidate: REVALIDATE },
);

export const getBrandBySlug = unstable_cache(
  async (slug: string) => {
    return db.brands.findFirst({
      where: { slug, status: 'published' },
      select: {
        id: true,
        slug: true,
        name_uz: true,
        name_ru: true,
        description_uz: true,
        description_ru: true,
        logo_url: true,
        logo_public_id: true,
        website: true,
      },
    });
  },
  ['brand-by-slug'],
  { tags: ['brands'], revalidate: 3600 },
);

// ── Settings ──────────────────────────────────────────────────────────────────

export const getSettings = unstable_cache(
  async () => {
    return db.settings.findFirst({ where: { id: 1 } });
  },
  ['settings'],
  { tags: ['settings'], revalidate: 3600 },
);

// ── Banners ───────────────────────────────────────────────────────────────────

export const getBanners = unstable_cache(
  async () => {
    return db.banners.findMany({
      where: { status: 'published' },
      orderBy: { sort: 'asc' },
      select: {
        id: true,
        title_uz: true,
        title_ru: true,
        subtitle_uz: true,
        subtitle_ru: true,
        image_url: true,
        image_public_id: true,
        link: true,
        button_text_uz: true,
        button_text_ru: true,
      },
    });
  },
  ['banners'],
  { tags: ['banners'], revalidate: 3600 },
);

// ── Pages ─────────────────────────────────────────────────────────────────────

export const getPageBySlug = unstable_cache(
  async (slug: string) => {
    return db.pages.findFirst({
      where: { slug, status: 'published' },
    });
  },
  ['page-by-slug'],
  { tags: ['pages'], revalidate: 3600 },
);
