// Recunoaște linkurile de modele 3D și extrage din ele un id, un nume și site-ul sursă.
// Funcționează fără acces la site-ul sursă: numele se deduce din adresă și se poate corecta apoi în admin.

export type ParsedModelLink = {
  source: 'makerworld' | 'printables' | 'thingiverse';
  id: string;
  url: string; // adresa normalizată, fără parametri și ancore
  title: string;
  slug: string;
};

const titleFromSlug = (s: string) =>
  decodeURIComponent(s)
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

export function parseModelLink(raw: string): ParsedModelLink | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, '');
  const path = u.pathname;

  // https://makerworld.com/en/models/123456-nume-model  sau  /models/123456
  if (host === 'makerworld.com') {
    const m = path.match(/\/models\/(\d+)(?:-([^/]+))?/);
    if (!m) return null;
    const title = m[2] ? titleFromSlug(m[2]) : `MakerWorld ${m[1]}`;
    return { source: 'makerworld', id: m[1], url: `https://makerworld.com/en/models/${m[1]}${m[2] ? `-${m[2]}` : ''}`, title, slug: slugify(`mw-${m[1]}-${m[2] ?? ''}`) };
  }
  // https://www.printables.com/model/123456-nume-model
  if (host === 'printables.com') {
    const m = path.match(/\/model\/(\d+)(?:-([^/]+))?/);
    if (!m) return null;
    const title = m[2] ? titleFromSlug(m[2]) : `Printables ${m[1]}`;
    return { source: 'printables', id: m[1], url: `https://www.printables.com/model/${m[1]}${m[2] ? `-${m[2]}` : ''}`, title, slug: slugify(`pr-${m[1]}-${m[2] ?? ''}`) };
  }
  // https://www.thingiverse.com/thing:123456
  if (host === 'thingiverse.com') {
    const m = path.match(/\/thing:(\d+)/);
    if (!m) return null;
    return { source: 'thingiverse', id: m[1], url: `https://www.thingiverse.com/thing:${m[1]}`, title: `Thingiverse ${m[1]}`, slug: `tv-${m[1]}` };
  }
  return null;
}
