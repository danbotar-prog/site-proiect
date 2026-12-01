import Link from 'next/link';
import type { Dictionary, Locale } from '@/lib/i18n';
import { mediaUrl, type ProductDoc } from '@/lib/catalog';
import { Icon, type IconName } from './Icons';

export function ProductCard({ product, locale, dict, index = 0 }: { product: ProductDoc; locale: Locale; dict: Dictionary; index?: number }) {
  const t = dict.catalog;
  const img = mediaUrl(product.gallery?.find((g) => typeof g === 'object' && !g.mimeType?.startsWith('video/')), 'card');
  const category = typeof product.category === 'object' ? product.category : null;
  const price = product.salePrice ?? product.price;
  return (
    <article className="product-card" style={{ '--i': index } as React.CSSProperties}>
      <Link href={`/${locale}/produs/${product.slug}`} className="product-link">
        <div className="product-media">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={product.title} loading="lazy" className="product-img" />
          ) : (
            <span className="product-shape">
              <Icon name={((category?.icon || (typeof category?.parent === 'object' && category?.parent?.icon)) as IconName) || 'cube'} size={64} />
            </span>
          )}
          {product.materials?.[0] && <span className="product-material">{product.materials[0]}</span>}
        </div>
        <div className="product-body">
          {category && <span className="product-cat">{category.name}</span>}
          <h3>{product.title}</h3>
          <div className="product-foot">
            <span className="price">
              {price != null ? (
                <>
                  {product.salePrice != null && product.price != null && <s className="old-price">{product.price}</s>} {price} {t.currency}
                </>
              ) : (
                <small>{t.priceOnRequest}</small>
              )}
            </span>
            <span className="add-btn" aria-hidden="true">
              <Icon name="arrow" size={18} />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
