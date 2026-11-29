import type { CollectionConfig } from 'payload';
import { parseModelLink } from '../lib/modelLinks';

/**
 * Import în masă din linkuri (MakerWorld, Printables, Thingiverse).
 * Pentru fiecare link valid se creează un produs-ciornă în categoria aleasă, cu sursa și linkul completate.
 * Linkurile deja importate sunt sărite (fără duplicate). Licența rămâne de verificat înainte de publicare.
 */
export const ModelImports: CollectionConfig = {
  slug: 'model-imports',
  labels: { singular: { ro: 'Import din linkuri', en: 'Link import' }, plural: { ro: 'Import din linkuri', en: 'Link imports' } },
  admin: {
    group: { ro: 'Catalog', en: 'Catalog' },
    useAsTitle: 'label',
    defaultColumns: ['label', 'category', 'summary', 'createdAt'],
    description: {
      ro: 'Lipește linkurile modelelor (câte unul pe rând), alege categoria și salvează. Se creează automat produse-ciornă, pe care le completezi apoi (licență, poze, preț) și le publici.',
      en: 'Paste model links (one per line), pick a category and save. Draft products are created automatically.',
    },
  },
  fields: [
    { name: 'label', type: 'text', label: { ro: 'Denumire import (ex. „Top 10 Birou”)', en: 'Import name' } },
    { name: 'category', type: 'relationship', relationTo: 'categories', required: true, label: { ro: 'Categoria produselor', en: 'Product category' } },
    {
      name: 'links',
      type: 'textarea',
      required: true,
      label: { ro: 'Linkuri (câte unul pe rând)', en: 'Links (one per line)' },
      admin: { rows: 12, placeholder: 'https://makerworld.com/en/models/123456-nume-model' },
    },
    {
      name: 'summary',
      type: 'text',
      label: { ro: 'Rezultat', en: 'Result' },
      admin: { readOnly: true },
    },
    { name: 'report', type: 'textarea', label: { ro: 'Detalii', en: 'Details' }, admin: { readOnly: true, rows: 8 } },
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: { ro: 'Produse create', en: 'Created products' },
      admin: { readOnly: true },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        // Rulează doar când lista de linkuri e nouă sau s-a schimbat.
        if (originalDoc && originalDoc.links === data.links) return data;
        const lines = String(data.links ?? '')
          .split(/\s+/)
          .map((l) => l.trim())
          .filter(Boolean);
        const created: (string | number)[] = Array.isArray(originalDoc?.products)
          ? originalDoc.products.map((p: { id?: string | number } | string | number) => (typeof p === 'object' ? p.id! : p))
          : [];
        const report: string[] = [];
        let ok = 0;
        let skipped = 0;
        let invalid = 0;
        const seen = new Set<string>();

        for (const line of lines) {
          const parsed = parseModelLink(line);
          if (!parsed) {
            invalid++;
            report.push(`✗ Link nerecunoscut: ${line}`);
            continue;
          }
          if (seen.has(parsed.url)) continue;
          seen.add(parsed.url);
          const existing = await req.payload.find({
            collection: 'products',
            where: { or: [{ 'source.url': { equals: parsed.url } }, { slug: { equals: parsed.slug } }] },
            limit: 1,
            draft: true,
            req,
          });
          if (existing.docs.length) {
            skipped++;
            report.push(`• Există deja: ${parsed.title}`);
            continue;
          }
          const doc = await req.payload.create({
            collection: 'products',
            draft: true,
            locale: 'ro',
            req,
            data: {
              title: parsed.title,
              slug: parsed.slug,
              category: data.category,
              _status: 'draft',
              source: { type: parsed.source, url: parsed.url, license: parsed.source === 'makerworld' ? 'makerworld-standard' : 'other', commercialLicense: false },
            } as never,
          });
          created.push(doc.id);
          ok++;
          report.push(`✓ Ciornă creată: ${parsed.title}`);
        }

        data.products = created;
        data.summary = `${ok} create · ${skipped} existau deja · ${invalid} linkuri nerecunoscute`;
        data.report = report.join('\n');
        if (!data.label) data.label = `Import ${new Date().toLocaleDateString('ro-RO')}`;
        return data;
      },
    ],
  },
};
