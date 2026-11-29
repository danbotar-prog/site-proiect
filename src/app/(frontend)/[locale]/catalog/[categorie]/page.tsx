import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogView } from '@/components/CatalogView';
import { getCategory, getProducts, getTopCategories } from '@/lib/catalog';
import { getDictionary, isLocale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string; categorie: string }>; searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, categorie } = await params;
  if (!isLocale(locale)) return {};
  const found = await getCategory(locale, categorie);
  if (!found) return {};
  return { title: `${found.category.name} · Tekton 3D`, description: found.category.description ?? undefined };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale, categorie } = await params;
  if (!isLocale(locale)) notFound();
  const found = await getCategory(locale, categorie);
  if (!found) notFound();
  const { category, subcategories } = found;
  const q = ((await searchParams).q ?? '').slice(0, 80).trim();
  const d = getDictionary(locale);
  // O categorie principală afișează și produsele din subcategoriile ei.
  const ids = [category.id, ...subcategories.map((s) => s.id)];
  const parent = typeof category.parent === 'object' && category.parent ? category.parent : null;
  const [categories, products] = await Promise.all([getTopCategories(locale), getProducts(locale, { categoryIds: ids, q })]);
  return (
    <CatalogView
      locale={locale}
      dict={d}
      title={category.name}
      lead={category.description}
      categories={categories}
      activeSlug={parent ? parent.slug : category.slug}
      subcategories={parent ? [] : subcategories}
      products={products}
      q={q}
      basePath={`/${locale}/catalog/${category.slug}`}
    />
  );
}
