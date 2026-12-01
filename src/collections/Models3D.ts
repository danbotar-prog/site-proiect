import { APIError, type CollectionConfig } from 'payload';

// Fișierele 3D ale produselor (STL, 3MF, OBJ). Folosite de vizualizarea 3D și de calculatorul de preț.
// Nu sunt publice: doar echipa le poate descărca.
export const Models3D: CollectionConfig = {
  slug: 'models3d',
  labels: { singular: { ro: 'Model 3D', en: '3D model' }, plural: { ro: 'Modele 3D', en: '3D models' } },
  admin: { group: { ro: 'Catalog', en: 'Catalog' } },
  access: { read: ({ req }) => Boolean(req.user) },
  fields: [{ name: 'title', type: 'text', label: { ro: 'Denumire', en: 'Title' } }],
  upload: { staticDir: process.env.UPLOADS_DIR ? `${process.env.UPLOADS_DIR}/models3d` : 'models3d' },
  hooks: {
    beforeOperation: [
      ({ req, operation }) => {
        const name = req.file?.name;
        if ((operation === 'create' || operation === 'update') && name && !/\.(stl|3mf|obj)$/i.test(name)) {
          throw new APIError('Sunt acceptate doar fișiere STL, 3MF sau OBJ.', 400, undefined, true);
        }
      },
    ],
  },
};
