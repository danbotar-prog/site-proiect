/**
 * Importă modelele MakerWorld din `makerworld-start.json` ca produse-CIORNĂ, în categoriile lor.
 * Poate fi rulat de mai multe ori: modelele deja importate (după link) sunt sărite.
 * Licența vine din câmpul `_license` al fișierului (sau `license` la fiecare model), iar dacă lipsește
 * pornește ca „standard MakerWorld” (nu se poate vinde). Modelele existente primesc licența actualizată.
 *
 * Rulare: npm run seed:makerworld              (ciorne)
 *         PUBLISH=1 npm run seed:makerworld    (publicate; doar cu licență care permite vânzarea)
 */
import config from '@payload-config';
import fs from 'fs';
import path from 'path';
import { getPayload } from 'payload';
import { fileURLToPath } from 'url';
import { parseModelLink } from '../lib/modelLinks';

type Entry = { url: string; ro: string; en: string; note?: string; license?: string; licenseSource?: string; featured?: boolean };

// Licențele care permit vânzarea pieselor imprimate (aceeași regulă ca în colecția Produse).
const SELLABLE = ['cc0', 'cc-by', 'cc-by-sa'];

const dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(dirname, 'makerworld-start.json'), 'utf8')) as Record<string, Entry[] | string>;

const defaultLicense = typeof data._license === 'string' ? data._license : 'makerworld-standard';
const defaultNote = typeof data._licenseNote === 'string' ? data._licenseNote : '';
const publish = process.env.PUBLISH === '1';
// Numele autorului nu se poate citi automat (MakerWorld blochează accesul); se completează din admin.
const AUTHOR = 'comunitatea MakerWorld';
const payload = await getPayload({ config });
let created = 0;
let skipped = 0;

for (const [slug, entries] of Object.entries(data)) {
  if (slug.startsWith('_') || !Array.isArray(entries)) continue;
  const cat = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1 });
  if (!cat.docs[0]) {
    payload.logger.warn(`Categoria „${slug}” lipsește. Rulează întâi npm run seed.`);
    continue;
  }
  for (const e of entries) {
    const parsed = parseModelLink(e.url);
    if (!parsed) {
      payload.logger.warn(`Link nerecunoscut: ${e.url}`);
      continue;
    }
    const license = e.license ?? defaultLicense;
    const licenseNotes = [defaultNote, e.licenseSource ? `Licența de pe MakerWorld: ${e.licenseSource}.` : '', e.note].filter(Boolean).join(' ');
    // Se publică doar modelele cu licență care permite vânzarea; restul rămân ciorne.
    const status = publish && SELLABLE.includes(license) ? 'published' : 'draft';
    const existing = await payload.find({ collection: 'products', where: { 'source.url': { equals: parsed.url } }, limit: 1, draft: true });
    if (existing.docs[0]) {
      const old = existing.docs[0] as { id: number | string; source?: Record<string, unknown> };
      await payload.update({
        collection: 'products',
        id: old.id,
        draft: status !== 'published',
        locale: 'ro',
        data: { _status: status, featured: Boolean(e.featured), source: { ...old.source, author: old.source?.author || AUTHOR, license, licenseNotes } } as never,
      });
      skipped++;
      continue;
    }
    const doc = await payload.create({
      collection: 'products',
      draft: status !== 'published',
      locale: 'ro',
      data: {
        title: e.ro,
        slug: parsed.slug,
        category: cat.docs[0].id,
        featured: Boolean(e.featured),
        redesign: SELLABLE.includes(license) ? 'none' : 'todo',
        _status: status,
        source: { type: 'makerworld', url: parsed.url, license, commercialLicense: false, licenseNotes, author: AUTHOR },
      } as never,
    });
    await payload.update({ collection: 'products', id: doc.id, draft: status !== 'published', locale: 'en', data: { title: e.en, _status: status } as never });
    created++;
  }
}

// Modelele scoase explicit din listă (câmpul `_removed`, ex. globul Death Star) se șterg dacă există.
let removed = 0;
for (const url of Array.isArray(data._removed) ? (data._removed as unknown as string[]) : []) {
  const parsed = parseModelLink(url);
  if (!parsed) continue;
  const found = await payload.find({ collection: 'products', where: { 'source.url': { equals: parsed.url } }, limit: 10, draft: true, depth: 0 });
  for (const p of found.docs) {
    await payload.delete({ collection: 'products', id: p.id });
    removed++;
  }
}
payload.logger.info(`Modele MakerWorld: ${created} create, ${skipped} actualizate, ${removed} șterse (${publish ? 'publicate' : 'ciorne'}).`);
process.exit(0);
