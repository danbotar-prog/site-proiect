'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Obiectul 3D din hero: „De la idee la realitate”.
 * Un model în wireframe (ideea) este „imprimat” strat cu strat (realitatea): un plan de tăiere urcă
 * de jos în sus și dezvăluie piesa solidă, ca la o imprimantă 3D. Ciclul se repetă.
 */
export function HeroScene({ printingLabel, doneLabel }: { printingLabel: string; doneLabel: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      mount.classList.add('no-webgl');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.localClippingEnabled = true;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.55, 7.4);
    camera.lookAt(0, 0.05, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.45;

    // Lumini de studio
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 5, 4);
    const rim = new THREE.PointLight(0x4d9bff, 40, 20);
    rim.position.set(-3.5, 1.5, -2.5);
    const fill = new THREE.PointLight(0x7cc4ff, 12, 15);
    fill.position.set(2.5, -2, 3);
    scene.add(key, rim, fill, new THREE.AmbientLight(0x223355, 0.6));

    const turntable = new THREE.Group();
    scene.add(turntable);

    const geometry = new THREE.TorusKnotGeometry(0.92, 0.3, 260, 40, 2, 3);
    geometry.computeBoundingBox();
    const minY = geometry.boundingBox!.min.y - 0.05;
    const maxY = geometry.boundingBox!.max.y + 0.05;

    // „Ideea”: wireframe fin
    const wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.TorusKnotGeometry(0.92, 0.3, 120, 14, 2, 3)),
      new THREE.LineBasicMaterial({ color: 0x8fc2ff, transparent: true, opacity: 0.16 }),
    );

    // „Realitatea”: piesa solidă, lucioasă, dezvăluită de planul de tăiere
    const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), minY);
    const solidMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1f6bff,
      metalness: 0.35,
      roughness: 0.26,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      clippingPlanes: [clip],
      side: THREE.DoubleSide,
    });
    const solid = new THREE.Mesh(geometry, solidMaterial);

    const model = new THREE.Group();
    model.add(wire, solid);
    model.rotation.x = 0.35;
    turntable.add(model);

    // Inelul luminos = „capul de imprimare” care urcă strat cu strat
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.6, 96),
      new THREE.MeshBasicMaterial({ color: 0x6fb1ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    );
    ring.rotation.x = -Math.PI / 2;
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.55, 96),
      new THREE.MeshBasicMaterial({ color: 0x2f7bff, transparent: true, opacity: 0.07, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    );
    disc.rotation.x = -Math.PI / 2;
    const head = new THREE.Group();
    head.add(ring, disc);
    scene.add(head);

    // Platforma (grila de imprimare)
    const grid = new THREE.GridHelper(5, 20, 0x2f7bff, 0x1a2a44);
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.35;
    grid.position.y = -1.75;
    scene.add(grid);

    // Particule fine în jur
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2 + Math.random() * 1.6;
      const a = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 3.4;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({ color: 0x9cc8ff, size: 0.018, transparent: true, opacity: 0.7, sizeAttenuation: true }),
    );
    scene.add(dust);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // pe ecrane înguste, camera se dă puțin înapoi ca obiectul să încapă
      camera.position.z = w / h < 0.9 ? 8.8 : 7.4;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    // Mouse: înclinare ușoară
    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const setStatus = (p: number) => {
      const pct = Math.round(p * 100);
      if (statusRef.current) statusRef.current.textContent = p >= 1 ? doneLabel : `${printingLabel} ${pct}%`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    };

    const PRINT = 5.5; // secunde de „imprimare”
    const HOLD = 4.5; // secunde de afișare finală
    const CYCLE = PRINT + HOLD;
    const timer = new THREE.Timer();
    let visible = true;
    let frame = 0;

    const renderAt = (t: number) => {
      const c = t % CYCLE;
      const p = Math.min(c / PRINT, 1);
      const eased = p < 1 ? p * p * (3 - 2 * p) * 0.15 + p * 0.85 : 1;
      const y = minY + (maxY - minY) * eased;
      clip.constant = y;
      head.position.y = y;
      const fade = p >= 1 ? Math.max(0, 1 - (c - PRINT) / 0.6) : 1;
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.85 * fade;
      (disc.material as THREE.MeshBasicMaterial).opacity = 0.07 * fade;
      (wire.material as THREE.LineBasicMaterial).opacity = p >= 1 ? 0.06 : 0.16;

      turntable.rotation.y = t * 0.35;
      model.rotation.z = Math.sin(t * 0.4) * 0.06;
      dust.rotation.y = -t * 0.03;
      scene.rotation.x += (pointer.y * 0.08 - scene.rotation.x) * 0.05;
      scene.rotation.z += (-pointer.x * 0.05 - scene.rotation.z) * 0.05;
      setStatus(p);
      renderer.render(scene, camera);
    };

    const loop = (ts?: number) => {
      frame = requestAnimationFrame(loop);
      timer.update(ts);
      if (!visible || document.hidden) return;
      renderAt(timer.getElapsed());
    };

    if (reduced) {
      // Mișcare redusă: piesa finală, statică
      clip.constant = maxY;
      head.visible = false;
      turntable.rotation.y = 0.6;
      setStatus(1);
      renderer.render(scene, camera);
      ro.disconnect();
      const reRender = new ResizeObserver(() => {
        resize();
        renderer.render(scene, camera);
      });
      reRender.observe(mount);
      return () => {
        reRender.disconnect();
        window.removeEventListener('pointermove', onPointer);
        renderer.dispose();
        pmrem.dispose();
        envTexture.dispose();
        mount.removeChild(renderer.domElement);
      };
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(mount);
    loop();
    mount.classList.add('is-ready');

    return () => {
      cancelAnimationFrame(frame);
      timer.dispose();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      pmrem.dispose();
      envTexture.dispose();
      mount.removeChild(renderer.domElement);
    };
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
