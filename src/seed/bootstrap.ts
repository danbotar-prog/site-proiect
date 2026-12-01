/**
 * Prima pornire pe un server nou (ex. Railway): dacă baza de date nu are încă nicio categorie,
 * încarcă categoriile, setările de preț și modelele MakerWorld (cu datele lor).
 * La pornirile următoare nu face nimic, ca să nu suprascrie modificările făcute din admin.
 *
 * Rulare: npm run bootstrap
 */
import config from '@payload-config';
import { execSync } from 'child_process';
import { getPayload } from 'payload';

const payload = await getPayload({ config });
const { totalDocs } = await payload.count({ collection: 'categories' });
if (totalDocs > 0) {
  payload.logger.info(`Baza de date are deja ${totalDocs} categorii: nu se încarcă nimic.`);
  process.exit(0);
}
payload.logger.info('Bază de date goală: se încarcă datele inițiale…');
const run = (cmd: string, env: Record<string, string> = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });
run('npx payload run src/seed/run.ts');
run('npx payload run src/seed/makerworld.ts', { PUBLISH: '1' });
run('npx payload run src/seed/makerworld-data.ts');
payload.logger.info('Datele inițiale au fost încărcate.');
process.exit(0);
