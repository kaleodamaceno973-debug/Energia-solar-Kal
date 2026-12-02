import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { force3D } from "@/components/home/webgl-support";

/**
 * Escena del hero: un tejado con 12 paneles bajo un cielo que pasa de la noche al día.
 * `progress` (0→1) lo controla el scroll; el puntero añade parallax.
 * Sin dependencias de React: se crea y se destruye desde un efecto.
 */
export class HeroScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private sky: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private sun: THREE.Mesh;
  private sunGlow: THREE.Sprite;
  private sunLight: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private stars: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private panels: THREE.InstancedMesh;
  private rig = new THREE.Group();
  private disposables: { dispose: () => void }[] = [];
  private raf = 0;
  private running = false;
  private timer = new THREE.Timer();
  private portrait = false;

  private target = { progress: 0, px: 0, py: 0 };
  private current = { progress: 0, px: 0, py: 0 };

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: { reducedMotion: boolean; lowPower: boolean },
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !opts.lowPower,
      alpha: false,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: !force3D(),
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.lowPower ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);

    // Reflejos suaves para el vidrio de los paneles
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.disposables.push(envTex, pmrem);

    this.sky = this.buildSky();
    this.stars = this.buildStars();
    const { sun, glow } = this.buildSun();
    this.sun = sun;
    this.sunGlow = glow;

    this.hemi = new THREE.HemisphereLight(0x9cc2ff, 0x1a1408, 0.35);
    this.sunLight = new THREE.DirectionalLight(0xffd9a0, 2.4);
    this.scene.add(this.hemi, this.sunLight, this.sunLight.target);

    this.panels = this.buildRoof();
    this.scene.add(this.rig);
    this.resize();
  }

  // ---------------------------------------------------------------- build
  private buildSky() {
    const geo = new THREE.SphereGeometry(200, 32, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uProgress: { value: 0 },
        uSunDir: { value: new THREE.Vector3(0, 0, -1) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uProgress;
        uniform vec3 uSunDir;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y * 1.6 + 0.15, 0.0, 1.0);
          // noche -> amanecer -> día
          vec3 nightTop = vec3(0.016, 0.043, 0.13);
          vec3 nightLow = vec3(0.05, 0.11, 0.28);
          vec3 dawnTop  = vec3(0.10, 0.20, 0.45);
          vec3 dawnLow  = vec3(0.98, 0.52, 0.18);
          vec3 dayTop   = vec3(0.16, 0.42, 0.86);
          vec3 dayLow   = vec3(0.70, 0.84, 0.98);
          float a = smoothstep(0.0, 0.55, uProgress);
          float b = smoothstep(0.45, 1.0, uProgress);
          vec3 top = mix(mix(nightTop, dawnTop, a), dayTop, b);
          vec3 low = mix(mix(nightLow, dawnLow, a), dayLow, b);
          vec3 col = mix(low, top, pow(h, 0.7));
          // halo alrededor del sol
          float d = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
          vec3 haloCol = mix(vec3(1.0, 0.55, 0.15), vec3(1.0, 0.92, 0.7), b);
          col += haloCol * (pow(d, 12.0) * 0.55 + pow(d, 200.0) * 0.8) * smoothstep(0.02, 0.25, uProgress);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.Mesh(geo, mat);
    this.scene.add(mesh);
    this.disposables.push(geo, mat);
    return mesh;
  }

  private buildStars() {
    const count = this.opts.lowPower ? 350 : 700;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.85 + 0.15);
      const r = 180;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.9, sizeAttenuation: true, transparent: true, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.disposables.push(geo, mat);
    return points;
  }

  private buildSun() {
    const geo = new THREE.SphereGeometry(2.6, 32, 16);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffc23a, toneMapped: false });
    const sun = new THREE.Mesh(geo, mat);

    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,226,140,1)");
    g.addColorStop(0.25, "rgba(255,180,40,0.55)");
    g.addColorStop(1, "rgba(255,140,20,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sm = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const glow = new THREE.Sprite(sm);
    glow.scale.setScalar(52);
    sun.add(glow);
    this.scene.add(sun);
    this.disposables.push(geo, mat, tex, sm);
    return { sun, glow };
  }

  /** Textura de célula solar: células azules, líneas de conexión plateadas. */
  private cellTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#0a1f4d";
    ctx.fillRect(0, 0, 256, 512);
    const cols = 6;
    const rows = 12;
    const cw = 256 / cols;
    const ch = 512 / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const grd = ctx.createLinearGradient(x * cw, y * ch, (x + 1) * cw, (y + 1) * ch);
        grd.addColorStop(0, "#16408f");
        grd.addColorStop(1, "#0c2a66");
        ctx.fillStyle = grd;
        ctx.fillRect(x * cw + 2, y * ch + 2, cw - 4, ch - 4);
        ctx.fillStyle = "rgba(200,215,240,0.35)";
        ctx.fillRect(x * cw + cw * 0.33, y * ch + 2, 1, ch - 4);
        ctx.fillRect(x * cw + cw * 0.66, y * ch + 2, 1, ch - 4);
      }
    }
    ctx.strokeStyle = "#c9d3e3";
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, 256, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.disposables.push(tex);
    return tex;
  }

  private buildRoof() {
    const pitch = THREE.MathUtils.degToRad(30);

    // Tejado: dos aguas de teja oscura
    const roofGeo = new THREE.BoxGeometry(16, 0.25, 7.2);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x5a2f22, roughness: 0.85, metalness: 0.05 });
    const front = new THREE.Mesh(roofGeo, roofMat);
    front.position.set(0, 0, 3.1);
    front.rotation.x = pitch;
    const back = new THREE.Mesh(roofGeo, roofMat);
    back.position.set(0, 0, -3.1);
    back.rotation.x = -pitch;

    // Ondas de teja: líneas sobre el agua frontal
    const ridgeGeo = new THREE.CylinderGeometry(0.22, 0.22, 16.4, 12);
    const ridge = new THREE.Mesh(ridgeGeo, roofMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.set(0, 1.85, 0);

    // Fachada
    const wallGeo = new THREE.BoxGeometry(15, 6, 11);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.95 });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set(0, -4.6, 0);

    // Paneles: 2 filas x 6 columnas sobre el agua frontal
    const panelGeo = new THREE.BoxGeometry(2.1, 0.1, 3.0);
    const panelMat = new THREE.MeshPhysicalMaterial({
      map: this.cellTexture(),
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.2,
    });
    const panels = new THREE.InstancedMesh(panelGeo, panelMat, 12);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, 0, 0));
    const s = new THREE.Vector3(1, 1, 1);
    let i = 0;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 6; col++) {
        const x = -6.6 + col * 2.25 + 0.4;
        const along = 1.75 - row * 3.15; // a lo largo de la pendiente
        const p = new THREE.Vector3(x, 0.24, along).applyQuaternion(q).add(new THREE.Vector3(0, 0, 3.1));
        m.compose(p, q, s);
        panels.setMatrixAt(i++, m);
      }
    }
    panels.instanceMatrix.needsUpdate = true;

    this.rig.add(back, wall, front, ridge, panels);
    this.rig.position.set(4.5, -3.2, 0);
    this.rig.rotation.y = -0.55;
    this.disposables.push(roofGeo, roofMat, ridgeGeo, wallGeo, wallMat, panelGeo, panelMat);
    return panels;
  }

  // ---------------------------------------------------------------- runtime
  setProgress(p: number) {
    this.target.progress = THREE.MathUtils.clamp(p, 0, 1);
    if (!this.running) this.renderOnce();
  }

  setPointer(x: number, y: number) {
    this.target.px = x;
    this.target.py = y;
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = parent?.clientWidth ?? window.innerWidth;
    const h = parent?.clientHeight ?? window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // En móvil (vertical) alejamos y bajamos el encuadre para que el tejado quede debajo del texto
    const portrait = w / h < 0.9;
    this.portrait = portrait;
    this.camera.fov = portrait ? 48 : 32;
    this.camera.position.set(0, portrait ? 1 : 2.5, portrait ? 40 : 36);
    this.camera.updateProjectionMatrix();
    this.rig.position.set(portrait ? 0 : 5.5, portrait ? -9.5 : -3.6, portrait ? -6 : 0);
    if (!this.running) this.renderOnce();
  }

  private update(dt: number) {
    const k = this.opts.reducedMotion ? 1 : 1 - Math.pow(0.0015, dt);
    this.current.progress += (this.target.progress - this.current.progress) * k;
    this.current.px += (this.target.px - this.current.px) * k;
    this.current.py += (this.target.py - this.current.py) * k;
    const p = this.current.progress;

    // El sol sale detrás del tejado (a la derecha) y sube; en vertical, centrado sobre la casa
    const angle = THREE.MathUtils.lerp(-0.12, 0.9, p);
    const sunX = this.portrait ? 4 + p * 6 : 24 + p * 8;
    const sunPos = new THREE.Vector3(sunX, Math.sin(angle) * 58 - 4, -90);
    this.sun.position.copy(sunPos);
    const sunColor = new THREE.Color(0xffb347).lerp(new THREE.Color(0xfff6dc), THREE.MathUtils.smoothstep(p, 0.35, 1));
    (this.sun.material as THREE.MeshBasicMaterial).color.copy(sunColor);
    this.sunGlow.material.opacity = 0.65 + p * 0.35;

    this.sky.material.uniforms.uProgress.value = p;
    this.sky.material.uniforms.uSunDir.value.copy(sunPos).normalize();
    this.stars.material.opacity = THREE.MathUtils.clamp(1 - p * 2.2, 0, 1);

    this.sunLight.position.copy(sunPos);
    this.sunLight.intensity = 0.4 + p * 2.6;
    this.sunLight.color.copy(sunColor);
    this.hemi.intensity = 0.25 + p * 0.9;

    // Parallax: la cámara se mueve un poco con el dedo o el ratón
    this.camera.position.x = this.current.px * 2.2;
    this.camera.lookAt(this.current.px * 0.6, 1 + this.current.py * 0.8, 0);
    this.rig.rotation.y = -0.55 + this.current.px * 0.08 + p * 0.12;
  }

  private renderOnce() {
    this.update(1);
    this.renderer.render(this.scene, this.camera);
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.05);
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
  };

  start() {
    if (this.running || this.opts.reducedMotion) {
      this.renderOnce();
      return;
    }
    this.running = true;
    this.timer.reset();
    this.loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.stop();
    this.timer.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.panels.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

/** ?3d=forzar en la URL activa el 3D aunque el navegador no tenga GPU (para pruebas y capturas). */

