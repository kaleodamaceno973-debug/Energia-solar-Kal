import * as THREE from 'three';

/**
 * Hero 3D — pizza fatiada com uma fatia que levanta e fios de queijo.
 * API: { setIntro(0..1), setScroll(0..1), destroy() } ou null se WebGL falhar.
 */
export function createHero3D(canvas, { reduced = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return null;
  }
  if (!renderer.getContext()) return null;

  const isMobile = matchMedia('(max-width: 760px)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2);
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  // ---------- luzes ----------
  scene.add(new THREE.HemisphereLight(0xffe3c0, 0x1a0b05, 0.9));
  const key = new THREE.DirectionalLight(0xfff0dc, 2.4);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const fire = new THREE.PointLight(0xff6a1a, 30, 12, 2);
  fire.position.set(2.5, -2, 2);
  scene.add(fire);
  const rim = new THREE.DirectionalLight(0xffb04a, 1.4);
  rim.position.set(3, 2, -4);
  scene.add(rim);

  // ---------- textura da pizza (canvas) ----------
  const R = 1.55;
  const texCanvas = document.createElement('canvas');
  const TS = isMobile ? 1024 : 1536;
  texCanvas.width = texCanvas.height = TS;
  const tctx = texCanvas.getContext('2d');
  const texture = new THREE.CanvasTexture(texCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  paintCrust(tctx, TS, null);
  texture.needsUpdate = true;

  const photo = new Image();
  photo.decoding = 'async';
  photo.onload = () => { paintCrust(tctx, TS, photo); texture.needsUpdate = true; };
  photo.src = '/img/hero-pizza.jpg';

  // ---------- geometria ----------
  const root = new THREE.Group();      // posição/inclinação + mouse
  const spin = new THREE.Group();      // giro lento
  root.add(spin);
  scene.add(root);

  const topMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.62, metalness: 0 });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xc98a4b, roughness: 0.85 });
  const SLICES = 8;
  const GAP = 0.012;
  const DEPTH = 0.1;
  const wedges = [];
  for (let i = 0; i < SLICES; i++) {
    const a0 = (i / SLICES) * Math.PI * 2 + GAP;
    const a1 = ((i + 1) / SLICES) * Math.PI * 2 - GAP;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.absarc(0, 0, R, a0, a1, false);
    shape.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2, curveSegments: isMobile ? 18 : 28,
    });
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let k = 0; k < pos.count; k++) uv.setXY(k, pos.getX(k) / (2 * R) + 0.5, pos.getY(k) / (2 * R) + 0.5);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, [topMat, sideMat]);
    mesh.userData.mid = (a0 + a1) / 2;
    spin.add(mesh);
    wedges.push(mesh);
  }

  // prato de pedra
  const plateGeo = new THREE.CylinderGeometry(R * 1.14, R * 1.1, 0.12, 64);
  const plateMat = new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.5, metalness: 0.1 });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.rotation.x = Math.PI / 2;
  plate.position.z = -0.08;
  spin.add(plate);
  const ringGeo = new THREE.TorusGeometry(R * 1.12, 0.012, 8, 96);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xf7a823, transparent: true, opacity: 0.55 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.z = -0.015;
  spin.add(ring);

  // fatia que levanta + fios de queijo
  const slice = wedges[1];
  const sliceDir = new THREE.Vector3(Math.cos(slice.userData.mid), Math.sin(slice.userData.mid), 0);
  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xffe2a0, roughness: 0.35, emissive: 0x4a2a00, emissiveIntensity: 0.4 });
  const strGeo = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
  const strings = [];
  const sA0 = (1 / SLICES) * Math.PI * 2;
  const sA1 = (2 / SLICES) * Math.PI * 2;
  const anchors = [
    [sA0, 0.35], [sA0, 0.55], [sA0, 0.75], [sA0, 0.9],
    [sA1, 0.4], [sA1, 0.62], [sA1, 0.82],
    [(sA0 + sA1) / 2, 0.98], [(sA0 * 0.7 + sA1 * 0.3), 0.97],
  ];
  anchors.forEach(([ang, rr], idx) => {
    const m = new THREE.Mesh(strGeo, cheeseMat);
    m.userData = { p: new THREE.Vector3(Math.cos(ang) * R * rr, Math.sin(ang) * R * rr, DEPTH + 0.02), w: 0.012 + (idx % 3) * 0.006, sag: (idx % 4) * 0.04 };
    m.visible = false;
    spin.add(m);
    strings.push(m);
  });

  // ---------- brasas ----------
  const EMBERS = reduced ? 0 : isMobile ? 55 : 120;
  const eGeo = new THREE.BufferGeometry();
  const ePos = new Float32Array(EMBERS * 3);
  const eVel = new Float32Array(EMBERS);
  for (let i = 0; i < EMBERS; i++) resetEmber(i, true);
  eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  const eMat = new THREE.PointsMaterial({
    size: isMobile ? 0.07 : 0.06, map: emberSprite(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffa040,
  });
  const embers = new THREE.Points(eGeo, eMat);
  scene.add(embers);

  function resetEmber(i, initial) {
    ePos[i * 3] = (Math.random() - 0.5) * 9;
    ePos[i * 3 + 1] = initial ? (Math.random() - 0.5) * 7 : -3.8 - Math.random();
    ePos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    eVel[i] = 0.25 + Math.random() * 0.6;
  }

  // ---------- estado ----------
  const state = { intro: reduced ? 1 : 0, scroll: 0, mx: 0, my: 0, tx: 0, ty: 0 };
  let layout = { x: 1.55, y: -0.15, s: 1 };

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const mobile = w < 760;
    const visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const visW = visH * camera.aspect;
    if (mobile) layout = { x: 0, y: -visH * 0.02, s: Math.min(1.1, (visW * 1.0) / (R * 2.25)) };
    else layout = { x: Math.min(visW * 0.24, 2.6), y: -0.1, s: Math.min(1.15, visH / 5.4) };
  }

  function onPointer(e) {
    state.tx = (e.clientX / window.innerWidth) * 2 - 1;
    state.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }
  window.addEventListener('pointermove', onPointer, { passive: true });

  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const timer = new THREE.Timer();
  let running = false;
  let raf = 0;
  let visible = true;

  function frame() {
    raf = requestAnimationFrame(frame);
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    const ease = 1 - Math.pow(1 - state.intro, 3);
    const sc = state.scroll;

    state.mx += (state.tx - state.mx) * 0.06;
    state.my += (state.ty - state.my) * 0.06;

    // posição e inclinação
    const s = layout.s * (0.55 + 0.45 * ease) * (1 + sc * 0.25);
    root.scale.setScalar(s);
    root.position.set(layout.x - state.mx * 0.15, layout.y + sc * 1.6 + (1 - ease) * -1.2, 0);
    root.rotation.x = -1.02 + state.my * 0.16 - sc * 0.35 + (1 - ease) * 0.6;
    root.rotation.y = state.mx * 0.3;
    root.rotation.z = 0.12 - (1 - ease) * 1.4;
    if (!reduced) spin.rotation.z += dt * 0.06;

    // fatia levantando (intro + scroll) com respiração
    const lift = Math.max(0, Math.min(1, (state.intro - 0.45) / 0.55)) * (0.85 + 0.15 * Math.sin(t * 1.6)) + sc * 0.8;
    const l = Math.min(lift, 1.6);
    slice.position.copy(sliceDir).multiplyScalar(l * 0.38);
    slice.position.z = l * 0.85;
    slice.rotation.set(-sliceDir.y * l * 0.25, sliceDir.x * l * 0.25, 0);
    slice.updateMatrix();

    // fios de queijo
    for (const m of strings) {
      const show = l > 0.03;
      m.visible = show;
      if (!show) continue;
      tmpA.copy(m.userData.p);
      tmpB.copy(m.userData.p).applyMatrix4(slice.matrix);
      const len = tmpA.distanceTo(tmpB);
      m.position.copy(tmpA).add(tmpB).multiplyScalar(0.5);
      m.position.z -= m.userData.sag * l;
      m.scale.set(m.userData.w * Math.max(0.35, 1 - len * 0.5), len, m.userData.w * Math.max(0.35, 1 - len * 0.5));
      m.quaternion.setFromUnitVectors(up, tmpB.sub(tmpA).normalize());
    }

    fire.intensity = 26 + Math.sin(t * 7) * 3 + Math.sin(t * 13) * 2;

    if (EMBERS) {
      for (let i = 0; i < EMBERS; i++) {
        ePos[i * 3 + 1] += eVel[i] * dt;
        ePos[i * 3] += Math.sin(t * 1.3 + i) * dt * 0.12;
        if (ePos[i * 3 + 1] > 4) resetEmber(i, false);
      }
      eGeo.attributes.position.needsUpdate = true;
      embers.material.opacity = 0.9 - sc * 0.6;
    }

    renderer.render(scene, camera);
  }

  function start() { if (running) return; running = true; timer.reset?.(); frame(); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function sync() { (visible && !document.hidden) ? start() : stop(); }

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }, { threshold: 0 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); document.documentElement.classList.add('no-webgl'); });

  resize();
  start();

  return {
    setIntro(v) { state.intro = v; },
    setScroll(v) { state.scroll = v; },
    destroy() {
      stop(); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', sync);
      scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
      renderer.dispose();
    },
  };
}

function paintCrust(ctx, S, img) {
  const c = S / 2;
  ctx.clearRect(0, 0, S, S);
  if (img) {
    // foto real da pizza (vista de cima), recortada em círculo
    ctx.save();
    ctx.beginPath(); ctx.arc(c, c, c, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#c98543'; ctx.fillRect(0, 0, S, S);
    const k = (S / Math.min(img.width, img.height)) * 1.035;
    ctx.drawImage(img, c - (img.width * k) / 2, c - (img.height * k) / 2, img.width * k, img.height * k);
    const v = ctx.createRadialGradient(c, c, S * 0.44, c, c, S * 0.5);
    v.addColorStop(0, 'rgba(60,25,8,0)'); v.addColorStop(1, 'rgba(60,25,8,.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, S, S);
    ctx.restore();
    return;
  }
  // borda (cornicione)
  const g = ctx.createRadialGradient(c, c, S * 0.3, c, c, S * 0.5);
  g.addColorStop(0, '#f1cf8f'); g.addColorStop(0.72, '#e7b56c'); g.addColorStop(0.86, '#c98543'); g.addColorStop(0.97, '#8d4f22'); g.addColorStop(1, '#5a2e12');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(c, c, S * 0.5, 0, Math.PI * 2); ctx.fill();
  // manchas de forno (leopardo)
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2;
    const r = S * (0.4 + rnd() * 0.095);
    const rad = S * (0.004 + rnd() * 0.012);
    const sg = ctx.createRadialGradient(c + Math.cos(a) * r, c + Math.sin(a) * r, 0, c + Math.cos(a) * r, c + Math.sin(a) * r, rad);
    sg.addColorStop(0, 'rgba(35,15,5,.9)'); sg.addColorStop(1, 'rgba(35,15,5,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, rad, 0, Math.PI * 2); ctx.fill();
  }
  // brilho da borda
  const hl = ctx.createRadialGradient(c * 0.8, c * 0.7, S * 0.35, c, c, S * 0.5);
  hl.addColorStop(0, 'rgba(255,240,210,0)'); hl.addColorStop(0.9, 'rgba(255,240,210,.18)'); hl.addColorStop(1, 'rgba(255,240,210,0)');
  ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(c, c, S * 0.5, 0, Math.PI * 2); ctx.fill();

  // recheio (foto) ou molho genérico
  const inner = S * 0.405;
  ctx.save();
  ctx.beginPath(); ctx.arc(c, c, inner, 0, Math.PI * 2); ctx.clip();
  if (img) {
    const k = Math.max(S / img.width, S / img.height) * 1.08;
    ctx.drawImage(img, c - (img.width * k) / 2, c - (img.height * k) / 2, img.width * k, img.height * k);
  } else {
    ctx.fillStyle = '#c0281d'; ctx.fillRect(0, 0, S, S);
  }
  ctx.restore();
  // transição suave recheio → borda
  const blend = ctx.createRadialGradient(c, c, inner * 0.93, c, c, inner * 1.06);
  blend.addColorStop(0, 'rgba(231,181,108,0)'); blend.addColorStop(0.55, 'rgba(231,181,108,.85)'); blend.addColorStop(1, 'rgba(231,181,108,0)');
  ctx.fillStyle = blend; ctx.beginPath(); ctx.arc(c, c, inner * 1.06, 0, Math.PI * 2); ctx.fill();
}

function emberSprite() {
  const s = 64;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const x = cv.getContext('2d');
  const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.25, 'rgba(255,160,60,.9)'); g.addColorStop(1, 'rgba(255,80,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
