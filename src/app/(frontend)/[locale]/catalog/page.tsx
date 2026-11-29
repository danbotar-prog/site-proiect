import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogView } from '@/components/CatalogView';
import { getProducts, getTopCategories } from '@/lib/catalog';
import { getDictionary, isLocale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return { title: `${d.catalog.title} · Tekton 3D`, description: d.catalog.lead };
}

export default async function CatalogPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const q = ((await searchParams).q ?? '').slice(0, 80).trim();
  const d = getDictionary(locale);
  const [categories, products] = await Promise.all([getTopCategories(locale), getProducts(locale, { q })]);
  return (
    <CatalogView
      locale={locale}
      dict={d}
      title={d.catalog.title}
      lead={d.catalog.lead}
      categories={categories}
      products={products}
      q={q}
      basePath={`/${locale}/catalog`}
    />
  );
}
