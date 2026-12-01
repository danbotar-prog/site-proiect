/**
 * Populează baza de date cu categoriile din docs/CATALOG.md. Poate fi rulat de mai multe ori:
 * categoriile existente (după slug) sunt actualizate, nu duplicate.
 *
 * Rulare: npm run seed
 */
import config from '@payload-config';
import { getPayload } from 'payload';

type Cat = { slug: string; icon: string; ro: string; en: string; descRo: string; descEn: string; subs: [string, string, string][] };

const CATEGORIES: Cat[] = [
  {
    slug: 'piese-tehnice', icon: 'gear', ro: 'Piese tehnice & de schimb', en: 'Technical & spare parts',
    descRo: 'Clipsuri, butoane, roți dințate, carcase', descEn: 'Clips, knobs, gears, enclosures',
    subs: [
      ['piese-electrocasnice', 'Piese de schimb electrocasnice', 'Appliance spare parts'],
      ['clipsuri-capace', 'Clipsuri & capace', 'Clips & covers'],
      ['butoane-manere', 'Butoane & mânere', 'Knobs & handles'],
      ['roti-dintate', 'Roți dințate & mecanisme', 'Gears & mechanisms'],
      ['adaptoare', 'Adaptoare & racorduri', 'Adapters & fittings'],
      ['carcase-electronica', 'Carcase pentru electronică', 'Electronics enclosures'],
    ],
  },
  {
    slug: 'auto-moto', icon: 'car', ro: 'Auto & moto', en: 'Car & moto',
    descRo: 'Suporturi telefon, organizare, piese interior', descEn: 'Phone mounts, organizers, interior parts',
    subs: [
      ['suporturi-telefon-auto', 'Suporturi telefon', 'Phone mounts'],
      ['organizare-habitaclu', 'Organizare habitaclu', 'Interior organizing'],
      ['piese-interior', 'Clipsuri & piese interior', 'Interior clips & parts'],
      ['moto-bicicleta', 'Accesorii moto & bicicletă', 'Moto & bike accessories'],
    ],
  },
  {
    slug: 'casa-bucatarie', icon: 'home', ro: 'Casă & bucătărie', en: 'Home & kitchen',
    descRo: 'Organizare, baie, depozitare, grădină', descEn: 'Organizing, bathroom, storage, garden',
    subs: [
      ['organizare-bucatarie', 'Organizare bucătărie', 'Kitchen organizing'],
      ['baie', 'Baie', 'Bathroom'],
      ['depozitare', 'Depozitare', 'Storage'],
      ['gradina', 'Grădină & exterior', 'Garden & outdoor'],
      ['animale', 'Animale de companie', 'Pets'],
    ],
  },
  {
    slug: 'decor-arta', icon: 'vase', ro: 'Decor & artă', en: 'Decor & art',
    descRo: 'Vaze, lămpi, decor de perete, sculpturi', descEn: 'Vases, lamps, wall decor, sculptures',
    subs: [
      ['vaze-ghivece', 'Vaze & ghivece', 'Vases & planters'],
      ['lampi', 'Lămpi & abajururi', 'Lamps & shades'],
      ['decor-perete', 'Decor de perete', 'Wall decor'],
      ['sculpturi', 'Sculpturi', 'Sculptures'],
      ['decor-sezon', 'Decor de sezon', 'Seasonal decor'],
    ],
  },
  {
    slug: 'birou-gadgeturi', icon: 'grid', ro: 'Birou & gadgeturi', en: 'Desk & gadgets',
    descRo: 'Organizatoare, suporturi, setup și gaming', descEn: 'Organizers, stands, setup and gaming',
    subs: [
      ['suporturi-telefon-tableta', 'Suporturi telefon & tabletă', 'Phone & tablet stands'],
      ['organizatoare-birou', 'Organizatoare de birou', 'Desk organizers'],
      ['management-cabluri', 'Management cabluri', 'Cable management'],
      ['setup-gaming', 'Accesorii setup & gaming', 'Setup & gaming accessories'],
      ['suporturi-casti', 'Suporturi căști & controllere', 'Headphone & controller stands'],
    ],
  },
  {
    slug: 'unelte-atelier', icon: 'wrench', ro: 'Unelte & atelier', en: 'Tools & workshop',
    descRo: 'Organizare scule, jig-uri, unelte de măsură', descEn: 'Tool storage, jigs, measuring tools',
    subs: [
      ['organizare-scule', 'Organizare scule', 'Tool storage'],
      ['jiguri', 'Suporturi & jig-uri', 'Holders & jigs'],
      ['unelte-masura', 'Unelte de măsură', 'Measuring tools'],
      ['accesorii-imprimante', 'Accesorii pentru imprimante 3D', '3D printer accessories'],
    ],
  },
  {
    slug: 'hobby-diy', icon: 'chip', ro: 'Hobby, DIY & educație', en: 'Hobby, DIY & education',
    descRo: 'Carcase electronice, RC, drone, robotică', descEn: 'Electronics enclosures, RC, drones, robotics',
    subs: [
      ['electronica', 'Electronică (Raspberry Pi, Arduino)', 'Electronics (Raspberry Pi, Arduino)'],
      ['rc-drone', 'RC & drone', 'RC & drones'],
      ['robotica', 'Robotică', 'Robotics'],
      ['educational', 'Modele educaționale', 'Educational models'],
    ],
  },
  {
    slug: 'jocuri-miniaturi', icon: 'dice', ro: 'Jocuri, miniaturi & cosplay', en: 'Games, miniatures & cosplay',
    descRo: 'Board games, figurine, puzzle, recuzită', descEn: 'Board games, figurines, puzzles, props',
    subs: [
      ['jocuri-societate', 'Jocuri de societate & organizatoare', 'Board games & inserts'],
      ['puzzle-fidget', 'Puzzle & fidget', 'Puzzles & fidgets'],
      ['figurine', 'Figurine & miniaturi', 'Figurines & miniatures'],
      ['jucarii-articulate', 'Jucării articulate', 'Articulated toys'],
      ['cosplay', 'Cosplay & recuzită', 'Cosplay & props'],
    ],
  },
  {
    slug: 'personalizate', icon: 'gift', ro: 'Cadouri & personalizate', en: 'Gifts & custom',
    descRo: 'Nume 3D, logo-uri, brelocuri, trofee', descEn: '3D names, logos, keychains, trophies',
    subs: [
      ['nume-litere', 'Nume & litere 3D', '3D names & letters'],
      ['logo-firme', 'Logo-uri & firme', 'Logos & businesses'],
      ['brelocuri', 'Brelocuri', 'Keychains'],
      ['trofee', 'Trofee & plachete', 'Trophies & plaques'],
      ['bijuterii', 'Accesorii & bijuterii', 'Accessories & jewelry'],
      ['lithophane', 'Lithophane (fotografii 3D)', 'Lithophanes'],
    ],
  },
];

async function upsert(payload: Awaited<ReturnType<typeof getPayload>>, slug: string, ro: Record<string, unknown>, en: Record<string, unknown>) {
  const found = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, locale: 'ro' });
  const doc = found.docs[0]
    ? await payload.update({ collection: 'categories', id: found.docs[0].id, data: { ...ro, slug } as never, locale: 'ro' })
    : await payload.create({ collection: 'categories', data: { ...ro, slug } as never, locale: 'ro' });
  await payload.update({ collection: 'categories', id: doc.id, data: en as never, locale: 'en' });
  return doc.id;
}

const payload = await getPayload({ config });
let count = 0;
for (const [i, c] of CATEGORIES.entries()) {
  const id = await upsert(payload, c.slug, { name: c.ro, description: c.descRo, icon: c.icon, order: i + 1, parent: null }, { name: c.en, description: c.descEn });
  count++;
  for (const [j, [slug, nameRo, nameEn]] of c.subs.entries()) {
    await upsert(payload, slug, { name: nameRo, parent: id, order: j + 1 }, { name: nameEn });
    count++;
  }
}
payload.logger.info(`Categorii sincronizate: ${count}`);

// Setările de preț stabilite de client (2026-12-01). Se scriu doar dacă nu au fost salvate încă din admin.
const pricing = (await payload.findGlobal({ slug: 'pricing-settings' })) as { updatedAt?: string | null };
if (!pricing?.updatedAt) {
  await payload.updateGlobal({ slug: 'pricing-settings', data: { filamentPerKg: 200, hourRate: 10, marginPercent: 15, vatPercent: 21, extraPerProduct: 0, minPrice: 25 } as never });
  payload.logger.info('Setări preț: 200 lei/kg, 10 lei/oră, profit 15%, TVA 21%, preț minim 25 lei.');
}
process.exit(0);
