// Montagem da pizza desenhada num único <canvas>.
// Antes eram ~50 camadas DOM com sombras e clip-path animados, o que travava
// a rolagem. Aqui o GSAP só anima números e o canvas é redesenhado no máximo
// uma vez por quadro, e só quando algo mudou.
import { gsap } from 'gsap';

const BASE = '/img/montagem/';

export function createPizzaBuild(canvas, montage, { mobile = false } = {}) {
  const ctx = canvas.getContext('2d');
  const load = (f) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = BASE + f + '.webp';
    img.onload = () => { (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => onImg()); };
    return img;
  };
  const imgs = { dough: load('massa'), sauce: load('molho'), baked: load('assada') };

  // estado animado pelo GSAP (valores em fração do tamanho da pizza)
  const state = {
    flour: { a: 0, s: 1 },
    dough: { s: 0.26, r: -160 },
    sauce: { c: 0, r: -140 },
    baked: { a: 0 },
    heat: { a: 0, s: 1 },
    pieces: montage.pieces.map((p) => ({
      k: p.k, img: load(p.f),
      cx: (p.x + p.w / 2) / 100, cy: (p.y + p.h / 2) / 100, w: p.w / 100, h: p.h / 100,
      o: 0, z: 0, x: 0, y: 0, r: 0, s: 1, sy: 1,
    })),
  };

  let S = 0, dpr = 1, dirty = true;
  // camada em cache: massa + molho + peças já pousadas (só refeita quando muda)
  const cache = document.createElement('canvas');
  const cctx = cache.getContext('2d');
  let cacheKey = '';
  const resize = () => {
    const w = canvas.clientWidth;
    if (!w) return;
    dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    // as fotos têm 900px: acima disso não ganha nitidez, só custo
    const px = Math.min(Math.round(w * dpr), 960);
    if (canvas.width !== px) { canvas.width = canvas.height = px; cache.width = cache.height = px; cacheKey = ''; }
    S = px;
    invalidate();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  function invalidate() { dirty = true; }
  const onImg = () => { cacheKey = ''; invalidate(); };
  const ready = (img) => img.complete && img.naturalWidth > 0;
  const rad = Math.PI / 180;

  function drawCentered(c, img, scale, rot) {
    c.save();
    c.translate(S / 2, S / 2);
    if (rot) c.rotate(rot * rad);
    c.scale(scale, scale);
    c.drawImage(img, -S / 2, -S / 2, S, S);
    c.restore();
  }
  function drawPiece(c, p) {
    const k = p.s * (1 + p.z * 0.8);
    c.save();
    c.globalAlpha = p.o;
    c.translate((p.cx + p.x) * S, (p.cy + p.y - p.z * 0.22) * S);
    if (p.r) c.rotate(p.r * rad);
    c.scale(k, k * p.sy);
    c.drawImage(p.img, (-p.w * S) / 2, (-p.h * S) / 2, p.w * S, p.h * S);
    c.restore();
  }
  const landed = (p) => p.o >= 0.999 && p.z === 0 && p.y === 0 && p.x === 0 && p.r === 0 && p.s === 1 && p.sy === 1 && ready(p.img);
  function drawBase(c, st) {
    if (ready(imgs.dough)) drawCentered(c, imgs.dough, st.dough.s, st.dough.r);
    if (st.sauce.c > 0.001 && ready(imgs.sauce)) {
      c.save();
      c.beginPath();
      c.arc(S / 2, S / 2, S * st.sauce.c, 0, Math.PI * 2);
      c.clip();
      drawCentered(c, imgs.sauce, 1, st.sauce.r);
      c.restore();
    }
  }

  function draw() {
    if (!dirty || !S) return;
    dirty = false;
    const st = state;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, S, S);

    // farinha
    if (st.flour.a > 0.001) {
      const r = S * 0.54 * st.flour.s;
      const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, r);
      g.addColorStop(0, `rgba(255,250,240,${0.35 * st.flour.a})`);
      g.addColorStop(0.64, `rgba(255,250,240,${0.12 * st.flour.a})`);
      g.addColorStop(1, 'rgba(255,250,240,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
    }

    if (st.baked.a < 1) {
      const baseStatic = st.dough.s === 1 && st.dough.r === 0 && st.sauce.r === 0 && st.sauce.c >= 0.52 && ready(imgs.dough) && ready(imgs.sauce);
      if (baseStatic) {
        // massa e molho parados: usa o cache e só desenha as peças em movimento
        let key = '';
        for (let i = 0; i < st.pieces.length; i++) key += landed(st.pieces[i]) ? '1' : '0';
        if (key !== cacheKey) {
          cctx.setTransform(1, 0, 0, 1, 0, 0);
          cctx.clearRect(0, 0, S, S);
          drawBase(cctx, st);
          st.pieces.forEach((p, i) => { if (key[i] === '1') drawPiece(cctx, p); });
          cacheKey = key;
        }
        ctx.drawImage(cache, 0, 0);
        st.pieces.forEach((p, i) => { if (key[i] === '0' && p.o > 0.001 && ready(p.img)) drawPiece(ctx, p); });
      } else {
        drawBase(ctx, st);
        for (const p of st.pieces) if (p.o > 0.001 && ready(p.img)) drawPiece(ctx, p);
      }
    }

    // pizza assada por cima
    if (st.baked.a > 0.001 && ready(imgs.baked)) {
      ctx.globalAlpha = Math.min(1, st.baked.a);
      drawCentered(ctx, imgs.baked, 1, 0);
      ctx.globalAlpha = 1;
    }

    // anel de calor do forno
    if (st.heat.a > 0.001) {
      const r = (S / 2) * st.heat.s;
      const g = ctx.createRadialGradient(S / 2, S / 2, r * 0.55, S / 2, S / 2, r * 0.8);
      g.addColorStop(0, 'rgba(255,170,60,0)');
      g.addColorStop(0.6, `rgba(255,110,20,${0.55 * st.heat.a})`);
      g.addColorStop(1, 'rgba(255,60,0,0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  gsap.ticker.add(draw);
  resize();

  return {
    state,
    invalidate,
    destroy() { gsap.ticker.remove(draw); ro.disconnect(); },
  };
}
