'use client';

import { useState } from 'react';
import { Icon } from './Icons';

export type GalleryItem = { url: string; thumb: string; alt: string; video: boolean };

// Galeria din pagina de produs: imaginea sau clipul principal + miniaturi.
export function ProductGallery({ items, title }: { items: GalleryItem[]; title: string }) {
  const [active, setActive] = useState(0);
  const current = items[active];
  if (!current) {
    return (
      <div className="gallery-main gallery-empty">
        <Icon name="cube" size={80} />
      </div>
    );
  }
  return (
    <div className="gallery">
      <div className="gallery-main">
        {current.video ? (
          <video key={current.url} src={current.url} controls muted playsInline loop autoPlay />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current.url} alt={current.alt || title} />
        )}
      </div>
      {items.length > 1 && (
        <div className="gallery-thumbs">
          {items.map((it, i) => (
            <button key={it.url} type="button" className={i === active ? 'on' : ''} onClick={() => setActive(i)} aria-label={`${title} ${i + 1}`}>
              {it.video ? (
                <span className="thumb-video">
                  <Icon name="arrow" size={16} />
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.thumb} alt="" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
