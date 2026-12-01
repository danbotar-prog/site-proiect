import type { GlobalConfig } from 'payload';

/**
 * Setările de preț (admin → Setări → Setări preț).
 * Preț produs = (grame × preț filament/g + ore × tarif orar) × (1 + profit) × (1 + TVA), rotunjit în sus la leu,
 * cel puțin „Preț minim”. Se aplică produselor care au bifat „Preț calculat automat”.
 * La salvarea setărilor, toate aceste produse se recalculează.
 */
export const PricingSettings: GlobalConfig = {
  slug: 'pricing-settings',
  label: { ro: 'Setări preț', en: 'Pricing settings' },
  admin: { group: { ro: 'Setări', en: 'Settings' } },
  access: { read: () => true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'filamentPerKg', type: 'number', required: true, defaultValue: 200, min: 0, label: { ro: 'Preț filament (lei/kg)', en: 'Filament price (RON/kg)' } },
        { name: 'hourRate', type: 'number', required: true, defaultValue: 10, min: 0, label: { ro: 'Tarif imprimare (lei/oră)', en: 'Print rate (RON/hour)' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'marginPercent', type: 'number', required: true, defaultValue: 15, min: 0, label: { ro: 'Profit (%)', en: 'Margin (%)' } },
        { name: 'vatPercent', type: 'number', required: true, defaultValue: 21, min: 0, label: { ro: 'TVA (%)', en: 'VAT (%)' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'extraPerProduct', type: 'number', defaultValue: 0, min: 0, label: { ro: 'Cost fix pe produs (lei, fără TVA)', en: 'Fixed cost per product' }, admin: { description: { ro: 'Opțional: ambalaj, curățare, verificare.', en: 'Optional: packaging, cleaning.' } } },
        { name: 'minPrice', type: 'number', defaultValue: 25, min: 0, label: { ro: 'Preț minim (lei, cu TVA)', en: 'Minimum price' } },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ req }) => {
        // Recalculează toate produsele cu preț automat (hook-ul produsului face calculul).
        const res = await req.payload.find({ collection: 'products', where: { autoPrice: { not_equals: false } }, draft: true, depth: 0, limit: 2000, req });
        for (const p of res.docs as unknown as { id: number | string; _status?: string }[]) {
          await req.payload.update({ collection: 'products', id: p.id, data: {} as never, draft: p._status !== 'published', req });
        }
        req.payload.logger.info(`Prețuri recalculate: ${res.docs.length} produse.`);
      },
    ],
  },
};

export type Pricing = { filamentPerKg: number; hourRate: number; marginPercent: number; vatPercent: number; extraPerProduct?: number | null; minPrice?: number | null };

export function computePrice(p: Pricing, grams: number, hours: number) {
  const cost = grams * (p.filamentPerKg / 1000) + hours * p.hourRate + (p.extraPerProduct ?? 0);
  const price = Math.ceil(cost * (1 + p.marginPercent / 100) * (1 + p.vatPercent / 100));
  return Math.max(price, p.minPrice ?? 0);
}
