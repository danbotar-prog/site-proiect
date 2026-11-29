import type { CollectionConfig } from 'payload';

// Conturile echipei Tekton 3D care intră în panoul de administrare (nu clienții magazinului).
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { ro: 'Utilizator', en: 'User' }, plural: { ro: 'Echipa', en: 'Team' } },
  admin: { useAsTitle: 'email', group: { ro: 'Setări', en: 'Settings' } },
  auth: true,
  fields: [
    { name: 'name', type: 'text', label: { ro: 'Nume', en: 'Name' } },
    {
      name: 'role',
      type: 'select',
      label: { ro: 'Rol', en: 'Role' },
      defaultValue: 'admin',
      options: [
        { label: { ro: 'Administrator', en: 'Administrator' }, value: 'admin' },
        { label: { ro: 'Editor catalog', en: 'Catalog editor' }, value: 'editor' },
      ],
    },
  ],
};
