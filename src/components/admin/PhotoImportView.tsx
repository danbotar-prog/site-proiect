import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import type { AdminViewServerProps } from 'payload';
import { PhotoImportClient, type PhotoRow } from './PhotoImportClient';

/**
 * Pagina din admin „Import poze” (/admin/import-poze).
 * Arată produsele preluate de pe site-uri externe, cu linkul spre model și o zonă în care se trag pozele.
 */
export async function PhotoImportView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  const user = req.user;

  let rows: PhotoRow[] = [];
  if (user) {
    const res = await req.payload.find({
      collection: 'products',
      where: { 'source.type': { not_equals: 'tekton' } },
      draft: true,
      depth: 1,
      limit: 500,
      sort: 'title',
      locale: 'ro',
      req,
    });
    rows = res.docs.map((p) => {
      const doc = p as unknown as {
        id: number | string;
        title: string;
        slug: string;
        category?: { name?: string } | null;
        gallery?: ({ id: number | string; sizes?: { thumb?: { url?: string | null } }; url?: string | null } | number | string)[] | null;
        source?: { url?: string | null } | null;
      };
      const gallery = (doc.gallery ?? []).filter((g) => typeof g === 'object') as { id: number | string; sizes?: { thumb?: { url?: string | null } }; url?: string | null }[];
      const modelId = doc.source?.url?.match(/\/models?\/(\d+)/)?.[1] ?? doc.source?.url?.match(/thing:(\d+)/)?.[1] ?? '';
      return {
        id: doc.id,
        title: doc.title,
        slug: doc.slug,
        category: doc.category && typeof doc.category === 'object' ? doc.category.name ?? '' : '',
        url: doc.source?.url ?? '',
        modelId,
        photos: gallery.map((g) => ({ id: g.id, thumb: g.sizes?.thumb?.url || g.url || '' })),
      };
    });
  }

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={user || undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <div style={{ padding: '32px 0 64px', display: 'grid', gap: 16 }}>
          <h1 style={{ margin: 0 }}>Import poze</h1>
          {user ? (
            <PhotoImportClient rows={rows} />
          ) : (
            <p>Autentifică-te pentru a folosi importul de poze.</p>
          )}
        </div>
      </Gutter>
    </DefaultTemplate>
  );
}
