import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Line,
  LineBasicMaterial,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';

/**
 * Hero: campo de partículas de luz (energía solar subiendo) + líneas de energía
 * que ondulan. Reacciona a ratón/toque y al scroll. Se pausa fuera de pantalla.
 */
export interface HeroGL {
  setPointer(x: number, y: number): void;
  setScroll(p: number): void;
  dispose(): void;
}

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec2 uMouse;
  uniform float uScroll;
  attribute float aScale;
  attribute float aSpeed;
  attribute float aOffset;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float h = 14.0;
    p.y = mod(p.y + uTime * aSpeed + aOffset, h) - h * 0.5;
    p.x += sin(uTime * 0.6 + aOffset * 3.0) * 0.18;
    p.z += cos(uTime * 0.4 + aOffset * 2.0) * 0.12;
    // repulsión suave del puntero
    vec2 d = p.xy - uMouse * vec2(7.0, 4.0);
    float f = smoothstep(2.6, 0.0, length(d));
    p.xy += normalize(d + 0.0001) * f * 0.9;
    p.y += uScroll * 3.0 * aSpeed;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -mv.z);
    vColor = aColor;
    float edge = 1.0 - smoothstep(4.5, 7.0, abs(p.y));
    vAlpha = edge * (0.55 + f * 0.6);
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    float strength = 0.06 / d - 0.12;
    if (strength <= 0.0) discard;
    gl_FragColor = vec4(vColor, strength * vAlpha);
  }
`;

export function createHeroGL(canvas: HTMLCanvasElement): HeroGL | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const isSmall = window.matchMedia('(max-width: 899px)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(isSmall ? Math.min(dpr, 1.5) : dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  // ---------- partículas ----------
  const count = isSmall ? 520 : 1300;
  const pos = new Float32Array(count * 3);
  const scale = new Float32Array(count);
  const speed = new Float32Array(count);
  const offset = new Float32Array(count);
  const color = new Float32Array(count * 3);
  const palette = [new Color('#ffd966'), new Color('#ffe9a8'), new Color('#8fdc9f'), new Color('#ffffff')];
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 18;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    scale[i] = 0.4 + Math.random() * 1.4;
    speed[i] = 0.15 + Math.random() * 0.55;
    offset[i] = Math.random() * 14;
    const c = palette[Math.random() < 0.55 ? 0 : Math.random() < 0.5 ? 1 : Math.random() < 0.6 ? 2 : 3];
    color.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aScale', new BufferAttribute(scale, 1));
  geo.setAttribute('aSpeed', new BufferAttribute(speed, 1));
  geo.setAttribute('aOffset', new BufferAttribute(offset, 1));
  geo.setAttribute('aColor', new BufferAttribute(color, 3));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uSize: { value: isSmall ? 70 : 95 },
    uMouse: { value: [0, 0] as [number, number] },
    uScroll: { value: 0 },
  };
  const mat = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geo, mat);
  scene.add(points);

  // ---------- líneas de energía ----------
  const SEG = isSmall ? 90 : 160;
  const lines: { line: Line; arr: Float32Array; amp: number; freq: number; phase: number; y: number; speed: number }[] = [];
  const lineDefs = [
    { c: '#ffd966', o: 0.55, amp: 0.55, freq: 0.55, y: -2.6, speed: 0.8 },
    { c: '#8fdc9f', o: 0.35, amp: 0.4, freq: 0.8, y: -2.9, speed: -0.6 },
    { c: '#ffffff', o: 0.18, amp: 0.7, freq: 0.35, y: -2.2, speed: 0.5 },
  ];
  for (const d of lineDefs) {
    const arr = new Float32Array(SEG * 3);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(arr, 3));
    const m = new LineBasicMaterial({ color: d.c, transparent: true, opacity: d.o, blending: AdditiveBlending, depthWrite: false });
    const line = new Line(g, m);
    scene.add(line);
    lines.push({ line, arr, amp: d.amp, freq: d.freq, phase: Math.random() * 6, y: d.y, speed: d.speed });
  }

  // ---------- estado ----------
  const target = { x: 0, y: 0 };
  const mouse = { x: 0, y: 0 };
  let scrollP = 0;
  let running = false;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let elapsed = 0;

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    mouse.x += (target.x - mouse.x) * 0.06;
    mouse.y += (target.y - mouse.y) * 0.06;
    uniforms.uTime.value = elapsed;
    uniforms.uMouse.value = [mouse.x, mouse.y];
    uniforms.uScroll.value = scrollP;
    camera.position.x = mouse.x * 0.6;
    camera.position.y = mouse.y * 0.35 - scrollP * 1.2;
    camera.lookAt(0, -scrollP * 1.2, 0);
    for (const l of lines) {
      const a = l.arr;
      for (let i = 0; i < SEG; i++) {
        const t = i / (SEG - 1);
        const x = (t - 0.5) * 22;
        const y = l.y + Math.sin(x * l.freq + elapsed * l.speed + l.phase) * l.amp * (0.6 + 0.4 * Math.sin(elapsed * 0.7 + t * 4)) + mouse.y * 0.4;
        a[i * 3] = x;
        a[i * 3 + 1] = y;
        a[i * 3 + 2] = -1.5;
      }
      (l.line.geometry.getAttribute('position') as BufferAttribute).needsUpdate = true;
    }
    renderer.render(scene, camera);
  };

  const start = () => {
    if (running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible ? start() : stop();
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

  start();

  return {
    setPointer(x, y) {
      target.x = x;
      target.y = y;
    },
    setScroll(p) {
      scrollP = p;
    },
    dispose() {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      geo.dispose();
      mat.dispose();
      lines.forEach((l) => {
        l.line.geometry.dispose();
        (l.line.material as LineBasicMaterial).dispose();
      });
      renderer.dispose();
    },
  };
}
