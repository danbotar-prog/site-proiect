'use client';

import { useMemo, useState } from 'react';
import type { Dictionary, Locale } from '@/lib/i18n';
import { Icon } from './Icons';

// Previzualizare a calculatorului (Etapa 3). Tarifele de aici sunt PROVIZORII, doar pentru demonstrație.
// În Etapa 3, parametrii vin din panoul de administrare, iar volumul se citește din fișierul 3D încărcat.
// Tarifele clientului (2026-12-01): filament 200 lei/kg, 10 lei/oră, profit 15%, TVA 21%, minim 25 lei.
const MATERIALS = [
  { id: 'PLA', density: 1.24, leiPerKg: 200, speed: 1 },
  { id: 'PETG', density: 1.27, leiPerKg: 200, speed: 0.9 },
  { id: 'ABS', density: 1.04, leiPerKg: 200, speed: 0.85 },
  { id: 'TPU', density: 1.21, leiPerKg: 200, speed: 0.55 },
] as const;

const EXAMPLE = { volumeCm3: 38.4, fillFactor: 0.46, cm3PerHour: 11, ratePerHour: 10, setup: 0, margin: 0.15, vat: 0.21, minPrice: 25 };

export function CalculatorPreview({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const t = dict.calculator;
  const [materialId, setMaterialId] = useState<(typeof MATERIALS)[number]['id']>('PETG');
  const [qty, setQty] = useState(1);

  const result = useMemo(() => {
    const m = MATERIALS.find((x) => x.id === materialId)!;
    const weight = EXAMPLE.volumeCm3 * m.density * EXAMPLE.fillFactor;
    const hours = (EXAMPLE.volumeCm3 * EXAMPLE.fillFactor) / (EXAMPLE.cm3PerHour * m.speed);
    const unitNet = Math.max(
      EXAMPLE.minPrice,
      (weight * (m.leiPerKg / 1000) + hours * EXAMPLE.ratePerHour + EXAMPLE.setup) * (1 + EXAMPLE.margin),
    );
    const discount = qty >= 10 ? 0.1 : qty >= 5 ? 0.05 : 0;
    const total = unitNet * qty * (1 - discount) * (1 + EXAMPLE.vat);
    return { weight, hours, total, discount };
  }, [materialId, qty]);

  const nf = new Intl.NumberFormat(locale === 'ro' ? 'ro-RO' : 'en-GB', { maximumFractionDigits: 1 });
  const money = new Intl.NumberFormat(locale === 'ro' ? 'ro-RO' : 'en-GB', { style: 'currency', currency: 'RON', maximumFractionDigits: 0 });
  const h = Math.floor(result.hours);
  const min = Math.round((result.hours - h) * 60);

  return (
    <div className="calc-card glass">
      <div className="calc-head">
        <span className="pill">{t.preview}</span>
        <span className="muted small">{t.example}</span>
      </div>

      <div className="calc-file">
        <span className="file-icon">
          <Icon name="cube" size={22} />
        </span>
        <span>
          <b>{t.file}</b>
          <small>{t.dims}</small>
        </span>
        <span className="file-ok">
          <Icon name="check" size={16} />
        </span>
      </div>

      <div className="calc-row">
        <span className="calc-label">{t.material}</span>
        <div className="segmented" role="radiogroup" aria-label={t.material}>
          {MATERIALS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={materialId === m.id}
              className={materialId === m.id ? 'on' : ''}
              onClick={() => setMaterialId(m.id)}
            >
              {m.id}
            </button>
          ))}
        </div>
      </div>

      <div className="calc-row">
        <span className="calc-label">{t.quantity}</span>
        <div className="stepper">
          <button type="button" aria-label="−" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            −
          </button>
          <output aria-live="polite">{qty}</output>
          <button type="button" aria-label="+" onClick={() => setQty((q) => Math.min(99, q + 1))}>
            <Icon name="plus" size={14} />
          </button>
        </div>
      </div>

      <dl className="calc-stats">
        <div>
          <dt>{t.volume}</dt>
          <dd>{nf.format(EXAMPLE.volumeCm3)} cm³</dd>
        </div>
        <div>
          <dt>{t.weight}</dt>
          <dd>{nf.format(result.weight)} g</dd>
        </div>
        <div>
          <dt>{t.time}</dt>
          <dd>
            {h} {t.hours} {min} {t.minutes}
          </dd>
        </div>
      </dl>

      <div className="calc-total">
        <span>
          {t.total}
          <small>
            {t.vat}
            {result.discount > 0 && ` · −${Math.round(result.discount * 100)}%`}
          </small>
        </span>
        <strong aria-live="polite">{money.format(result.total)}</strong>
      </div>

      <button type="button" className="btn btn-primary btn-block" disabled>
        <Icon name="upload" size={18} />
        {t.cta}
      </button>
    </div>
  );
}
