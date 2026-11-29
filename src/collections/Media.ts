import type { CollectionConfig } from 'payload';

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
  upload: {
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
    imageSizes: [
      { name: 'thumb', width: 400, height: 400, position: 'centre' },
      { name: 'card', width: 800, height: 800, position: 'centre' },
      { name: 'large', width: 1600 },
    ],
    adminThumbnail: 'thumb',
  },
};
