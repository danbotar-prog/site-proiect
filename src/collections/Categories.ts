import type { CollectionConfig } from 'payload';

// Categoriile catalogului (vezi docs/CATALOG.md). O categorie cu „Categorie părinte” este subcategorie.
export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: { ro: 'Categorie', en: 'Category' }, plural: { ro: 'Categorii', en: 'Categories' } },
  admin: {
    group: { ro: 'Catalog', en: 'Catalog' },
    useAsTitle: 'name',
    defaultColumns: ['name', 'parent', 'order'],
  },
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true, label: { ro: 'Nume', en: 'Name' } },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: { ro: 'Adresă (slug)', en: 'Slug' },
      admin: { description: { ro: 'Apare în link: /catalog/slug. Doar litere mici, cifre și cratime.', en: 'Used in the URL.' } },
    },
    { name: 'description', type: 'textarea', localized: true, label: { ro: 'Descriere scurtă', en: 'Short description' } },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      label: { ro: 'Categorie părinte', en: 'Parent category' },
      admin: { description: { ro: 'Lasă gol pentru categoriile principale.', en: 'Leave empty for top-level categories.' } },
    },
    {
      name: 'icon',
      type: 'select',
      label: { ro: 'Iconiță', en: 'Icon' },
      options: ['gear', 'car', 'home', 'vase', 'grid', 'wrench', 'chip', 'dice', 'gift', 'cube'].map((v) => ({ label: v, value: v })),
      admin: { position: 'sidebar' },
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: { ro: 'Imagine', en: 'Image' } },
    { name: 'order', type: 'number', defaultValue: 0, label: { ro: 'Ordine', en: 'Order' }, admin: { position: 'sidebar' } },
  ],
};
