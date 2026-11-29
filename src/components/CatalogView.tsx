import Link from 'next/link';
import type { CategoryDoc, ProductDoc } from '@/lib/catalog';
import type { Dictionary, Locale } from '@/lib/i18n';
import { Icon, type IconName } from './Icons';
import { ProductCard } from './ProductCard';

// Pagina de catalog: titlu, căutare, filtre pe categorii, grila de produse.
export function CatalogView({
  locale,
  dict,
  title,
  lead,
  categories,
  activeSlug,
  subcategories,
  products,
  q,
  basePath,
}: {
  locale: Locale;
  dict: Dictionary;
  title: string;
  lead?: string | null;
  categories: CategoryDoc[];
  activeSlug?: string;
  subcategories?: CategoryDoc[];
  products: ProductDoc[];
  q: string;
  basePath: string;
}) {
  const t = dict.catalog;
  return (
    <section className="section catalog-page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href={`/${locale}`}>{t.home}</Link>
          <span>/</span>
          <Link href={`/${locale}/catalog`}>{t.title}</Link>
          {activeSlug && (
            <>
              <span>/</span>
              <span aria-current="page">{title}</span>
            </>
          )}
        </nav>
        <div className="catalog-head">
          <div>
            <span className="eyebrow">{dict.categories.eyebrow}</span>
            <h1>{title}</h1>
            {lead && <p className="section-lead">{lead}</p>}
          </div>
          <form className="search-box" action={basePath} role="search">
            <Icon name="search" size={18} />
            <input type="search" name="q" defaultValue={q} placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} maxLength={80} />
            <button className="btn btn-primary btn-sm" type="submit">
              {t.searchButton}
            </button>
          </form>
        </div>

        <div className="chips" role="list">
          <Link role="listitem" className={`chip${!activeSlug ? ' on' : ''}`} href={`/${locale}/catalog`}>
            {t.all}
          </Link>
          {categories.map((c) => (
            <Link role="listitem" key={c.slug} className={`chip${activeSlug === c.slug ? ' on' : ''}`} href={`/${locale}/catalog/${c.slug}`}>
              {c.icon && <Icon name={c.icon as IconName} size={16} />}
              {c.name}
            </Link>
          ))}
        </div>

        {subcategories && subcategories.length > 0 && (
          <div className="subchips">
            <span className="muted small">{t.subcategories}:</span>
            {subcategories.map((s) => (
              <Link key={s.slug} className="subchip" href={`/${locale}/catalog/${s.slug}`}>
                {s.name}
              </Link>
            ))}
          </div>
        )}

        <p className="muted small results-count">
          {products.length} {products.length === 1 ? t.result : t.results}
        </p>
        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} locale={locale} dict={dict} index={i} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Icon name="cube" size={36} />
            <p>{q ? t.emptySearch : t.empty}</p>
          </div>
        )}
      </div>
    </section>
  );
}
