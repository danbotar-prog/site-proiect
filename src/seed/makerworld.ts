/**
 * Importă modelele MakerWorld din `makerworld-start.json` ca produse-CIORNĂ, în categoriile lor.
 * Poate fi rulat de mai multe ori: modelele deja importate (după link) sunt sărite.
 * Licența pornește ca „standard MakerWorld” (nu se poate vinde) până o verifică clientul.
 *
 * Rulare: npm run seed:makerworld   (după `npm run seed`, care creează categoriile)
 */
import config from '@payload-config';
import fs from 'fs';
import path from 'path';
import { getPayload } from 'payload';
import { fileURLToPath } from 'url';
import { parseModelLink } from '../lib/modelLinks';

type Entry = { url: string; ro: string; en: string; note?: string };

const dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(dirname, 'makerworld-start.json'), 'utf8')) as Record<string, Entry[] | string>;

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
    const existing = await payload.find({ collection: 'products', where: { 'source.url': { equals: parsed.url } }, limit: 1, draft: true });
    if (existing.docs[0]) {
      skipped++;
      continue;
    }
    const doc = await payload.create({
      collection: 'products',
      draft: true,
      locale: 'ro',
      data: {
        title: e.ro,
        slug: parsed.slug,
        category: cat.docs[0].id,
        _status: 'draft',
        source: { type: 'makerworld', url: parsed.url, license: 'makerworld-standard', commercialLicense: false, licenseNotes: e.note ?? '' },
      } as never,
    });
    await payload.update({ collection: 'products', id: doc.id, draft: true, locale: 'en', data: { title: e.en } as never });
    created++;
  }
}

payload.logger.info(`Modele MakerWorld: ${created} ciorne create, ${skipped} existau deja.`);
process.exit(0);
