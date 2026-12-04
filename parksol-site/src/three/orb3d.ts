import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  WebGLRenderer,
  Timer,
  WireframeGeometry,
  CanvasTexture,
} from 'three';

/**
 * Esfera de energía: núcleo con brillo fresnel, malla geodésica y anillos de
 * partículas orbitando. Rota con el scroll y con el puntero. Pausa fuera de pantalla.
 */
export interface OrbGL {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  dispose(): void;
}

function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.3, 'rgba(255, 232, 190,.8)');
  grd.addColorStop(1, 'rgba(255, 164, 27,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

export function createOrbGL(canvas: HTMLCanvasElement): OrbGL | null {
  const isSmall = window.matchMedia('(max-width: 899px)').matches;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !isSmall, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.z = 6.2;
  const group = new Group();
  scene.add(group);

  // núcleo fresnel
  const coreGeo = new SphereGeometry(1.05, isSmall ? 28 : 40, isSmall ? 20 : 28);
  const coreMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec3 vN; varying vec3 vV;
      void main(){
        float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.2);
        vec3 green = vec3(0.24, 0.73, 0.36);
        vec3 sun = vec3(1.0, 0.85, 0.4);
        vec3 col = mix(green, sun, f) ;
        float pulse = 0.85 + 0.15 * sin(uTime * 2.0);
        gl_FragColor = vec4(col, (f * 0.95 + 0.06) * pulse);
      }`,
  });
  const core = new Mesh(coreGeo, coreMat);
  group.add(core);

  // malla geodésica
  const icoGeo = new WireframeGeometry(new IcosahedronGeometry(1.55, 1));
  const icoMat = new LineBasicMaterial({ color: 0xffdc9a, transparent: true, opacity: 0.32, blending: AdditiveBlending, depthWrite: false });
  const ico = new LineSegments(icoGeo, icoMat);
  group.add(ico);

  // anillos de partículas
  const tex = dotTexture();
  const rings: Points[] = [];
  const ringDefs = [
    { r: 2.05, n: 160, tiltX: 1.2, tiltZ: 0.3, size: 0.07, color: 0xffa41b },
    { r: 2.35, n: 110, tiltX: -0.9, tiltZ: -0.5, size: 0.05, color: 0xffdc9a },
  ];
  for (const d of ringDefs) {
    const arr = new Float32Array(d.n * 3);
    for (let i = 0; i < d.n; i++) {
      const a = (i / d.n) * Math.PI * 2;
      const rr = d.r + (Math.random() - 0.5) * 0.12;
      arr[i * 3] = Math.cos(a) * rr;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 0.06;
      arr[i * 3 + 2] = Math.sin(a) * rr;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(arr, 3));
    const m = new PointsMaterial({ size: d.size, map: tex, color: d.color, transparent: true, depthWrite: false, blending: AdditiveBlending });
    const p = new Points(g, m);
    p.rotation.x = d.tiltX;
    p.rotation.z = d.tiltZ;
    group.add(p);
    rings.push(p);
  }

  let progress = 0;
  const target = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };
  let running = false;
  let visible = false;
  let t = 0;
  const timer = new Timer();
  timer.connect(document);

  const resize = () => {
    const s = canvas.clientWidth || 300;
    renderer.setSize(s, s, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const tick = () => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    t += dt;
    const k = 1 - Math.exp(-dt * 3);
    pointer.x += (target.x - pointer.x) * k;
    pointer.y += (target.y - pointer.y) * k;
    coreMat.uniforms.uTime.value = t;
    ico.rotation.y = t * 0.15 + progress * 2.2;
    ico.rotation.x = progress * 0.8;
    rings[0].rotation.y = t * 0.35;
    rings[1].rotation.y = -t * 0.25;
    group.rotation.x = pointer.y * 0.35;
    group.rotation.y = pointer.x * 0.45;
    const s = 0.92 + progress * 0.12;
    group.scale.setScalar(s);
    renderer.render(scene, camera);
  };
  const start = () => {
    if (running || !visible || document.hidden) return;
    running = true;
    timer.reset();
    renderer.setAnimationLoop(tick);
  };
  const stop = () => {
    running = false;
    renderer.setAnimationLoop(null);
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(canvas);
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);
  const onLost = (e: Event) => {
    e.preventDefault();
    stop();
    canvas.style.display = 'none';
  };
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    setProgress(p) {
      progress = p;
    },
    setPointer(x, y) {
      target.x = x;
      target.y = y;
    },
    dispose() {
      stop();
      timer.dispose();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      coreGeo.dispose();
      coreMat.dispose();
      icoGeo.dispose();
      icoMat.dispose();
      rings.forEach((r) => {
        r.geometry.dispose();
        (r.material as PointsMaterial).dispose();
      });
      tex.dispose();
      renderer.dispose();
    },
  };
}
