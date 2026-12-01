import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Reveal } from '@/components/Reveal';
import { getDictionary, isLocale, locales } from '@/lib/i18n';
import '../globals.css';

const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-body', display: 'swap' });
const grotesk = Space_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-display', display: 'swap' });

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: '#05070B',
  colorScheme: 'dark',
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return {
    title: d.meta.title,
    description: d.meta.description,
    // Site în dezvoltare: fără indexare până la lansare (vezi docs/PLAN.md, Etapa 7)
    robots: { index: false, follow: false },
    alternates: { languages: { ro: '/ro', en: '/en' } },
    icons: { icon: '/icon.svg' },
    openGraph: { title: d.meta.title, description: d.meta.description, type: 'website', locale: locale === 'ro' ? 'ro_RO' : 'en_GB' },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <html lang={locale} className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        {process.env.TEST_MODE === '1' && <div className="test-banner">{dict.testBanner}</div>}
        <Header dict={dict} locale={locale} />
        <main id="continut">{children}</main>
        <Footer dict={dict} locale={locale} />
        <Reveal />
      </body>
    </html>
  );
}
