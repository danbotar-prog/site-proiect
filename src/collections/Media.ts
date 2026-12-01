import type { CollectionConfig } from 'payload';

// Numele fișierului începe cu numărul modelului: „3328998.jpg”, „3328998-2.jpg”, „3328998_dragon.png”.
const MODEL_ID = /^(\d{4,})(?:[-_ ]|\.|$)/;

// Poze și clipuri pentru produse și categorii. Imaginile se redimensionează automat.
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: { ro: 'Fișier media', en: 'Media file' }, plural: { ro: 'Poze și clipuri', en: 'Photos & videos' } },
  admin: { group: { ro: 'Catalog', en: 'Catalog' } },
  access: { read: () => true },
  fields: [
    { name: 'alt', type: 'text', required: true, localized: true, label: { ro: 'Descriere imagine (pentru accesibilitate și SEO)', en: 'Alt text' } },
    {
      name: 'ownPhoto',
      type: 'checkbox',
      defaultValue: true,
      label: { ro: 'Poză proprie Tekton 3D', en: 'Own Tekton 3D photo' },
      admin: { description: { ro: 'Debifează dacă poza e preluată de la autorul modelului. Pozele preluate se înlocuiesc cu poze proprii înainte de lansare.', en: 'Untick for photos taken from the model author.' } },
    },
  ],
  hooks: {
    // Potrivire automată: o poză al cărei nume începe cu numărul unui model MakerWorld / Printables / Thingiverse
    // se adaugă la galeria produsului respectiv (dacă există și nu o are deja).
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create' || !doc.filename) return doc;
        const id = String(doc.filename).match(MODEL_ID)?.[1];
        if (!id) return doc;
        const found = await req.payload.find({
          collection: 'products',
          where: { or: [{ 'source.url': { contains: `/models/${id}-` } }, { 'source.url': { contains: `/model/${id}-` } }, { 'source.url': { contains: `thing:${id}` } }] },
          draft: true,
          depth: 0,
          limit: 1,
          req,
        });
        const product = found.docs[0] as unknown as { id: number | string; _status?: string; gallery?: (number | string | { id: number | string })[] } | undefined;
        if (!product) return doc;
        const gallery = (product.gallery ?? []).map((g) => (typeof g === 'object' ? g.id : g));
        if (gallery.includes(doc.id)) return doc;
        await req.payload.update({
          collection: 'products',
          id: product.id,
          data: { gallery: [...gallery, doc.id] } as never,
          draft: product._status !== 'published',
          req,
        });
        req.payload.logger.info(`Poza ${doc.filename} a fost atașată produsului ${product.id}.`);
        return doc;
      },
    ],
  },
  upload: {
    // Pe Railway, UPLOADS_DIR indică volumul permanent (ex. /app/uploads); local: ./media
    staticDir: process.env.UPLOADS_DIR ? `${process.env.UPLOADS_DIR}/media` : 'media',
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
    imageSizes: [
      { name: 'thumb', width: 400, height: 400, position: 'centre' },
      { name: 'card', width: 800, height: 800, position: 'centre' },
      { name: 'large', width: 1600 },
    ],
    adminThumbnail: 'thumb',
  },
};
