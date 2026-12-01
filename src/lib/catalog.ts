import config from '@payload-config';
import { getPayload, type Where } from 'payload';
import type { Locale } from './i18n';

// Acces la catalog din paginile publice (folosește API-ul local Payload, fără cereri HTTP).

export type MediaDoc = {
  url?: string | null;
  alt?: string | null;
  mimeType?: string | null;
  sizes?: Record<string, { url?: string | null } | undefined>;
};

export type CategoryDoc = {
  id: number | string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  parent?: CategoryDoc | number | string | null;
  order?: number | null;
};

export type ProductDoc = {
  id: number | string;
  title: string;
  slug: string;
  summary?: string | null;
  description?: unknown;
  gallery?: (MediaDoc | number | string)[] | null;
  price?: number | null;
  salePrice?: number | null;
  materials?: string[] | null;
  colors?: string | null;
  dimensions?: string | null;
  productionDays?: number | null;
  category?: CategoryDoc | number | string | null;
  source?: { type?: string | null; url?: string | null; author?: string | null; license?: string | null } | null;
  redesign?: string | null;
};

export const LICENSE_LABELS: Record<string, string> = {
  cc0: 'CC0',
  'cc-by': 'CC BY',
  'cc-by-sa': 'CC BY-SA',
  'cc-by-nc': 'CC BY-NC',
  'makerworld-standard': 'MakerWorld',
  other: '—',
};

async function db() {
  return getPayload({ config });
}

export async function getTopCategories(locale: Locale): Promise<CategoryDoc[]> {
  const payload = await db();
  const res = await payload.find({ collection: 'categories', where: { parent: { exists: false } }, sort: 'order', limit: 100, locale, depth: 0 });
  return res.docs as unknown as CategoryDoc[];
}

export async function getCategory(locale: Locale, slug: string) {
  const payload = await db();
  const res = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, locale, depth: 1 });
  const category = res.docs[0] as unknown as CategoryDoc | undefined;
  if (!category) return null;
  const subs = await payload.find({ collection: 'categories', where: { parent: { equals: category.id } }, sort: 'order', limit: 100, locale, depth: 0 });
  return { category, subcategories: subs.docs as unknown as CategoryDoc[] };
}

export async function getProducts(locale: Locale, opts: { categoryIds?: (number | string)[]; q?: string; limit?: number; excludeId?: number | string; featured?: boolean } = {}) {
  const payload = await db();
  const and: Where[] = [{ _status: { equals: 'published' } }];
  if (opts.categoryIds?.length) and.push({ category: { in: opts.categoryIds } });
  if (opts.q) and.push({ or: [{ title: { like: opts.q } }, { summary: { like: opts.q } }, { sku: { like: opts.q } }] });
  if (opts.excludeId) and.push({ id: { not_equals: opts.excludeId } });
  if (opts.featured) and.push({ featured: { equals: true } });
  const res = await payload.find({ collection: 'products', where: { and }, sort: '-createdAt', limit: opts.limit ?? 60, locale, depth: 1, overrideAccess: false });
  return res.docs as unknown as ProductDoc[];
}

export async function getProduct(locale: Locale, slug: string) {
  const payload = await db();
  const res = await payload.find({ collection: 'products', where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] }, limit: 1, locale, depth: 2, overrideAccess: false });
  return (res.docs[0] as unknown as ProductDoc | undefined) ?? null;
}

export function mediaUrl(m: MediaDoc | number | string | null | undefined, size: 'thumb' | 'card' | 'large' = 'card') {
  if (!m || typeof m !== 'object') return null;
  return m.sizes?.[size]?.url || m.url || null;
}

export function isVideo(m: MediaDoc | number | string | null | undefined) {
  return Boolean(m && typeof m === 'object' && m.mimeType?.startsWith('video/'));
}
