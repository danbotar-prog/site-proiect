/**
 * Scena 3D din hero: „Cubul Tekton”.
 *
 * Cubul din logo este imprimat voxel cu voxel, strat cu strat, ca la o imprimantă 3D reală:
 * - pereți exteriori + umplutură internă tip gyroid (structura reală a unei piese imprimate);
 * - un colț decupat, care lasă la vedere umplutura;
 * - pe fața de sus, „T”-ul din logo, luminos;
 * - un cap de imprimare (punct luminos + cadru) care parcurge fiecare strat în zig-zag.
 *
 * Fișierul nu depinde de React și primește biblioteca three ca parametru, ca să poată fi folosit
 * și în previzualizarea statică (three r128 UMD), și în site (three modern, ES modules).
 */
import type * as ThreeNS from 'three';

type Three = typeof ThreeNS;

export interface TektonSceneOptions {
  onProgress?: (p: number) => void; // 0..1 în timpul imprimării, 1 la final
}

export function createTektonScene(THREE: Three, mount: HTMLElement, opts: TektonSceneOptions = {}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revision = parseInt(THREE.REVISION, 10);
  const lightScale = revision >= 155 ? Math.PI : 1; // three ≥ r155 folosește lumini fizice

  let renderer: ThreeNS.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const r = renderer as unknown as Record<string, unknown>;
  if ('outputColorSpace' in renderer) r.outputColorSpace = 'srgb';
  else r.outputEncoding = 3001; // sRGBEncoding în versiunile vechi
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const camTarget = new THREE.Vector3(0, -0.15, 0);

  // ---------- Mediu de studio (softbox-uri) pentru reflexii ----------
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x0a0f1a, side: THREE.BackSide })));
  const boxes: [number, number, number, number, number, number][] = [
    [0, 8, 0, 10, 10, 1.6],
    [-8, 2, 3, 6, 8, 0.9],
    [8, 0, -2, 4, 8, 0.7],
    [0, 0, 9, 8, 4, 0.5],
  ];
  for (const [x, y, z, w, h, v] of boxes) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envTexture;

  const key = new THREE.DirectionalLight(0xffffff, 1.1 * lightScale);
  key.position.set(3, 6, 4);
  const rim = new THREE.PointLight(0x4d9bff, 2.4 * lightScale, 20, 0);
  rim.position.set(-4, 2, -3);
  const fill = new THREE.PointLight(0x7cc4ff, 0.7 * lightScale, 15, 0);
  fill.position.set(3, -2, 4);
  scene.add(key, rim, fill, new THREE.AmbientLight(0x223355, 0.45 * lightScale));

  // ---------- Geometria voxelilor ----------
  const N = 15;
  const SIZE = 2.1;
  const s = SIZE / N;
  const c = (N - 1) / 2;
  const top = N - 1;

  // „T”-ul de pe fața de sus (coordonate i = x, k = z)
  const inT = (i: number, k: number) => (k >= 2 && k <= 4 && i >= 2 && i <= N - 3) || (i >= c - 1 && i <= c + 1 && k >= 4 && k <= N - 3);
  // colțul decupat: jos-față-dreapta, lasă la vedere umplutura
  const inCut = (i: number, j: number, k: number) => i > c && k > c && j < c + 1;
  const gyroid = (i: number, j: number, k: number) => {
    const a = (2 * Math.PI) / 6;
    return Math.sin(a * i) * Math.cos(a * j) + Math.sin(a * j) * Math.cos(a * k) + Math.sin(a * k) * Math.cos(a * i);
  };

  type Kind = 'shell' | 'infill' | 'logo';
  interface Voxel { i: number; j: number; k: number; kind: Kind }
  const voxels: Voxel[] = [];
  for (let j = 0; j < N; j++) {
    for (let k = 0; k < N; k++) {
      // zig-zag pe fiecare rând, ca un cap de imprimare
      for (let n = 0; n < N; n++) {
        const i = k % 2 === 0 ? n : N - 1 - n;
        if (inCut(i, j, k)) continue;
        const onShell = i === 0 || i === N - 1 || k === 0 || k === N - 1 || j === 0 || j === top;
        if (j >= top - 1 && inT(i, k)) {
          // „T”-ul e o adâncitură de 2 straturi; fundul ei strălucește
          if (j === top - 1) voxels.push({ i, j, k, kind: 'logo' });
          continue;
        }
        if (onShell) voxels.push({ i, j, k, kind: 'shell' });
        else if (Math.abs(gyroid(i, j, k)) < 0.42) voxels.push({ i, j, k, kind: 'infill' });
      }
    }
  }
  const total = voxels.length;

  const voxelGeo = new THREE.BoxGeometry(s, s, s);
  const voxelMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.3,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    envMapIntensity: revision >= 155 ? 1 : 0.7,
  });
  const mesh = new THREE.InstancedMesh(voxelGeo, voxelMat, total);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  // three < r152 nu convertește automat culorile din sRGB; o facem manual ca nuanțele să fie identice
  const col = (hex: number) => {
    const cc = new THREE.Color(hex);
    return revision < 152 ? cc.convertSRGBToLinear() : cc;
  };
  const deep = col(0x0e3a9e);
  const bright = col(0x3d8cff);
  const infill = col(0x9cc8ff);
  const logo = col(0xe8f3ff);
  const flash = col(0xffffff);
  const baseColors = voxels.map((v) => {
    if (v.kind === 'logo') return logo.clone();
    if (v.kind === 'infill') return infill.clone().lerp(bright, 0.35);
    return deep.clone().lerp(bright, v.j / top);
  });
  const positions = voxels.map((v) => new THREE.Vector3((v.i - c) * s, (v.j - c) * s, (v.k - c) * s));
  const tmpColor = new THREE.Color();
  baseColors.forEach((col, idx) => mesh.setColorAt(idx, col));

  const model = new THREE.Group();
  model.add(mesh);

  // „Ideea”: conturul cubului și al T-ului, în wireframe fin
  const half = SIZE / 2;
  const ghost = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(SIZE, SIZE, SIZE)),
    new THREE.LineBasicMaterial({ color: 0x8fc2ff, transparent: true, opacity: 0.35 }),
  );
  model.add(ghost);

  // Cadrul capului de imprimare + duza
  const frameGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(SIZE + 0.5, SIZE + 0.5));
  const frameMat = new THREE.LineBasicMaterial({ color: 0x6fb1ff, transparent: true, opacity: 0.9 });
  const frame = new THREE.LineSegments(frameGeo, frameMat);
  frame.rotation.x = -Math.PI / 2;
  const planeMat = new THREE.MeshBasicMaterial({ color: 0x2f7bff, transparent: true, opacity: 0.06, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(SIZE + 0.5, SIZE + 0.5), planeMat);
  plane.rotation.x = -Math.PI / 2;
  const nozzleMat = new THREE.MeshBasicMaterial({ color: 0xcfe6ff });
  const nozzle = new THREE.Mesh(new THREE.SphereGeometry(s * 0.32, 16, 12), nozzleMat);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x6fb1ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.6, 6), beamMat);
  const head = new THREE.Group();
  head.add(frame, plane);
  model.add(head, nozzle, beam);

  const turntable = new THREE.Group();
  turntable.add(model);
  scene.add(turntable);

  // Platforma
  const grid = new THREE.GridHelper(5.2, 26, 0x2f7bff, 0x1a2a44);
  const gridMat = grid.material as ThreeNS.Material;
  gridMat.transparent = true;
  gridMat.opacity = 0.32;
  grid.position.y = -half - 0.02;
  scene.add(grid);

  // Particule fine
  const dustCount = 150;
  const dustPos = new Float32Array(dustCount * 3);
  for (let n = 0; n < dustCount; n++) {
    const rr = 2.1 + Math.random() * 1.6;
    const a = Math.random() * Math.PI * 2;
    dustPos[n * 3] = Math.cos(a) * rr;
    dustPos[n * 3 + 1] = (Math.random() - 0.4) * 3.4;
    dustPos[n * 3 + 2] = Math.sin(a) * rr;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x9cc8ff, size: 0.018, transparent: true, opacity: 0.7 }));
  scene.add(dust);

  // ---------- Animație ----------
  const PRINT = 7.5; // secunde de imprimare
  const HOLD = 4.5; // secunde cu piesa finală
  const CYCLE = PRINT + HOLD;
  const POP = 0.14; // durata apariției unui voxel
  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const scaleV = new THREE.Vector3();
  const voxelTime = PRINT / total;

  const resize = () => {
    const w = mount.clientWidth;
    const h = mount.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = w / h < 0.9 ? 9.8 : 8.7;
    camera.position.set(0, dist * 0.58, dist * 0.82);
    camera.lookAt(camTarget);
    camera.updateProjectionMatrix();
  };

  const pointer = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const renderAt = (t: number) => {
    const cyc = t % CYCLE;
    const printed = cyc / voxelTime; // câți voxeli sunt imprimați (fracționar)
    const done = cyc >= PRINT;
    const fadeOut = cyc > CYCLE - 0.6 ? 1 - (cyc - (CYCLE - 0.6)) / 0.6 : 1;

    for (let n = 0; n < total; n++) {
      const age = (printed - n) * voxelTime; // secunde de când a fost imprimat voxelul
      let sc = 0;
      if (age > 0) {
        const p = Math.min(age / POP, 1);
        sc = p < 1 ? p * (1 + 0.35 * Math.sin(p * Math.PI)) : 1;
      }
      sc *= 0.88 * fadeOut;
      scaleV.set(sc, sc, sc);
      matrix.compose(positions[n], quat, scaleV);
      mesh.setMatrixAt(n, matrix);
      // voxelii abia imprimați strălucesc alb, apoi revin la culoarea lor
      const glow = age > 0 && age < 0.5 ? 1 - age / 0.5 : 0;
      tmpColor.copy(baseColors[n]).lerp(flash, glow * 0.85);
      mesh.setColorAt(n, tmpColor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    const current = voxels[Math.min(Math.floor(printed), total - 1)];
    const cp = positions[Math.min(Math.floor(printed), total - 1)];
    head.position.y = (current.j - c) * s + s / 2;
    nozzle.position.copy(cp).setY(cp.y + s * 0.55);
    beam.position.set(cp.x, cp.y + s * 0.55 + 0.8, cp.z);
    const headAlpha = done ? Math.max(0, 1 - (cyc - PRINT) / 0.5) : 1;
    frameMat.opacity = 0.9 * headAlpha;
    planeMat.opacity = 0.06 * headAlpha;
    beamMat.opacity = 0.55 * headAlpha;
    nozzle.visible = headAlpha > 0.01;
    (ghost.material as ThreeNS.LineBasicMaterial).opacity = done ? 0.08 : 0.35;

    turntable.rotation.y = -0.6 + t * 0.32;
    dust.rotation.y = -t * 0.03;
    scene.rotation.x += (pointer.y * 0.06 - scene.rotation.x) * 0.05;
    scene.rotation.z += (-pointer.x * 0.04 - scene.rotation.z) * 0.05;
    opts.onProgress?.(done ? 1 : Math.min(cyc / PRINT, 1));
    renderer.render(scene, camera);
  };

  const ro = new ResizeObserver(() => {
    resize();
    if (reduced) renderAt(PRINT + 1);
  });
  ro.observe(mount);
  resize();

  let frameId = 0;
  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  io.observe(mount);
  const start = performance.now();

  if (reduced) {
    // Mișcare redusă: piesa finală, statică
    renderAt(PRINT + 1);
  } else {
    const loop = () => {
      frameId = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      renderAt((performance.now() - start) / 1000);
    };
    loop();
  }

  return {
    dispose() {
      cancelAnimationFrame(frameId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      scene.traverse((o) => {
        const m = o as ThreeNS.Mesh;
        m.geometry?.dispose();
        const mat = m.material as ThreeNS.Material | ThreeNS.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      envScene.traverse((o) => {
        const m = o as ThreeNS.Mesh;
        m.geometry?.dispose();
        (m.material as ThreeNS.Material | undefined)?.dispose();
      });
      renderer.dispose();
      pmrem.dispose();
      envTexture.dispose();
      renderer.domElement.remove();
    },
  };
}
