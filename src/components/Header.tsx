'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Dictionary, Locale } from '@/lib/i18n';
import { Icon } from './Icons';
import { Logo } from './Logo';

export function Header({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const t = dict.nav;
  const other: Locale = locale === 'ro' ? 'en' : 'ro';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Etapa 2: „Catalog” va duce la /[locale]/catalog. Până atunci, linkurile duc la secțiunile primei pagini.
  const links = [
    { href: '#catalog', label: t.catalog },
    { href: '#categorii', label: t.categories },
    { href: '#cum-functioneaza', label: t.how },
    { href: '#calculator', label: t.calculator },
    { href: '#intrebari', label: t.faq },
  ];

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <a className="skip-link" href="#continut">
        {t.skip}
      </a>
      <div className="wrap header-row">
        <Link href={`/${locale}`} className="brand" aria-label="Tekton 3D">
          <Logo />
        </Link>

        <nav className="main-nav" aria-label={t.menu}>
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="header-tools">
          <Link className="lang-switch" href={`/${other}`} hrefLang={other} aria-label={`${t.language}: ${other.toUpperCase()}`}>
            <span className={locale === 'ro' ? 'on' : ''}>RO</span>
            <span className={locale === 'en' ? 'on' : ''}>EN</span>
          </Link>
          <button type="button" className="icon-btn" aria-label={t.search} title={t.search}>
            <Icon name="search" />
          </button>
          <button type="button" className="icon-btn hide-sm" aria-label={t.account} title={t.account}>
            <Icon name="user" />
          </button>
          <button type="button" className="icon-btn cart-btn" aria-label={t.cart} title={t.cart}>
            <Icon name="bag" />
            <span className="cart-count">0</span>
          </button>
          <a className="btn btn-primary btn-sm hide-md" href="#calculator">
            {t.quote}
          </a>
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.close : t.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      <div id="mobile-nav" className="mobile-nav" hidden={!open}>
        <nav aria-label={t.menu}>
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
              <Icon name="arrow" size={18} />
            </a>
          ))}
        </nav>
        <a className="btn btn-primary" href="#calculator" onClick={() => setOpen(false)}>
          {t.quote}
        </a>
      </div>
    </header>
  );
}
