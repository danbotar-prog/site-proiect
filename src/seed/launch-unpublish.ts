/**
 * LANSARE: trece în ciornă toate produsele care nu se pot vinde (licență fără drept de vânzare și fără
 * redesign propriu terminat). Se rulează după ce TEST_MODE a fost scos.
 *
 * Rulare: npm run launch:unpublish
 */
import config from '@payload-config';
import { getPayload } from 'payload';

const payload = await getPayload({ config });
const res = await payload.find({ collection: 'products', where: { and: [{ _status: { equals: 'published' } }, { licenseStatus: { in: ['missing', 'redesign'] } }] }, depth: 0, limit: 2000 });
for (const p of res.docs) await payload.update({ collection: 'products', id: p.id, data: { _status: 'draft' } as never });
payload.logger.info(`Lansare: ${res.docs.length} produse fără drept de vânzare au fost trecute în ciornă.`);
process.exit(0);
