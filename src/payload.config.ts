import { postgresAdapter } from '@payloadcms/db-postgres';
import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { en } from '@payloadcms/translations/languages/en';
import { ro } from '@payloadcms/translations/languages/ro';
import path from 'path';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { Categories } from './collections/Categories';
import { Media } from './collections/Media';
import { ModelImports } from './collections/ModelImports';
import { Models3D } from './collections/Models3D';
import { Products } from './collections/Products';
import { Users } from './collections/Users';
import { PricingSettings } from './globals/PricingSettings';
import { migrations } from './migrations';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// Local: SQLite (fișierul tekton.db). În producție: PostgreSQL, prin DATABASE_URL=postgres://…
const databaseUrl = process.env.DATABASE_URL || 'file:./tekton.db';

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: 'dark',
    meta: { titleSuffix: ' · Tekton 3D Admin' },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      afterNavLinks: ['/components/admin/PhotoImportNavLink#PhotoImportNavLink'],
      views: {
        importPoze: { Component: '/components/admin/PhotoImportView#PhotoImportView', path: '/import-poze' },
      },
    },
  },
  collections: [Products, ModelImports, Categories, Media, Models3D, Users],
  globals: [PricingSettings],
  editor: lexicalEditor(),
  i18n: { supportedLanguages: { ro, en }, fallbackLanguage: 'ro' },
  localization: {
    locales: [
      { code: 'ro', label: 'Română' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'ro',
    fallback: true,
  },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: databaseUrl.startsWith('postgres')
    ? postgresAdapter({ pool: { connectionString: databaseUrl }, migrationDir: path.resolve(dirname, 'migrations'), push: false, prodMigrations: migrations })
    : sqliteAdapter({ client: { url: databaseUrl } }),
  sharp,
});
