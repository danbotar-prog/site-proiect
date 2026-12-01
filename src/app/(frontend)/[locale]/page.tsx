import { notFound } from 'next/navigation';
import { CalculatorPreview } from '@/components/CalculatorPreview';
import { HeroScene } from '@/components/HeroScene';
import { Icon, type IconName } from '@/components/Icons';
import { ProductCard } from '@/components/ProductCard';
import { getProducts } from '@/lib/catalog';
import { getDictionary, isLocale } from '@/lib/i18n';

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}

// Produsele recomandate vin din baza de date, deci pagina se generează la fiecare cerere.
export const dynamic = 'force-dynamic';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  // Produsele bifate „Recomandat pe prima pagină” în admin; apoi cele mai noi; abia la final exemplele demonstrative.
  let featured = await getProducts(locale, { featured: true, limit: 4 }).catch(() => []);
  // Fără produse recomandate publicate: se afișează cele mai noi produse publicate.
  if (!featured.length) featured = await getProducts(locale, { limit: 4 }).catch(() => []);
  const trustIcons: IconName[] = ['target', 'truck', 'lock'];
  const whyIcons: IconName[] = ['target', 'palette', 'bolt', 'shield'];

  return (
    <>
      {/* 1. HERO */}
      <section className="hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <Eyebrow>{d.hero.eyebrow}</Eyebrow>
            <h1 className="hero-title">
              <span>{d.hero.title[0]}</span>
              <span className="gradient-text">{d.hero.title[1]}</span>
            </h1>
            <p className="hero-lead">{d.hero.lead}</p>
            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href={`/${locale}/catalog`}>
                {d.hero.ctaPrimary}
                <Icon name="arrow" size={18} />
              </a>
              <a className="btn btn-ghost btn-lg" href="#calculator">
                <Icon name="upload" size={18} />
                {d.hero.ctaSecondary}
              </a>
            </div>
            <ul className="trust-row">
              {d.hero.trust.map((item, i) => (
                <li key={item}>
                  <Icon name={trustIcons[i]} size={16} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="hero-side">
            <HeroScene printingLabel={d.hero.printing} doneLabel={d.hero.done} />
            <span className="hero-spec">{d.hero.spec}</span>
          </div>
        </div>
      </section>

      {/* 2. BANDĂ DEFILANTĂ */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...d.ticker, ...d.ticker].map((w, i) => (
            <span key={i}>
              {w}
              <i />
            </span>
          ))}
        </div>
      </div>

      {/* 3. CATEGORII */}
      <section id="categorii" className="section">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div>
              <Eyebrow>{d.categories.eyebrow}</Eyebrow>
              <h2>{d.categories.title}</h2>
              <p className="section-lead">{d.categories.lead}</p>
            </div>
            <a className="text-link" href={`/${locale}/catalog`}>
              {d.categories.all}
              <Icon name="arrow" size={16} />
            </a>
          </div>
          <div className="cat-grid">
            {d.categories.items.map((c, i) => (
              <a key={c.slug} href={`/${locale}/catalog/${c.slug}`} className="cat-card" data-reveal style={{ '--i': i } as React.CSSProperties}>
                <span className="cat-icon">
                  <Icon name={c.icon as IconName} size={26} />
                </span>
                <span className="cat-body">
                  <h3>{c.name}</h3>
                  <p>{c.desc}</p>
                </span>
                <span className="cat-arrow">
                  <Icon name="arrow" size={18} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PRODUSE RECOMANDATE */}
      <section id="catalog" className="section section-alt">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div>
              <Eyebrow>{d.featured.eyebrow}</Eyebrow>
              <h2>{d.featured.title}</h2>
            </div>
            {featured.length > 0 ? (
              <a className="text-link" href={`/${locale}/catalog`}>
                {d.categories.all}
                <Icon name="arrow" size={16} />
              </a>
            ) : (
              <span className="demo-badge">{d.featured.note}</span>
            )}
          </div>
          {featured.length > 0 ? (
            <div className="product-grid">
              {featured.map((p, i) => (
                <ProductCard key={p.id} product={p} locale={locale} dict={d} index={i} />
              ))}
            </div>
          ) : (
            <div className="product-grid">
              {d.featured.items.map((p, i) => (
                <article key={p.name} className="product-card" data-reveal style={{ '--i': i } as React.CSSProperties}>
                  <div className="product-media">
                    <span className="product-shape">
                      <Icon name={p.shape as IconName} size={64} />
                    </span>
                    <span className="product-material">{p.material}</span>
                  </div>
                  <div className="product-body">
                    <span className="product-cat">{p.category}</span>
                    <h3>{p.name}</h3>
                    <div className="product-foot">
                      <span className="price">
                        <small>{d.featured.from}</small> {p.price} {d.featured.currency}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. CUM FUNCȚIONEAZĂ */}
      <section id="cum-functioneaza" className="section">
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <div>
              <Eyebrow>{d.how.eyebrow}</Eyebrow>
              <h2>{d.how.title}</h2>
              <p className="section-lead">{d.how.lead}</p>
            </div>
          </div>
          <ol className="steps">
            {d.how.steps.map((s, i) => (
              <li key={s.title} className="step" data-reveal style={{ '--i': i } as React.CSSProperties}>
                <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. CALCULATOR */}
      <section id="calculator" className="section section-calc">
        <div className="wrap calc-grid">
          <div className="calc-copy" data-reveal>
            <Eyebrow>{d.calculator.eyebrow}</Eyebrow>
            <h2>{d.calculator.title}</h2>
            <p className="section-lead">{d.calculator.lead}</p>
            <ul className="check-list">
              {d.calculator.features.map((f) => (
                <li key={f}>
                  <Icon name="check" size={18} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <CalculatorPreview dict={d} locale={locale} />
          </div>
        </div>
      </section>

      {/* 7. MATERIALE */}
      <section className="section">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div>
              <Eyebrow>{d.materials.eyebrow}</Eyebrow>
              <h2>{d.materials.title}</h2>
            </div>
          </div>
          <div className="material-grid">
            {d.materials.items.map((m, i) => (
              <div key={m.name} className="material-card" data-reveal style={{ '--i': i } as React.CSSProperties}>
                <span className="material-name">{m.name}</span>
                <p>{m.text}</p>
                <div className="tags">
                  {m.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DE CE TEKTON */}
      <section className="section section-alt">
        <div className="wrap why-grid">
          <div className="why-story" data-reveal>
            <Eyebrow>{d.why.eyebrow}</Eyebrow>
            <h2>{d.why.storyTitle}</h2>
            <p className="greek" lang="el">
              τέκτων
            </p>
            <p className="section-lead">{d.why.story}</p>
          </div>
          <div className="why-points">
            {d.why.points.map((p, i) => (
              <div key={p.title} className="why-point" data-reveal style={{ '--i': i } as React.CSSProperties}>
                <span className="why-icon">
                  <Icon name={whyIcons[i]} size={22} />
                </span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. ÎNTREBĂRI FRECVENTE */}
      <section id="intrebari" className="section">
        <div className="wrap faq-wrap">
          <div className="section-head" data-reveal>
            <div>
              <Eyebrow>{d.faq.eyebrow}</Eyebrow>
              <h2>{d.faq.title}</h2>
            </div>
          </div>
          <div className="faq-list" data-reveal>
            {d.faq.items.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>
                  {f.q}
                  <Icon name="plus" size={18} />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 10. APEL FINAL */}
      <section className="section final-section">
        <div className="wrap">
          <div className="final-card" data-reveal>
            <div className="final-glow" aria-hidden="true" />
            <h2>{d.final.title}</h2>
            <p className="section-lead">{d.final.lead}</p>
            <div className="hero-actions center">
              <a className="btn btn-light btn-lg" href={`/${locale}/catalog`}>
                {d.final.ctaPrimary}
                <Icon name="arrow" size={18} />
              </a>
              <a className="btn btn-ghost btn-lg" href="#calculator">
                <Icon name="upload" size={18} />
                {d.final.ctaSecondary}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
