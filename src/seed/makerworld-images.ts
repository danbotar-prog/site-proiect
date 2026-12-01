/**
 * MOD TEST: descarcă pozele modelelor (linkuri adunate cu extensia Claude in Chrome, în `makerworld-images.json`,
 * format { "numărModel": ["https://…jpg", …] }) și le pune în galeria produselor care nu au încă poze.
 * Rulează la pornirea serverului doar cu TEST_MODE=1; produsele care au deja poze sunt sărite.
 * Pozele sunt marcate „preluate” (ownPhoto = false) și se înlocuiesc înainte de lansare.
 */
import config from '@payload-config';
import fs from 'fs';
import path from 'path';
import { getPayload } from 'payload';
import { fileURLToPath } from 'url';

if (process.env.TEST_MODE !== '1') process.exit(0);
const dirname = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(dirname, 'makerworld-images.json');
if (!fs.existsSync(file)) process.exit(0);
const map = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, string[]>;

function sniff(b: Buffer): string | null {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 4).toString('ascii') === 'GIF8') return 'image/gif';
  if (b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  return null;
}

const payload = await getPayload({ config });
let added = 0;
let products = 0;
const failed: string[] = [];

for (const [id, urls] of Object.entries(map)) {
  const found = await payload.find({ collection: 'products', where: { 'source.url': { contains: `/models/${id}-` } }, draft: true, depth: 0, limit: 1 });
  const p = found.docs[0] as unknown as { id: number | string; title: string; _status?: string; gallery?: unknown[] } | undefined;
  if (!p || (p.gallery && p.gallery.length)) continue;
  const ids: (number | string)[] = [];
  for (const [i, url] of urls.slice(0, 4).entries()) {
    if (!/^https:\/\//.test(url)) continue;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Tekton3D test import)' } });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = Buffer.from(await res.arrayBuffer());
      // Unele poze vin cu tipul „application/octet-stream”: tipul se recunoaște din primii octeți.
      const header = res.headers.get('content-type') || '';
      const type = header.startsWith('image/') ? header : sniff(data);
      if (!type) throw new Error(`tip necunoscut (${header})`);
      const sub = type.split(';')[0].split('/')[1] || 'jpg';
      const ext = sub === 'jpeg' ? 'jpg' : sub === 'svg+xml' ? 'svg' : sub;
      const media = await payload.create({
        collection: 'media',
        data: { alt: p.title, ownPhoto: false } as never,
        // Numele nu începe cu numărul modelului, ca să nu se declanșeze și potrivirea automată după nume.
        file: { data, mimetype: type.split(';')[0], name: `mw-test-${id}-${i + 1}.${ext}`, size: data.length },
      });
      ids.push(media.id);
    } catch (e) {
      failed.push(`${id}: ${(e as Error).message}`);
    }
  }
  if (ids.length) {
    await payload.update({ collection: 'products', id: p.id, data: { gallery: ids } as never, draft: p._status !== 'published' });
    added += ids.length;
    products++;
  }
}
payload.logger.info(`Poze de test: ${added} poze adăugate la ${products} produse${failed.length ? `; eșuate: ${failed.slice(0, 5).join(' | ')}` : ''}.`);
process.exit(0);
