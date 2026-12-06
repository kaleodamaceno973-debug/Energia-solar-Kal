import './styles.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CATEGORIAS, MAIS_PEDIDOS, LOJA, eur } from './data.js';
import { createHero3D } from './hero3d.js';
import MONTAGEM from './montagem.json';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
root.classList.add('js');
if (reduced) root.classList.add('reduced');

const ALL = CATEGORIAS.flatMap((c) => c.itens.map((it) => ({ ...it, cat: c.id })));
const byName = new Map(ALL.map((i) => [i.nome, i]));
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

/* =========================================================
   Scroll suave (Lenis) sincronizado com ScrollTrigger
   ========================================================= */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

// âncoras internas
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  const el = id === '#topo' ? document.body : $(id);
  if (!el) return;
  e.preventDefault();
  closeMobileMenu();
  if (lenis) lenis.scrollTo(id === '#topo' ? 0 : el, { offset: -10, duration: 1.6 });
  else (id === '#topo' ? window.scrollTo({ top: 0 }) : el.scrollIntoView());
});

/* =========================================================
   Render: mais pedidos, combos, cardápio
   ========================================================= */
function priceHTML(it) {
  if (it.preco == null) return `<span class="price">Elige 2 sabores</span>`;
  return `<span class="price">${it.de ? `<s>${eur(it.de)}</s>` : ''}${eur(it.preco)}</span>`;
}
function addBtn(it, cls = 'add') {
  if (it.preco == null) return `<a class="${cls}" href="${LOJA.tel}" aria-label="Pedir ${esc(it.nome)} por teléfono">${plus}</a>`;
  return `<button class="${cls}" data-add="${esc(it.nome)}" aria-label="Añadir ${esc(it.nome)} al pedido">${plus}</button>`;
}

const picksEl = $('[data-picks]');
picksEl.innerHTML = MAIS_PEDIDOS.map((n) => byName.get(n)).filter(Boolean).map((it, i) => `
  <article class="pick">
    <div class="pick__inner" data-tilt>
      ${it.tag ? `<span class="tag ${it.tag === 'Vegana' ? 'tag--green' : ''}">${esc(it.tag)}</span>` : i === 1 ? '<span class="tag">La más pedida</span>' : ''}
      <div class="pick__media"><img src="${it.img}" alt="${esc(it.nome)}" loading="lazy" width="400" height="400" /></div>
      <div class="pick__body">
        <h3>${esc(it.nome)}</h3>
        <p>${esc(it.desc)}</p>
        <div class="price-row">${priceHTML(it)}${addBtn(it)}</div>
      </div>
      <span class="pick__glare"></span>
    </div>
  </article>`).join('');

const combos = CATEGORIAS.find((c) => c.id === 'combos').itens;
$('[data-combos]').innerHTML = combos.map((it) => `
  <article class="combo" data-reveal-card>
    <div class="combo__body">
      <div>
        <h3>${esc(it.nome)}</h3>
        <p>${esc(it.desc)}</p>
      </div>
      <div>
        ${it.de ? `<span class="combo__save">Ahorra ${eur(it.de - it.preco)}</span>` : ''}
        <div class="price-row" style="margin-top:14px">${priceHTML(it)}${addBtn(it)}</div>
      </div>
    </div>
    <div class="combo__media"><img src="${it.img}" alt="${esc(it.nome)}" loading="lazy" data-parallax /></div>
  </article>`).join('');

const tabsEl = $('[data-tabs]');
const menuEl = $('[data-menu]');
const MENU_CATS = CATEGORIAS.filter((c) => c.id !== 'combos');
tabsEl.innerHTML = `<span class="tabs__pill" aria-hidden="true"></span>` + MENU_CATS.map((c, i) =>
  `<button class="tab" role="tab" id="tab-${c.id}" aria-controls="carta-lista" aria-selected="${i === 0}" data-tab="${c.id}">${esc(c.nome)}</button>`).join('');
menuEl.id = 'carta-lista';
menuEl.setAttribute('role', 'tabpanel');

function itemHTML(it) {
  const tag = it.tag ? `<span class="item__tag">${esc(it.tag)}</span>` : '';
  return `<article class="item ${it.img ? '' : 'item--noimg'}">
    <div>
      <h3>${esc(it.nome)}${tag}</h3>
      ${it.desc ? `<p>${esc(it.desc)}</p>` : ''}
      <div class="price-row">${priceHTML(it)}${addBtn(it)}</div>
    </div>
    ${it.img ? `<div class="item__media"><img src="${it.img}" alt="${esc(it.nome)}" loading="lazy" width="216" height="216" /></div>` : ''}
  </article>`;
}

let currentCat = null;
function movePill(btn) {
  const pill = $('.tabs__pill', tabsEl);
  pill.style.width = btn.offsetWidth + 'px';
  pill.style.transform = `translateX(${btn.offsetLeft}px)`;
}
function showCat(id, animate = true) {
  if (id === currentCat) return;
  currentCat = id;
  const cat = MENU_CATS.find((c) => c.id === id);
  $$('.tab', tabsEl).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
  const btn = $(`[data-tab="${id}"]`, tabsEl);
  movePill(btn);
  menuEl.setAttribute('aria-labelledby', btn.id);
  tabsEl.scrollTo({ left: btn.offsetLeft - (tabsEl.clientWidth - btn.offsetWidth) / 2, behavior: animate ? 'smooth' : 'auto' });
  const render = () => {
    menuEl.innerHTML = cat.itens.map(itemHTML).join('');
    ScrollTrigger.refresh();
    if (animate && !reduced) gsap.from(menuEl.children, { y: 40, opacity: 0, rotateX: -12, duration: 0.7, stagger: 0.045, ease: 'power3.out', clearProps: 'all' });
  };
  if (animate && !reduced && menuEl.children.length) {
    gsap.to(menuEl.children, { y: -16, opacity: 0, duration: 0.22, stagger: 0.015, ease: 'power2.in', onComplete: render });
  } else render();
}
tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) showCat(b.dataset.tab); });
tabsEl.addEventListener('keydown', (e) => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const tabs = $$('.tab', tabsEl);
  const i = tabs.findIndex((t) => t.dataset.tab === currentCat);
  const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
  next.focus(); showCat(next.dataset.tab);
});
showCat('pizzas', false);
addEventListener('resize', () => movePill($(`[data-tab="${currentCat}"]`, tabsEl)));
document.fonts?.ready.then(() => movePill($(`[data-tab="${currentCat}"]`, tabsEl)));

/* =========================================================
   Sacola
   ========================================================= */
const CART_KEY = 'los-italianos-pedido';
let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]').filter((c) => byName.has(c.nome)); } catch { cart = []; }
const cartEl = $('[data-cart]');
const toastEl = $('[data-toast]');
let toastT;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-show');
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
}
function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} renderCart(); }
function renderCart() {
  const count = cart.reduce((s, c) => s + c.qtd, 0);
  $$('[data-cart-count]').forEach((b) => (b.textContent = count));
  const total = cart.reduce((s, c) => s + byName.get(c.nome).preco * c.qtd, 0);
  $('[data-cart-total]').textContent = eur(total);
  $('[data-cart-list]').innerHTML = cart.length ? cart.map((c) => `
    <li><div><b>${esc(c.nome)}</b><br /><small class="price">${eur(byName.get(c.nome).preco * c.qtd)}</small></div>
    <div class="cart__qty"><button data-dec="${esc(c.nome)}" aria-label="Quitar uno">−</button><span>${c.qtd}</span><button data-inc="${esc(c.nome)}" aria-label="Añadir uno">+</button></div></li>`).join('')
    : '<li class="empty">Tu pedido está vacío.<br />Elige algo de la carta.</li>';
}
function addToCart(nome, from) {
  const found = cart.find((c) => c.nome === nome);
  found ? found.qtd++ : cart.push({ nome, qtd: 1 });
  saveCart();
  toast(`Añadido: ${nome}`);
  const badge = $('.nav [data-cart-count]');
  if (!reduced) {
    gsap.fromTo(badge, { scale: 1.8 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, .4)' });
    if (from) flyDot(from, badge);
  }
}
function flyDot(from, to) {
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const dot = document.createElement('span');
  dot.style.cssText = `position:fixed;z-index:96;left:${a.left + a.width / 2 - 8}px;top:${a.top + a.height / 2 - 8}px;width:16px;height:16px;border-radius:50%;background:#f7a823;pointer-events:none;box-shadow:0 0 20px #f7a823`;
  document.body.appendChild(dot);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap.timeline({ onComplete: () => dot.remove() })
    .to(dot, { x: dx, duration: 0.75, ease: 'power1.inOut' }, 0)
    .to(dot, { y: dy, duration: 0.75, ease: 'back.in(1.6)' }, 0)
    .to(dot, { scale: 0.3, opacity: 0.4, duration: 0.2 }, 0.55);
}
function openCart() { cartEl.classList.add('is-open'); cartEl.setAttribute('aria-hidden', 'false'); lenis?.stop(); $('.cart__panel [data-cart-close]').focus(); }
function closeCart() { cartEl.classList.remove('is-open'); cartEl.setAttribute('aria-hidden', 'true'); lenis?.start(); }
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) { addToCart(add.dataset.add, add); return; }
  if (e.target.closest('[data-cart-open]')) return openCart();
  if (e.target.closest('[data-cart-close]')) return closeCart();
  const inc = e.target.closest('[data-inc]');
  const dec = e.target.closest('[data-dec]');
  if (inc || dec) {
    const c = cart.find((x) => x.nome === (inc || dec).dataset[inc ? 'inc' : 'dec']);
    if (!c) return;
    c.qtd += inc ? 1 : -1;
    if (c.qtd <= 0) cart = cart.filter((x) => x !== c);
    saveCart();
  }
});
$('[data-cart-checkout]').addEventListener('click', () => {
  if (!cart.length || !navigator.clipboard) return;
  const txt = cart.map((c) => `${c.qtd}x ${c.nome}`).join('\n');
  navigator.clipboard.writeText(txt).then(() => toast('Pedido copiado: tenlo a mano al llamar'), () => {});
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeCart(); closeMobileMenu(); } });
renderCart();

/* =========================================================
   Nav + menu mobile
   ========================================================= */
const nav = $('[data-nav]');
let navHidden = false;
const burger = $('[data-menu-toggle]');
const mobileMenu = $('[data-mobile-menu]');
function closeMobileMenu() {
  if (!mobileMenu.classList.contains('is-open')) return;
  mobileMenu.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); lenis?.start();
}
burger.addEventListener('click', () => {
  const open = !mobileMenu.classList.contains('is-open');
  mobileMenu.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  open ? lenis?.stop() : lenis?.start();
  if (open && !reduced) gsap.from($$('a', mobileMenu), { yPercent: 80, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'power3.out', delay: 0.15 });
});
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    nav.classList.toggle('is-scrolled', y > 40);
    const hide = self.direction === 1 && y > 500 && !mobileMenu.classList.contains('is-open');
    if (hide !== navHidden) {
      navHidden = hide;
      nav.classList.toggle('is-hidden', hide);
      gsap.to(nav, { yPercent: hide ? -110 : 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    }
  },
});
const navLinks = $$('.nav__pill a');
['#topo', '#favoritos', '#la-masa', '#historia', '#menus', '#carta'].forEach((id) => {
  const el = id === '#topo' ? $('.hero') : $(id);
  ScrollTrigger.create({
    trigger: el, start: 'top 50%', end: 'bottom 50%',
    onToggle: (s) => s.isActive && navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === id)),
  });
});
$('[data-year]').textContent = new Date().getFullYear();

/* =========================================================
   Carrossel "mais pedidos": arraste, botões, progresso
   ========================================================= */
(() => {
  const rail = picksEl;
  const bar = $('[data-picks-bar]');
  const step = () => (rail.querySelector('.pick')?.offsetWidth || 300) + 20;
  $('[data-picks-prev]').addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('[data-picks-next]').addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
  const upd = () => {
    const max = rail.scrollWidth - rail.clientWidth;
    const p = max > 0 ? rail.scrollLeft / max : 1;
    bar.style.transform = `scaleX(${0.15 + p * 0.85})`;
  };
  rail.addEventListener('scroll', upd, { passive: true });
  upd();
  // arrastar com mouse (no toque o scroll nativo já funciona)
  let down = false, sx = 0, sl = 0, moved = false;
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 5 && !moved) { moved = true; rail.classList.add('is-drag'); }
    if (moved) rail.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (moved) {
      rail.classList.remove('is-drag');
      const s = step();
      rail.scrollTo({ left: Math.round(rail.scrollLeft / s) * s, behavior: 'smooth' });
    }
  });
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') rail.scrollBy({ left: step(), behavior: 'smooth' });
    if (e.key === 'ArrowLeft') rail.scrollBy({ left: -step(), behavior: 'smooth' });
  });
})();

/* =========================================================
   Tilt 3D + magnético + cursor (apenas ponteiro fino)
   ========================================================= */
if (finePointer && !reduced) {
  $$('[data-tilt]').forEach((card) => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      rx((0.5 - py) * 14); ry((px - 0.5) * 16);
      card.style.setProperty('--gx', px * 100 + '%');
      card.style.setProperty('--gy', py * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
  $$('.magnetic').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
  const cursor = $('.cursor');
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
  const cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
  addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); }, { passive: true });
  document.addEventListener('pointerover', (e) => cursor.classList.toggle('is-hover', !!e.target.closest('a,button,[data-tilt]')));
}

/* =========================================================
   Seção "processo": peças reais (queijo e manjericão) da foto
   ========================================================= */
const piecesEl = $('[data-pieces]');
piecesEl.innerHTML = MONTAGEM.pieces.map((p) =>
  `<img src="/img/montagem/${p.f}.webp" alt="" loading="lazy" data-kind="${p.k}" style="left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.h}%" />`).join('');

/* =========================================================
   Divisão de texto por palavras (máscara)
   ========================================================= */
function splitWords(el) {
  if (el.dataset.splitDone) return $$('.line > span', el);
  el.dataset.splitDone = '1';
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'line';
          w.style.display = 'inline-block';
          w.style.verticalAlign = 'top';
          const inner = document.createElement('span');
          inner.textContent = part;
          w.appendChild(inner);
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
  return $$('.line > span', el);
}

/* =========================================================
   Hero 3D + intro
   ========================================================= */
const hero3d = createHero3D($('[data-hero-canvas]'), { reduced });
if (!hero3d) root.classList.add('no-webgl');

function heroIntro() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero__title .line > span', { yPercent: 115, rotate: 4, duration: 1.4, stagger: 0.1 }, 0.1)
    .from('[data-hero-eyebrow] span', { y: 20, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.3)
    .to('[data-hero-fade]', { opacity: 1, duration: 1 }, 0.6)
    .from('[data-hero-fade]', { y: 24, duration: 1, stagger: 0.1 }, 0.6)
    .to('[data-hero-feats] > li', { opacity: 1, duration: 0.8, stagger: 0.08 }, 0.9)
    .from('[data-hero-feats] > li', { y: 20, duration: 0.8, stagger: 0.08 }, 0.9)
    .to('.hero__lines path', { strokeDashoffset: 0, duration: 2.6, stagger: 0.2, ease: 'power2.inOut' }, 0.2)
    .from('.stamp', { scale: 0, rotate: -120, duration: 1.4, ease: 'back.out(1.6)' }, 0.9)
    .from('.nav', { opacity: 0, duration: 1, clearProps: 'opacity' }, 0.4);
  if (hero3d) {
    const o = { v: 0 };
    tl.to(o, { v: 1, duration: 2.6, ease: 'power2.inOut', onUpdate: () => hero3d.setIntro(o.v) }, 0);
  }
  return tl;
}

/* =========================================================
   Animações ligadas ao scroll
   ========================================================= */
function scrollAnimations() {
  const mm = gsap.matchMedia();

  mm.add({ motion: '(prefers-reduced-motion: no-preference)', mobile: '(max-width: 760px)' }, (ctx) => {
    const { mobile } = ctx.conditions;

    // hero sai de cena
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => hero3d?.setScroll(s.progress) } })
      .to('.hero__content', { yPercent: -18, opacity: 0, ease: 'none' }, 0)
      .to('.stamp', { y: -120, rotate: 90, ease: 'none' }, 0)
      .to('.hero__glow', { opacity: 0.3, ease: 'none' }, 0);

    // marquee infinito que acelera com o scroll
    const track = $('[data-marquee]');
    if (!track.dataset.cloned) { track.innerHTML += track.innerHTML; track.dataset.cloned = '1'; }
    const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    // um único tick decai o "boost" — sem criar tweens a cada evento de scroll
    let boost = 0, dir = 1;
    ScrollTrigger.create({
      onUpdate: (s) => {
        boost = Math.max(boost, Math.min(Math.abs(s.getVelocity()) / 400, 6));
        dir = s.direction === -1 ? -1 : 1;
      },
    });
    const marqueeTick = () => {
      boost *= 0.93;
      if (boost < 0.01) boost = 0;
      loop.timeScale(dir * (1 + boost));
    };
    gsap.ticker.add(marqueeTick);

    // títulos com máscara por palavra
    $$('[data-split]').forEach((el) => {
      const words = splitWords(el);
      gsap.from(words, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 85%' } });
    });
    $$('[data-reveal]').forEach((el) => gsap.to(el, { opacity: 1, duration: 1, scrollTrigger: { trigger: el, start: 'top 88%' } }));

    // cards
    gsap.from('.pick', { y: 80, opacity: 0, rotateY: -14, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.picks__rail', start: 'top 82%' } });
    $$('[data-reveal-card]').forEach((card) => {
      gsap.from(card, { clipPath: 'inset(0 0 100% 0 round 22px)', y: 60, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 88%' } });
      const img = $('[data-parallax]', card);
      gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // contadores
    $$('[data-count]').forEach((el) => {
      const o = { v: 0 };
      const end = +el.dataset.count;
      const suf = el.dataset.suffix || '';
      gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => (el.textContent = Math.round(o.v) + suf) });
    });

    // ===== montagem da pizza real (pin + scrub) =====
    const steps = $$('.step');
    const build = $('[data-build]');
    const dough = $('[data-dough]');
    const sauce = $('[data-sauce]');
    const cheese = $$('[data-kind="queijo"]', piecesEl);
    const basil = $$('[data-kind="manjericao"]', piecesEl);
    const rnd = gsap.utils.random;
    const shuffled = gsap.utils.shuffle([...cheese]);
    const Z = mobile ? 0.6 : 1;

    gsap.set(build, { rotationX: 0, rotationZ: 0, scale: 0.7 });
    gsap.set(dough, { scale: 0.26, rotation: -160, force3D: true });
    gsap.set(sauce, { clipPath: 'circle(0% at 50% 50%)', rotation: -140 });
    gsap.set([...cheese, ...basil], { opacity: 0 });
    cheese.forEach((el) => gsap.set(el, { z: rnd(260, 420) * Z, y: rnd(-60, -20), rotation: rnd(-50, 50), scale: 1.25 }));
    basil.forEach((el) => gsap.set(el, { z: rnd(380, 520) * Z, y: rnd(-80, -30), x: rnd(-40, 40), rotation: rnd(-180, 180), scale: 1.3 }));
    gsap.set(steps, { opacity: 0, y: 30 });
    gsap.set('[data-aperture]', { clipPath: 'circle(8% at 50% 50%)' });

    const show = (i, at) => {
      if (i > 0) ptl.to(steps[i - 1], { opacity: 0, y: -30, duration: 0.35 }, at);
      ptl.to(steps[i], { opacity: 1, y: 0, duration: 0.45 }, at + 0.2);
    };
    const ptl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: '[data-process]', start: 'top top', end: () => '+=' + window.innerHeight * (mobile ? 4 : 4.6),
        pin: '.process__stage', scrub: mobile ? 0.35 : 0.8, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (s) => gsap.set('[data-meter]', { scaleY: s.progress }),
      },
    });
    ptl
      .to('[data-aperture]', { clipPath: 'circle(140% at 50% 50%)', duration: 1 }, 0)
      .to('.process__intro', { y: -40, opacity: 0.25, duration: 1 }, 0.4)
      .to('.process__orbit', { rotation: 120, duration: 9.5, ease: 'none' }, 0)
      .to(build, { scale: 1, rotationX: 52, rotationZ: -14, duration: 1.4 }, 0.2)
      // 1 — a bolinha de massa é aberta à mão
      .to('[data-flour]', { opacity: 1, scale: 1.05, duration: 0.5, ease: 'power1.out' }, 0.9)
      .to(dough, { scale: 0.55, rotation: -60, duration: 0.6, ease: 'power1.inOut' }, 1)
      .to(dough, { scale: 1.04, rotation: 15, duration: 0.7, ease: 'power2.out' }, 1.6)
      .to(dough, { scale: 1, rotation: 0, duration: 0.3, ease: 'power1.inOut' }, 2.3)
      .to('[data-flour]', { opacity: 0.4, duration: 0.4 }, 2.3);
    show(0, 1.0);
    // 2 — molho em espiral, do centro para fora
    ptl.to(sauce, { clipPath: 'circle(52% at 50% 50%)', rotation: 0, duration: 1.1, ease: 'power1.inOut' }, 2.7);
    show(1, 2.6);
    // 3 — mozzarella caindo pedaço a pedaço
    shuffled.forEach((el, i) => {
      const t = 3.9 + i * 0.07;
      ptl.to(el, { opacity: 1, duration: 0.15, ease: 'none' }, t)
        .to(el, { z: 0, y: 0, rotation: 0, scale: 1, duration: 0.45, ease: 'power3.in' }, t)
        .to(el, { scaleY: 0.92, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' }, t + 0.45);
    });
    show(2, 3.8);
    // 4 — manjericão
    basil.forEach((el, i) => {
      const t = 5.4 + i * 0.12;
      ptl.to(el, { opacity: 1, duration: 0.15, ease: 'none' }, t)
        .to(el, { z: 0, y: 0, x: 0, rotation: 0, scale: 1, duration: 0.6, ease: 'power2.inOut' }, t);
    });
    show(3, 5.3);
    // 5 — forno: brilho, calor e a borda dourando (vira a foto real)
    ptl.to(build, { rotationX: 38, rotationZ: 6, scale: 1.03, duration: 1.1 }, 6.5)
      .to('[data-glow]', { opacity: 1, scale: 1.15, duration: 0.8 }, 6.6)
      .to('[data-heat]', { opacity: 1, duration: 0.5 }, 6.7)
      .to('[data-heat]', { scale: 1.06, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 6.8)
      .to('[data-baked]', { opacity: 1, duration: 1, ease: 'power1.in' }, 7.0)
      .to('[data-flour]', { opacity: 0, duration: 0.4 }, 7.0)
      .to('[data-heat]', { opacity: 0, duration: 0.6 }, 7.9)
      .to('[data-glow]', { opacity: 0.35, scale: 1, duration: 0.8 }, 8)
      .to(build, { rotationX: 0, rotationZ: 0, scale: 1, duration: 1 }, 8.1)
      .to('.process__intro', { opacity: 1, y: 0, duration: 0.6 }, 8.6)
      .to('.process__orbit circle', { stroke: 'rgba(247,168,35,.5)', duration: 0.6 }, 8.6);
    show(4, 6.5);

    // ===== história: antes → depois (pin + scrub) =====
    const yearEl = $('[data-story-year]');
    const yr = { v: 0 };
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '[data-story]', start: 'top top', end: () => '+=' + window.innerHeight * 1.8, pin: '.story__stage', scrub: mobile ? 0.35 : 0.8, anticipatePin: 1, invalidateOnRefresh: true },
    })
      .from('.story__frame', { clipPath: 'inset(12% 10% round 28px)', duration: 0.5, ease: 'power2.out' }, 0)
      .to('.story__img--then', { scale: 1, duration: 2 }, 0)
      .to('[data-story-now]', { clipPath: 'inset(0 0 0 0%)', duration: 1.2, ease: 'power1.inOut' }, 0.5)
      .to('[data-story-handle]', { left: '0%', duration: 1.2, ease: 'power1.inOut' }, 0.5)
      .to('[data-story-now] img', { scale: 1, duration: 1.5 }, 0.5)
      .to(yr, { v: 1, duration: 1.2, ease: 'power1.inOut', onUpdate: () => { const t = yr.v < 0.5 ? 'Italia' : 'Llanes'; if (yearEl.textContent !== t) yearEl.textContent = t; } }, 0.5)
      .to('[data-chapter="0"]', { opacity: 0, y: -30, duration: 0.3 }, 0.8)
      .fromTo('[data-chapter="1"]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3 }, 1.05)
      .to('[data-story-handle]', { opacity: 0, duration: 0.2 }, 1.6);

    // experiências: entrada com máscara + parallax interno
    $$('[data-exp]').forEach((card, i) => {
      gsap.from(card, { clipPath: 'inset(100% 0 0 0 round 22px)', duration: 1.3, ease: 'expo.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: card, start: 'top 90%' } });
      gsap.fromTo($('img', card), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // CTA final: imagem abre com clip-path
    gsap.to('[data-final-img]', { clipPath: 'inset(0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'center center', scrub: true } });
    gsap.fromTo('[data-final-img] img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.footer__big', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 95%' } });

    return () => gsap.ticker.remove(marqueeTick);
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    $$('[data-count]').forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix || '')));
    $('[data-final-img]').style.clipPath = 'none';
  });
}

/* =========================================================
   Loader → início
   ========================================================= */
(function boot() {
  const num = $('[data-loader-num]');
  const circle = $('.loader__ring circle');
  const loader = $('.loader');
  if (reduced) {
    loader.remove(); root.classList.add('loaded'); hero3d?.setIntro(1); scrollAnimations(); return;
  }
  const o = { v: 0 };
  const ready = Promise.race([
    Promise.all([document.fonts?.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]),
    new Promise((r) => setTimeout(r, 4000)),
  ]);
  const fill = gsap.to(o, { v: 90, duration: 1.4, ease: 'power2.out', onUpdate: () => { num.textContent = Math.round(o.v); circle.style.strokeDashoffset = 277 - (277 * o.v) / 100; } });
  ready.then(() => {
    fill.kill();
    gsap.timeline()
      .to(o, { v: 100, duration: 0.4, ease: 'power2.out', onUpdate: () => { num.textContent = Math.round(o.v); circle.style.strokeDashoffset = 277 - (277 * o.v) / 100; } })
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '+=0.1')
      .add(() => {
        loader.remove(); root.classList.add('loaded'); lenis?.start();
        scrollAnimations(); heroIntro(); ScrollTrigger.refresh();
      }, '-=0.35');
  });
})();
