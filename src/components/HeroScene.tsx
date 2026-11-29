'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createTektonScene } from '@/lib/tektonScene';

/**
 * Obiectul 3D din hero: „Cubul Tekton”, imprimat strat cu strat (logica e în src/lib/tektonScene.ts).
 */
export function HeroScene({ printingLabel, doneLabel }: { printingLabel: string; doneLabel: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let last = -1;
    const scene = createTektonScene(THREE, mount, {
      onProgress: (p) => {
        const pct = p >= 1 ? 101 : Math.min(99, Math.round(p * 100));
        if (pct === last) return;
        last = pct;
        if (statusRef.current) statusRef.current.textContent = pct > 100 ? doneLabel : `${printingLabel} ${pct}%`;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      },
    });
    if (!scene) {
      mount.classList.add('no-webgl');
      return;
    }
    mount.classList.add('is-ready');
    return () => scene.dispose();
  }, [printingLabel, doneLabel]);

  return (
    <div className="hero-visual">
      <div className="hero-glow" aria-hidden="true" />
      <div ref={mountRef} className="hero-canvas" aria-hidden="true" />
      <div className="print-status" aria-hidden="true">
        <span className="dot" />
        <span ref={statusRef}>{printingLabel} 0%</span>
        <span className="bar">
          <span ref={barRef} />
        </span>
      </div>
    </div>
  );
}
