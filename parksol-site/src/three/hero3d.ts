import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Line,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Timer,
  WebGLRenderer,
} from 'three';

/**
 * Hero: campo de partículas de luz (energía solar subiendo) + líneas de energía
 * que ondulan. Todo el movimiento se calcula en la GPU (shaders): la CPU solo
 * actualiza uniforms. Reacciona a ratón/toque y al scroll. Se pausa fuera de pantalla.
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

// Línea de energía: la ondulación se calcula en el vertex shader (antes en CPU cada frame).
const lineVertex = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uFreq;
  uniform float uPhase;
  uniform float uSpeed;
  uniform float uBaseY;
  uniform float uMouseY;
  attribute float aT;
  void main() {
    float x = (aT - 0.5) * 22.0;
    float y = uBaseY + sin(x * uFreq + uTime * uSpeed + uPhase) * uAmp * (0.6 + 0.4 * sin(uTime * 0.7 + aT * 4.0)) + uMouseY * 0.4;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, -1.5, 1.0);
  }
`;
const lineFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() { gl_FragColor = vec4(uColor, uOpacity); }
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
  // menos píxeles que rellenar en móvil: las partículas son aditivas (overdraw)
  renderer.setPixelRatio(isSmall ? Math.min(dpr, 1.25) : Math.min(dpr, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  // ---------- partículas ----------
  const count = isSmall ? 340 : 1000;
  const pos = new Float32Array(count * 3);
  const scale = new Float32Array(count);
  const speed = new Float32Array(count);
  const offset = new Float32Array(count);
  const color = new Float32Array(count * 3);
  const palette = [new Color('#ffa41b'), new Color('#ffe3b0'), new Color('#ffdc9a'), new Color('#ffffff')];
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
    depthTest: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geo, mat);
  points.frustumCulled = false; // posiciones animadas en el shader
  scene.add(points);

  // ---------- líneas de energía (geometría estática, animación en GPU) ----------
  const SEG = isSmall ? 72 : 140;
  const tArr = new Float32Array(SEG);
  for (let i = 0; i < SEG; i++) tArr[i] = i / (SEG - 1);
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute('position', new BufferAttribute(new Float32Array(SEG * 3), 3));
  lineGeo.setAttribute('aT', new BufferAttribute(tArr, 1));
  const lineDefs = [
    { c: '#ffa41b', o: 0.55, amp: 0.55, freq: 0.55, y: -2.6, speed: 0.8 },
    { c: '#ffdc9a', o: 0.35, amp: 0.4, freq: 0.8, y: -2.9, speed: -0.6 },
    { c: '#ffffff', o: 0.18, amp: 0.7, freq: 0.35, y: -2.2, speed: 0.5 },
  ];
  const lineMats = lineDefs.map((d) => {
    const m = new ShaderMaterial({
      vertexShader: lineVertex,
      fragmentShader: lineFragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: uniforms.uTime, // compartido: una sola escritura por frame
        uAmp: { value: d.amp },
        uFreq: { value: d.freq },
        uPhase: { value: Math.random() * 6 },
        uSpeed: { value: d.speed },
        uBaseY: { value: d.y },
        uMouseY: { value: 0 },
        uColor: { value: new Color(d.c) },
        uOpacity: { value: d.o },
      },
    });
    const line = new Line(lineGeo, m);
    line.frustumCulled = false;
    scene.add(line);
    return m;
  });

  // ---------- estado ----------
  const target = { x: 0, y: 0 };
  const mouse = { x: 0, y: 0 };
  let scrollP = 0;
  let running = false;
  let visible = true;
  const timer = new Timer();
  timer.connect(document);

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

  const animate = () => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    uniforms.uTime.value += dt;
    // suavizado independiente del frame rate
    const k = 1 - Math.exp(-dt * 3.6);
    mouse.x += (target.x - mouse.x) * k;
    mouse.y += (target.y - mouse.y) * k;
    uniforms.uMouse.value[0] = mouse.x;
    uniforms.uMouse.value[1] = mouse.y;
    uniforms.uScroll.value = scrollP;
    for (const m of lineMats) m.uniforms.uMouseY.value = mouse.y;
    camera.position.x = mouse.x * 0.6;
    camera.position.y = mouse.y * 0.35 - scrollP * 1.2;
    camera.lookAt(0, -scrollP * 1.2, 0);
    renderer.render(scene, camera);
  };

  const start = () => {
    if (running || !visible || document.hidden) return;
    running = true;
    timer.reset();
    renderer.setAnimationLoop(animate);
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
      timer.dispose();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      geo.dispose();
      mat.dispose();
      lineGeo.dispose();
      lineMats.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
