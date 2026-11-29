import type { Dictionary, Locale } from '@/lib/i18n';
import { Logo } from './Logo';

export function Footer({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const home = `/${locale}`;
  const f = dict.footer;
  const year = new Date().getFullYear();
  // Paginile legale se creează în Etapa 6; până atunci linkurile interne sunt marcate cu „#”.
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Logo />
          <p className="footer-tagline">{f.tagline}</p>
          <p className="muted">{f.about}</p>
          <p className="muted small">{f.contact}</p>
        </div>
        <div>
          <h3>{f.shop}</h3>
          <a href={`${home}/catalog`}>{f.links.catalog}</a>
          <a href={`${home}#calculator`}>{f.links.calculator}</a>
          <a href={`${home}#cum-functioneaza`}>{f.links.custom}</a>
        </div>
        <div>
          <h3>{f.help}</h3>
          <a href={`${home}#intrebari`}>{f.links.faq}</a>
          <a href={`${home}#intrebari`}>{f.links.delivery}</a>
          <a href={`${home}#intrebari`}>{f.links.returns}</a>
        </div>
        <div>
          <h3>{f.legal}</h3>
          <a href="#">{f.links.terms}</a>
          <a href="#">{f.links.privacy}</a>
          <a href="#">{f.links.cookies}</a>
          <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener noreferrer">
            {f.links.anpc}
          </a>
          <a href="https://consumer-redress.ec.europa.eu/" target="_blank" rel="noopener noreferrer">
            {f.links.sol}
          </a>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>
          © {year} Tekton 3D. {f.rights}
        </span>
        <span className="demo-badge">{f.demo}</span>
      </div>
    </footer>
  );
}
