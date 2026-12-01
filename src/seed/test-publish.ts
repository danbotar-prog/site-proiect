/**
 * MOD TEST (TEST_MODE=1): publică o singură dată toate produsele preluate (MakerWorld etc.) care sunt ciorne,
 * ca site-ul de test să arate complet. Un fișier-marcaj (`.test-published` în UPLOADS_DIR sau în proiect)
 * împiedică republicarea la pornirile următoare, ca să nu se anuleze ce schimbă clientul din admin.
 * Înainte de lansare: TEST_MODE se scoate și se rulează `npm run launch:unpublish`.
 */
import config from '@payload-config';
import fs from 'fs';
import path from 'path';
import { getPayload } from 'payload';

if (process.env.TEST_MODE !== '1') process.exit(0);
const marker = path.join(process.env.UPLOADS_DIR || process.cwd(), '.test-published');
if (fs.existsSync(marker) && process.env.FORCE !== '1') {
  console.log('Mod test: produsele au fost deja publicate o dată; nu se face nimic.');
  process.exit(0);
}
const payload = await getPayload({ config });
const res = await payload.find({ collection: 'products', where: { 'source.type': { not_equals: 'tekton' } }, draft: true, depth: 0, limit: 2000 });
let n = 0;
for (const p of res.docs as unknown as { id: number | string; _status?: string }[]) {
  if (p._status === 'published') continue;
  await payload.update({ collection: 'products', id: p.id, data: { _status: 'published' } as never });
  n++;
}
fs.mkdirSync(path.dirname(marker), { recursive: true });
fs.writeFileSync(marker, new Date().toISOString());
payload.logger.info(`Mod test: ${n} produse publicate.`);
process.exit(0);
