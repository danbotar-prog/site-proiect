import { RichText } from '@payloadcms/richtext-lexical/react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icons';
import { ProductCard } from '@/components/ProductCard';
import { ProductGallery, type GalleryItem } from '@/components/ProductGallery';
import { getProduct, getProducts, isVideo, LICENSE_LABELS, mediaUrl } from '@/lib/catalog';
import { getDictionary, isLocale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const p = await getProduct(locale, slug);
  if (!p) return {};
  return { title: `${p.title} · Tekton 3D`, description: p.summary ?? undefined };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const product = await getProduct(locale, slug);
  if (!product) notFound();
  const d = getDictionary(locale);
  const t = d.catalog;
  const category = typeof product.category === 'object' ? product.category : null;
  const parent = category && typeof category.parent === 'object' ? category.parent : null;

  const gallery: GalleryItem[] = (product.gallery ?? [])
    .filter((g) => typeof g === 'object')
    .map((g) => ({
      url: (isVideo(g) ? mediaUrl(g) : mediaUrl(g, 'large')) ?? '',
      thumb: mediaUrl(g, 'thumb') ?? '',
      alt: (typeof g === 'object' && g.alt) || product.title,
      video: isVideo(g),
    }))
    .filter((g) => g.url);

  const related = category ? await getProducts(locale, { categoryIds: [category.id], limit: 4, excludeId: product.id }) : [];
  const src = product.source;
  const ownDesign = !src?.type || src.type === 'tekton' || product.redesign === 'done';
  const showSource = !ownDesign && src?.url;
  const price = product.salePrice ?? product.price;

  return (
    <>
      <section className="section product-page">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>{t.home}</Link>
            <span>/</span>
            <Link href={`/${locale}/catalog`}>{t.title}</Link>
            {parent && (
              <>
                <span>/</span>
                <Link href={`/${locale}/catalog/${parent.slug}`}>{parent.name}</Link>
              </>
            )}
            {category && (
              <>
                <span>/</span>
                <Link href={`/${locale}/catalog/${category.slug}`}>{category.name}</Link>
              </>
            )}
          </nav>

          <div className="product-layout">
            <ProductGallery items={gallery} title={product.title} />

            <div className="product-info">
              {category && <span className="eyebrow">{category.name}</span>}
              <h1>{product.title}</h1>
              {product.summary && <p className="section-lead">{product.summary}</p>}

              <div className="product-price">
                {price != null ? (
                  <>
                    {product.salePrice != null && product.price != null && (
                      <s className="old-price">
                        {product.price} {t.currency}
                      </s>
                    )}
                    <strong>
                      {price} {t.currency}
                    </strong>
                  </>
                ) : (
                  <strong>{t.priceOnRequest}</strong>
                )}
              </div>

              <dl className="spec-list">
                {product.materials?.length ? (
                  <div>
                    <dt>{t.material}</dt>
                    <dd>{product.materials.join(' · ')}</dd>
                  </div>
                ) : null}
                {product.colors && (
                  <div>
                    <dt>{t.colors}</dt>
                    <dd>{product.colors}</dd>
                  </div>
                )}
                {product.dimensions && (
                  <div>
                    <dt>{t.dimensions}</dt>
                    <dd>{product.dimensions}</dd>
                  </div>
                )}
                {product.productionDays != null && (
                  <div>
                    <dt>{t.leadTime}</dt>
                    <dd>
                      {product.productionDays} {t.days}
                    </dd>
                  </div>
                )}
              </dl>

              <button type="button" className="btn btn-primary btn-lg btn-block" disabled>
                <Icon name="bag" size={18} />
                {t.addToCart}
              </button>
              <p className="muted small center-text">{t.cartSoon}</p>

              {ownDesign && <p className="attribution own-design">{t.ownDesign}</p>}
              {showSource && (
                <p className="attribution">
                  {t.modelBy} <b>{src?.author}</b> · {t.license}: {LICENSE_LABELS[src?.license ?? 'other'] ?? '—'} ·{' '}
                  <a href={src?.url ?? '#'} target="_blank" rel="noopener noreferrer">
                    {t.source}
                  </a>
                </p>
              )}
            </div>
          </div>

          {product.description ? (
            <div className="product-description rich-text">
              <RichText data={product.description as never} />
            </div>
          ) : null}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section-alt">
          <div className="wrap">
            <div className="section-head">
              <h2>{t.related}</h2>
            </div>
            <div className="product-grid">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} locale={locale} dict={d} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
