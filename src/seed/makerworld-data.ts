/**
 * Completează produsele MakerWorld cu datele extrase de pe paginile modelelor (prin extensia Claude in Chrome):
 * autor, licență, statistici, timp de imprimare, greutate, dimensiuni și descriere.
 * Citește `makerworld-data.json` (lista JSON produsă de promptul din docs/PROMPT-CLAUDE-CHROME.md).
 * Descrierea în română se pune în câmpul `descriptionRo` (dacă există), cea originală în `description` (engleză).
 *
 * Rulare: npm run seed:makerworld-data
 */
import config from '@payload-config';
import fs from 'fs';
import path from 'path';
import { getPayload } from 'payload';
import { fileURLToPath } from 'url';

type Item = {
  id: string;
  author?: string;
  license?: string;
  description?: string;
  descriptionRo?: string;
  printTime?: string;
  filamentGrams?: number;
  dimensions?: string;
  likes?: number;
  downloads?: number;
};

const dirname = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(dirname, 'makerworld-data.json');
if (!fs.existsSync(file)) {
  console.error('Lipsește src/seed/makerworld-data.json');
  process.exit(1);
}
const items = JSON.parse(fs.readFileSync(file, 'utf8')) as Item[];

// „CC0”, „CC BY 4.0”, „Standard Digital File License” → valorile din admin
function mapLicense(raw = ''): string | undefined {
  const l = raw.toLowerCase();
  if (!l) return undefined;
  if (l.includes('cc0') || l.includes('public domain')) return 'cc0';
  if (l.includes('nc')) return 'cc-by-nc';
  if (l.includes('by-sa') || l.includes('by sa')) return 'cc-by-sa';
  if (l.includes('cc by') || l.includes('cc-by') || l.includes('attribution')) return 'cc-by';
  if (l.includes('standard')) return 'makerworld-standard';
  return 'other';
}

// „2h 35m”, „1 h 5 min”, „95m” → ore (zecimal)
function hours(raw = ''): number | undefined {
  const h = raw.match(/(\d+(?:[.,]\d+)?)\s*h/i)?.[1];
  const m = raw.match(/(\d+)\s*m/i)?.[1];
  if (!h && !m) return undefined;
  return Math.round(((h ? parseFloat(h.replace(',', '.')) : 0) + (m ? parseInt(m, 10) / 60 : 0)) * 100) / 100;
}

// Text simplu → conținut pentru editorul de descriere (paragrafe)
function richText(text: string) {
  return {
    root: {
      type: 'root', version: 1, direction: 'ltr', format: '', indent: 0,
      children: text.split(/\n{2,}|\r?\n/).filter((t) => t.trim()).map((t) => ({
        type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, textFormat: 0,
        children: [{ type: 'text', version: 1, text: t.trim(), format: 0, detail: 0, mode: 'normal', style: '' }],
      })),
    },
  };
}

const payload = await getPayload({ config });
let updated = 0;
const missing: string[] = [];
const unpublished: string[] = [];

for (const it of items) {
  const found = await payload.find({ collection: 'products', where: { 'source.url': { contains: `/models/${it.id}-` } }, draft: true, depth: 0, limit: 1 });
  const p = found.docs[0] as unknown as { id: number | string; _status?: string; source?: Record<string, unknown> } | undefined;
  if (!p) {
    missing.push(it.id);
    continue;
  }
  const draft = p._status !== 'published';
  const license = mapLicense(it.license);
  const data = {
      ...(it.descriptionRo ? { description: richText(it.descriptionRo) } : {}),
      ...(hours(it.printTime) ? { printHours: hours(it.printTime) } : {}),
      ...(it.filamentGrams ? { weightGrams: it.filamentGrams } : {}),
      ...(it.dimensions ? { dimensions: it.dimensions } : {}),
      source: {
        ...p.source,
        ...(it.author ? { author: it.author } : {}),
        ...(license ? { license } : {}),
        ...(it.likes ? { likes: it.likes } : {}),
        ...(it.downloads ? { downloads: it.downloads } : {}),
        ...(it.license ? { licenseNotes: `Licență verificată pe pagina modelului (prin extensia Claude in Chrome): ${it.license}.` } : {}),
      },
  };
  try {
    await payload.update({ collection: 'products', id: p.id, draft, locale: 'ro', data: data as never });
  } catch {
    // Licența nu permite vânzarea: produsul trece în ciornă (nu mai apare pe site).
    await payload.update({ collection: 'products', id: p.id, draft: true, locale: 'ro', data: { ...data, _status: 'draft' } as never });
    unpublished.push(it.id);
  }
  if (it.description) {
    await payload.update({ collection: 'products', id: p.id, draft, locale: 'en', data: { description: richText(it.description) } as never });
  }
  updated++;
}

payload.logger.info(`Date MakerWorld: ${updated} produse actualizate${missing.length ? `, negăsite: ${missing.join(', ')}` : ''}${unpublished.length ? `, trecute în ciornă (licența nu permite vânzarea): ${unpublished.join(', ')}` : ''}.`);
process.exit(0);
