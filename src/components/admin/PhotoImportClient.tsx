'use client';

import { useMemo, useRef, useState } from 'react';

export type PhotoRow = {
  id: number | string;
  title: string;
  slug: string;
  category: string;
  url: string;
  modelId: string;
  photos: { id: number | string; thumb: string }[];
};

type Status = { kind: 'idle' | 'busy' | 'ok' | 'error'; text: string };

// Încarcă un fișier în „Poze și clipuri” și întoarce id-ul lui.
async function uploadFile(file: File, alt: string) {
  const form = new FormData();
  form.append('file', file);
  form.append('_payload', JSON.stringify({ alt, ownPhoto: false }));
  const res = await fetch('/api/media', { method: 'POST', body: form, credentials: 'include' });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.errors?.[0]?.message || `Încărcarea a eșuat (${res.status})`);
  return json.doc as { id: number | string; sizes?: { thumb?: { url?: string } }; url?: string };
}

// Adaugă pozele la galeria produsului, fără dubluri, păstrând ordinea.
async function attach(productId: number | string, mediaIds: (number | string)[]) {
  const cur = await fetch(`/api/products/${productId}?draft=true&depth=0`, { credentials: 'include' }).then((r) => r.json());
  const existing: (number | string)[] = Array.isArray(cur?.gallery) ? cur.gallery.map((g: unknown) => (typeof g === 'object' && g ? (g as { id: number | string }).id : (g as number))) : [];
  const gallery = [...existing, ...mediaIds.filter((id) => !existing.includes(id))];
  const draft = cur?._status !== 'published';
  const res = await fetch(`/api/products/${productId}${draft ? '?draft=true' : ''}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gallery }),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.errors?.[0]?.message || `Salvarea galeriei a eșuat (${res.status})`);
  }
}

const box: React.CSSProperties = { border: '1px solid var(--theme-elevation-150)', borderRadius: 10, padding: 14, display: 'grid', gap: 10, background: 'var(--theme-elevation-50)' };

function Row({ row, onAdded }: { row: PhotoRow; onAdded: (id: PhotoRow['id'], photos: PhotoRow['photos']) => void }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle', text: '' });
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const handle = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'));
    if (!list.length) {
      setStatus({ kind: 'error', text: 'Alege poze (JPG, PNG, WEBP) sau clipuri MP4.' });
      return;
    }
    setStatus({ kind: 'busy', text: `Se încarcă ${list.length} fișier(e)…` });
    try {
      const added: PhotoRow['photos'] = [];
      for (const f of list) {
        const doc = await uploadFile(f, row.title);
        added.push({ id: doc.id, thumb: doc.sizes?.thumb?.url || doc.url || '' });
      }
      await attach(row.id, added.map((a) => a.id));
      onAdded(row.id, added);
      setStatus({ kind: 'ok', text: `${added.length} adăugate în galerie.` });
    } catch (e) {
      setStatus({ kind: 'error', text: (e as Error).message });
    }
  };

  return (
    <div style={box}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
        <div>
          <a href={`/admin/collections/products/${row.id}`} style={{ fontWeight: 600 }}>
            {row.title}
          </a>
          <div style={{ fontSize: 12, opacity: 0.7 }}>
            {row.category}
            {row.modelId && ` · nr. model ${row.modelId}`}
          </div>
        </div>
        {row.url && (
          <a href={row.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13 }}>
            Deschide modelul ↗
          </a>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {row.photos.map((p) =>
          p.thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.id} src={p.thumb} alt="" width={64} height={64} style={{ objectFit: 'cover', borderRadius: 8 }} />
          ) : null,
        )}
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            handle(e.dataTransfer.files);
          }}
          style={{
            flex: '1 1 220px',
            minHeight: 64,
            borderRadius: 8,
            border: `2px dashed ${over ? 'var(--theme-success-500)' : 'var(--theme-elevation-250)'}`,
            background: over ? 'var(--theme-elevation-100)' : 'transparent',
            color: 'inherit',
            cursor: 'pointer',
            font: 'inherit',
          }}
        >
          {row.photos.length ? 'Trage aici mai multe poze sau apasă' : 'Trage pozele aici sau apasă pentru a le alege'}
        </button>
        <input ref={input} type="file" accept="image/*,video/mp4,video/webm" multiple hidden onChange={(e) => e.target.files && handle(e.target.files)} />
      </div>
      {status.text && (
        <div role="status" style={{ fontSize: 13, color: status.kind === 'error' ? 'var(--theme-error-500)' : status.kind === 'ok' ? 'var(--theme-success-500)' : 'inherit' }}>
          {status.text}
        </div>
      )}
    </div>
  );
}

export function PhotoImportClient({ rows: initial }: { rows: PhotoRow[] }) {
  const [rows, setRows] = useState(initial);
  // Produsele fără poze la deschiderea paginii rămân afișate, ca să se vadă confirmarea după încărcare.
  const [initialMissing] = useState(() => new Set(initial.filter((r) => r.photos.length === 0).map((r) => r.id)));
  const [onlyMissing, setOnlyMissing] = useState(true);
  const [q, setQ] = useState('');
  const missing = rows.filter((r) => r.photos.length === 0).length;
  const shown = useMemo(
    () => rows.filter((r) => (!onlyMissing || initialMissing.has(r.id)) && (!q || r.title.toLowerCase().includes(q.toLowerCase()) || r.modelId.includes(q))),
    [rows, onlyMissing, q, initialMissing],
  );

  const onAdded = (id: PhotoRow['id'], photos: PhotoRow['photos']) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, photos: [...r.photos, ...photos] } : r)));

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ ...box, background: 'transparent' }}>
        <b>Două moduri de a adăuga poze</b>
        <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4 }}>
          <li>
            <b>Câte un produs:</b> apasă „Deschide modelul”, salvează pozele de pe MakerWorld și trage-le în căsuța produsului de mai jos.
          </li>
          <li>
            <b>Un folder întreg:</b> numește fiecare poză după numărul modelului (ex. <code>3328998.jpg</code>, <code>3328998-2.jpg</code>), apoi încarcă tot folderul în{' '}
            <a href="/admin/collections/media">Poze și clipuri</a> (butonul de încărcare multiplă). Pozele se atașează singure produsului cu acel număr.
          </li>
        </ol>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <span>
          <b>{missing}</b> din {rows.length} produse nu au încă poze
        </span>
        <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
          <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} /> Doar produsele fără poze
        </label>
        <input
          type="search"
          placeholder="Caută după nume sau număr model"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Caută produs"
          style={{ flex: '1 1 220px', padding: '6px 10px', borderRadius: 6, border: '1px solid var(--theme-elevation-250)', background: 'var(--theme-input-bg)', color: 'inherit' }}
        />
      </div>

      {shown.length ? shown.map((r) => <Row key={r.id} row={r} onAdded={onAdded} />) : <p>Toate produsele afișate au poze.</p>}
    </div>
  );
}
