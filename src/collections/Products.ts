import { APIError, type CollectionConfig } from 'payload';
import { computePrice, type Pricing } from '../globals/PricingSettings';

// Licențele care permit vânzarea pieselor imprimate fără acord separat de la autor.
export const COMMERCIAL_LICENSES = ['cc0', 'cc-by', 'cc-by-sa'];

/**
 * Produsele magazinului. Se salvează ca ciornă și se publică manual.
 * Un produs după un model preluat (MakerWorld, Printables…) se poate publica DOAR dacă licența permite
 * vânzarea sau dacă s-a bifat că există licență comercială de la autor (vezi AGENTS.md, regula 7).
 */
export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: { ro: 'Produs', en: 'Product' }, plural: { ro: 'Produse', en: 'Products' } },
  admin: {
    group: { ro: 'Catalog', en: 'Catalog' },
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'licenseStatus', 'redesign', 'price', '_status'],
    listSearchableFields: ['title', 'sku'],
  },
  versions: { drafts: true },
  access: {
    // Vizitatorii văd doar produsele publicate; echipa vede și ciornele.
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { ro: 'Produs', en: 'Product' },
          fields: [
            { name: 'title', type: 'text', required: true, localized: true, label: { ro: 'Nume produs', en: 'Product name' } },
            { name: 'summary', type: 'textarea', localized: true, label: { ro: 'Descriere scurtă (apare în catalog)', en: 'Short description' } },
            { name: 'description', type: 'richText', localized: true, label: { ro: 'Descriere completă', en: 'Full description' } },
            {
              name: 'gallery',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              label: { ro: 'Poze și clipuri', en: 'Photos & videos' },
              admin: { description: { ro: 'Primul fișier e imaginea principală. Poți trage mai multe fișiere deodată.', en: 'The first file is the main image.' } },
            },
            { name: 'model3d', type: 'upload', relationTo: 'models3d', label: { ro: 'Fișier 3D (STL / 3MF / OBJ)', en: '3D file' } },
          ],
        },
        {
          label: { ro: 'Preț și variante', en: 'Price & variants' },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'price',
                  type: 'number',
                  min: 0,
                  label: { ro: 'Preț (lei, cu TVA)', en: 'Price (RON, incl. VAT)' },
                  admin: { description: { ro: 'Cu „Preț calculat automat” bifat, se calculează din greutate și timp (Setări → Setări preț).', en: 'Computed automatically when “Automatic price” is on.' } },
                },
                { name: 'salePrice', type: 'number', min: 0, label: { ro: 'Preț redus (opțional)', en: 'Sale price' } },
              ],
            },
            {
              name: 'autoPrice',
              type: 'checkbox',
              defaultValue: true,
              label: { ro: 'Preț calculat automat din greutate și timpul de imprimare', en: 'Automatic price from weight and print time' },
            },
            {
              name: 'materials',
              type: 'select',
              hasMany: true,
              label: { ro: 'Materiale disponibile', en: 'Available materials' },
              options: ['PLA', 'PLA Silk', 'PETG', 'ABS', 'ASA', 'TPU'].map((v) => ({ label: v, value: v })),
            },
            { name: 'colors', type: 'text', label: { ro: 'Culori disponibile (separate prin virgulă)', en: 'Colors (comma separated)' } },
            {
              type: 'row',
              fields: [
                { name: 'weightGrams', type: 'number', label: { ro: 'Greutate (g)', en: 'Weight (g)' } },
                { name: 'printHours', type: 'number', label: { ro: 'Timp de imprimare (ore)', en: 'Print time (h)' } },
                { name: 'productionDays', type: 'number', defaultValue: 3, label: { ro: 'Termen de producție (zile)', en: 'Lead time (days)' } },
              ],
            },
            { name: 'dimensions', type: 'text', label: { ro: 'Dimensiuni (ex. 84 × 42 × 36 mm)', en: 'Dimensions' } },
          ],
        },
        {
          label: { ro: 'Sursă și licență', en: 'Source & license' },
          fields: [
            {
              name: 'source',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'type',
                  type: 'select',
                  required: true,
                  defaultValue: 'tekton',
                  label: { ro: 'Proveniența modelului', en: 'Model source' },
                  options: [
                    { label: { ro: 'Design Tekton 3D (propriu)', en: 'Tekton 3D design (own)' }, value: 'tekton' },
                    { label: 'MakerWorld', value: 'makerworld' },
                    { label: 'Printables', value: 'printables' },
                    { label: 'Thingiverse', value: 'thingiverse' },
                    { label: { ro: 'Alt site', en: 'Other site' }, value: 'other' },
                  ],
                },
                { name: 'url', type: 'text', label: { ro: 'Link către model', en: 'Model link' }, admin: { condition: (_, s) => s?.type !== 'tekton' } },
                { name: 'author', type: 'text', label: { ro: 'Autorul modelului', en: 'Model author' }, admin: { condition: (_, s) => s?.type !== 'tekton' } },
                {
                  name: 'license',
                  type: 'select',
                  label: { ro: 'Licența modelului', en: 'Model license' },
                  admin: { condition: (_, s) => s?.type !== 'tekton' },
                  options: [
                    { label: { ro: 'CC0 (domeniu public) · se poate vinde', en: 'CC0 · can be sold' }, value: 'cc0' },
                    { label: { ro: 'CC BY · se poate vinde, cu mențiunea autorului', en: 'CC BY · can be sold with credit' }, value: 'cc-by' },
                    { label: { ro: 'CC BY-SA · se poate vinde, cu mențiunea autorului', en: 'CC BY-SA · can be sold with credit' }, value: 'cc-by-sa' },
                    { label: { ro: 'CC BY-NC / NC-SA · NU se poate vinde', en: 'CC BY-NC · not for sale' }, value: 'cc-by-nc' },
                    { label: { ro: 'Licența standard MakerWorld · NU se poate vinde', en: 'MakerWorld standard · not for sale' }, value: 'makerworld-standard' },
                    { label: { ro: 'Altă licență / necunoscută', en: 'Other / unknown' }, value: 'other' },
                  ],
                },
                {
                  name: 'commercialLicense',
                  type: 'checkbox',
                  label: { ro: 'Am licență comercială de la autor (cumpărată sau acord scris)', en: 'I hold a commercial license from the author' },
                  admin: { condition: (_, s) => s?.type !== 'tekton' },
                },
                { name: 'licenseNotes', type: 'textarea', label: { ro: 'Note licență (dovadă, dată, preț)', en: 'License notes' }, admin: { condition: (_, s) => s?.type !== 'tekton' } },
                {
                  type: 'row',
                  admin: { condition: (_, s) => s?.type !== 'tekton' },
                  fields: [
                    { name: 'likes', type: 'number', label: { ro: 'Aprecieri pe site-ul sursă', en: 'Likes at source' } },
                    { name: 'downloads', type: 'number', label: { ro: 'Descărcări pe site-ul sursă', en: 'Downloads at source' } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    // Bara laterală
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: { ro: 'Adresă (slug)', en: 'Slug' },
      admin: { position: 'sidebar', description: { ro: 'Apare în link: /produs/slug', en: 'Used in the URL' } },
    },
    { name: 'category', type: 'relationship', relationTo: 'categories', required: true, label: { ro: 'Categorie', en: 'Category' }, admin: { position: 'sidebar' } },
    { name: 'sku', type: 'text', label: { ro: 'Cod produs (SKU)', en: 'SKU' }, admin: { position: 'sidebar' } },
    {
      name: 'redesign',
      type: 'select',
      defaultValue: 'none',
      label: { ro: 'Redesign Tekton', en: 'Tekton redesign' },
      admin: {
        position: 'sidebar',
        description: {
          ro: '„Gata” = modelul a fost desenat de la zero de Tekton 3D (nu editat din fișierul autorului). Produsul devine design propriu și se poate publica; linkul spre modelul original rămâne doar intern.',
          en: '"Done" = redrawn from scratch by Tekton 3D; becomes an own design.',
        },
      },
      options: [
        { label: { ro: 'Nu (model preluat)', en: 'No (third-party model)' }, value: 'none' },
        { label: { ro: 'De refăcut', en: 'To redesign' }, value: 'todo' },
        { label: { ro: 'În lucru', en: 'In progress' }, value: 'wip' },
        { label: { ro: 'Gata · design propriu', en: 'Done · own design' }, value: 'done' },
      ],
    },
    {
      name: 'licenseStatus',
      type: 'select',
      label: { ro: 'Licență', en: 'License' },
      admin: { position: 'sidebar', readOnly: true, description: { ro: 'Se calculează automat din tabul „Sursă și licență”.', en: 'Computed automatically.' } },
      options: [
        { label: { ro: 'Design propriu', en: 'Own design' }, value: 'own' },
        { label: { ro: 'OK pentru vânzare', en: 'OK to sell' }, value: 'ok' },
        { label: { ro: 'Lipsește licența comercială', en: 'Commercial license missing' }, value: 'missing' },
        { label: { ro: 'Redesign în lucru', en: 'Redesign in progress' }, value: 'redesign' },
      ],
    },
    { name: 'featured', type: 'checkbox', label: { ro: 'Recomandat pe prima pagină', en: 'Featured on homepage' }, admin: { position: 'sidebar' } },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        // Preț automat: (grame × lei/g + ore × tarif) × profit × TVA, din Setări preț.
        if (data.autoPrice !== false && Number(data.weightGrams) > 0 && Number(data.printHours) > 0) {
          const settings = (await req.payload.findGlobal({ slug: 'pricing-settings', req })) as unknown as Pricing;
          if (settings?.filamentPerKg != null && settings?.hourRate != null) {
            data.price = computePrice(settings, Number(data.weightGrams), Number(data.printHours));
          }
        }
        const src = data.source ?? {};
        // Un redesign terminat (desenat de la zero de Tekton 3D) e design propriu.
        const own = !src.type || src.type === 'tekton' || data.redesign === 'done';
        const sellable = COMMERCIAL_LICENSES.includes(src.license) || src.commercialLicense === true;
        data.licenseStatus = own ? 'own' : sellable ? 'ok' : data.redesign === 'todo' || data.redesign === 'wip' ? 'redesign' : 'missing';
        // În modul test (TEST_MODE=1, site protejat cu parolă) se pot publica și modelele preluate, ca exemple.
        if (data._status === 'published' && !own && process.env.TEST_MODE !== '1') {
          const allowed = COMMERCIAL_LICENSES.includes(src.license) || src.commercialLicense === true;
          if (!allowed) {
            throw new APIError(
              'Produsul nu poate fi publicat: licența modelului nu permite vânzarea. Variante: (1) terminați redesignul propriu și alegeți „Redesign Tekton: Gata”, (2) cumpărați licența comercială și bifați căsuța din tabul „Sursă și licență”, sau (3) salvați produsul ca ciornă.',
              400,
              undefined,
              true,
            );
          }
          if (!src.url || !src.author) {
            throw new APIError('Completează linkul și autorul modelului înainte de publicare.', 400, undefined, true);
          }
        }
        return data;
      },
    ],
  },
};
