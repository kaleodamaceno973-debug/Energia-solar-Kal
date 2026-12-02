import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import type { HeroGL } from './three/hero3d';
import type { OrbGL } from './three/orb3d';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}
const webgl = hasWebGL();
if (!webgl) root.classList.add('no-webgl');

window.scrollTo(0, 0);

/* ------------------------------------------------------------------ */
/* Lenis (scroll suave) sincronizado con ScrollTrigger                 */
/* ------------------------------------------------------------------ */
let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ autoRaf: false, lerp: 0.12, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

/* ------------------------------------------------------------------ */
/* Header, progreso de scroll, menú y anclas                           */
/* ------------------------------------------------------------------ */
const header = $('#header')!;
const menu = $('#menu')!;
const menuBtn = $<HTMLButtonElement>('#menuBtn')!;
let menuOpen = false;

let hdrScrolled = false;
let hdrHidden = false;
let vh = window.innerHeight;
ScrollTrigger.addEventListener('refreshInit', () => (vh = window.innerHeight));
ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate(self) {
    const y = self.scroll();
    const sc = y > 40;
    const hid = !menuOpen && self.direction === 1 && y > vh * 0.8;
    if (sc !== hdrScrolled) header.classList.toggle('is-scrolled', (hdrScrolled = sc));
    if (hid !== hdrHidden) header.classList.toggle('is-hidden', (hdrHidden = hid));
  },
});
gsap.to('.scroll-progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

function setMenu(open: boolean, focusBack = true) {
  if (open === menuOpen) return;
  menuOpen = open;
  root.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu.setAttribute('aria-hidden', String(!open));
  menu.toggleAttribute('inert', !open);
  const r = menuBtn.getBoundingClientRect();
  const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  gsap.killTweensOf(['.menu__panel', '.menu__label', '.menu__info']);
  if (open) {
    lenis?.stop();
    gsap.fromTo('.menu__panel', { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: reduce ? 0 : 0.9, ease: 'expo.inOut' });
    if (!reduce) {
      gsap.fromTo('.menu__label', { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: 'expo.out', delay: 0.3 });
      gsap.fromTo('.menu__info', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.6 });
    }
    $<HTMLAnchorElement>('.menu__list a')?.focus({ preventScroll: true });
  } else {
    gsap.to('.menu__panel', { clipPath: `circle(0% at ${at})`, duration: reduce ? 0 : 0.7, ease: 'expo.inOut' });
    if (!root.classList.contains('is-loading')) lenis?.start();
    if (focusBack) menuBtn.focus({ preventScroll: true });
  }
}
menuBtn.addEventListener('click', () => setMenu(!menuOpen));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOpen) setMenu(false);
});

document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href')!;
  if (id.length < 2) return;
  const target = document.querySelector<HTMLElement>(id);
  if (!target) return;
  e.preventDefault();
  const wasOpen = menuOpen;
  setMenu(false, false);
  const go = () => {
    if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  };
  wasOpen ? gsap.delayedCall(0.45, go) : go();
});

/* ------------------------------------------------------------------ */
/* Cursor + botones magnéticos (solo puntero fino)                     */
/* ------------------------------------------------------------------ */
function initPointerFX() {
  if (!finePointer || reduce) return;
  const cursor = $('.cursor')!;
  const dot = $('.cursor__dot')!;
  const ring = $('.cursor__ring')!;
  const dx = gsap.quickSetter(dot, 'x', 'px');
  const dy = gsap.quickSetter(dot, 'y', 'px');
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    root.classList.add('has-cursor');
    dx(e.clientX);
    dy(e.clientY);
    rx(e.clientX);
    ry(e.clientY);
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    if ((e.target as Element).closest('a, button, [data-tilt]')) cursor.classList.add('is-hover');
  });
  document.addEventListener('pointerout', (e) => {
    if ((e.target as Element).closest('a, button, [data-tilt]')) cursor.classList.remove('is-hover');
  });
  document.addEventListener('pointerleave', () => root.classList.remove('has-cursor'));

  $$('.magnetic').forEach((el) => {
    const mx = gsap.quickTo(el, '--tx', { duration: 0.6, ease: 'power3' });
    const my = gsap.quickTo(el, '--ty', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - (r.left + r.width / 2)) * 0.25);
      my((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener('pointerleave', () => {
      mx(0);
      my(0);
    });
  });
}

/* ------------------------------------------------------------------ */
/* HERO                                                                */
/* ------------------------------------------------------------------ */
let heroGL: HeroGL | null = null;
let brandSplit: SplitText | null = null;

function startHeroGL() {
  if (!webgl || reduce) return;
  import('./three/hero3d').then(({ createHeroGL }) => {
    heroGL = createHeroGL($<HTMLCanvasElement>('#heroGL')!);
    if (!heroGL) root.classList.add('no-webgl');
  });
}

function heroIntro() {
  const tl = gsap.timeline();
  brandSplit = SplitText.create('.hero__brand .hb', { type: 'chars', charsClass: 'char', mask: 'chars' });
  $('.hb--b')?.classList.add('is-split');
  const title = SplitText.create('[data-hero="title"]', { type: 'lines', mask: 'lines', linesClass: 'line' });
  tl.fromTo('.hero__img', { scale: 1.35 }, { scale: 1.06, duration: 2.6, ease: 'expo.out' }, 0)
    .from('.hero__mouse', { autoAlpha: 0, duration: 1.4, ease: 'power2.out' }, 0)
    .from(brandSplit.chars, { yPercent: 120, duration: 1.4, stagger: 0.05, ease: 'expo.out' }, 0.15)
    .from('.header > *', { y: -40, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', clearProps: 'transform' }, 0.5)
    .from('[data-hero="kicker"]', { autoAlpha: 0, y: 20, duration: 0.9, ease: 'power3.out' }, 0.55)
    .from(title.lines, { yPercent: 110, duration: 1.1, stagger: 0.09, ease: 'expo.out' }, 0.6)
    .from('[data-hero="lead"]', { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power3.out' }, 0.8)
    .from('[data-hero="ctas"] > *', { autoAlpha: 0, y: 24, stagger: 0.1, duration: 0.9, ease: 'power3.out' }, 0.9)
    .from('[data-hero="stats"] li', { autoAlpha: 0, x: 30, stagger: 0.1, duration: 0.9, ease: 'power3.out' }, 1)
    .from('[data-hero="scroll"]', { autoAlpha: 0, duration: 0.9 }, 1.2)
    .from('#heroGL', { autoAlpha: 0, duration: 1.6 }, 0.6)
    .add(() => title.revert())
    .add(() => {
      brandSplit?.revert();
      brandSplit = null;
      $('.hb--b')?.classList.remove('is-split');
    }, '+=0.2');
  return tl;
}

function heroScroll() {
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.4,
      onUpdate: (self) => heroGL?.setScroll(self.progress),
    },
  });
  tl.to('.hero__media', { yPercent: 18 }, 0)
    .to('.hero__brand', { yPercent: -35, scale: 1.12, autoAlpha: 0.1 }, 0)
    .to('.hero__bottom', { y: -90, autoAlpha: 0 }, 0);

  // parallax con ratón y toque
  const hero = $('.hero')!;
  const mx = gsap.quickTo('.hero__mouse', 'x', { duration: 1.4, ease: 'power3' });
  const my = gsap.quickTo('.hero__mouse', 'y', { duration: 1.4, ease: 'power3' });
  const bx = gsap.quickTo('.hero__brand', 'x', { duration: 1.6, ease: 'power3' });
  const move = (cx: number, cy: number) => {
    const nx = (cx / window.innerWidth) * 2 - 1;
    const ny = (cy / window.innerHeight) * 2 - 1;
    mx(-nx * 22);
    my(-ny * 14);
    bx(nx * 16);
    heroGL?.setPointer(nx, -ny);
  };
  hero.addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    if (t) move(t.clientX, t.clientY);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => move(window.innerWidth / 2, window.innerHeight / 2));
}

/* ------------------------------------------------------------------ */
/* LOADER (intro cinematográfica)                                      */
/* ------------------------------------------------------------------ */
async function runLoader() {
  const loader = $('#loader')!;
  const heroImg = $<HTMLImageElement>('.hero__img')!;
  const assets = Promise.all([document.fonts.ready, heroImg.decode().catch(() => undefined)]);
  const loaded = Promise.race([assets, new Promise((r) => setTimeout(r, 4500))]);

  const finish = () => {
    loader.classList.add('is-done');
    root.classList.remove('is-loading');
    lenis?.start();
    ScrollTrigger.refresh();
  };

  if (reduce) {
    await loaded;
    gsap.to(loader, { autoAlpha: 0, duration: 0.3, onComplete: finish });
    return;
  }

  const countEl = $('#loaderCount')!;
  const count = { v: 0 };
  const setCount = () => (countEl.textContent = String(Math.round(count.v)));
  const word = SplitText.create('.loader__word span', { type: 'chars', charsClass: 'char' });
  gsap.set(loader, { clipPath: 'inset(0% 0% 0% 0%)' });
  gsap.set(['.l-core', '.l-bolt'], { svgOrigin: '60 60' });
  gsap.set('.l-core', { scale: 0, opacity: 1 });

  const intro = gsap.timeline();
  intro
    .to('.loader__glow', { opacity: 1, duration: 1.4, ease: 'power2.out' }, 0)
    .to('.l-ring', { strokeDashoffset: 0, duration: 1.2, ease: 'power3.inOut' }, 0)
    .to('.l-core', { scale: 1, duration: 0.8, ease: 'back.out(1.8)' }, 0.35)
    .to('.l-bolt', { opacity: 1, duration: 0.06, repeat: 5, yoyo: true, ease: 'none' }, 0.85)
    .set('.l-bolt', { opacity: 1 }, 1.25)
    .fromTo(word.chars, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.04, ease: 'expo.out' }, 0.55)
    .to(count, { v: 88, duration: 1.7, ease: 'power1.inOut', onUpdate: setCount }, 0)
    .to('.loader__bar i', { scaleX: 0.88, duration: 1.7, ease: 'power1.inOut' }, 0);

  await Promise.all([loaded, intro.then(() => undefined)]);
  startHeroGL();

  const out = gsap.timeline({ onComplete: () => { word.revert(); finish(); } });
  out
    .to(count, { v: 100, duration: 0.35, onUpdate: setCount })
    .to('.loader__bar i', { scaleX: 1, duration: 0.35 }, '<')
    .to('.l-bolt', { scale: 1.25, duration: 0.25, ease: 'power2.out' }, '<')
    .to(word.chars, { yPercent: -110, duration: 0.55, stagger: 0.025, ease: 'power3.in' }, '+=0.05')
    .to(['.loader__mark', '.loader__meta', '.loader__bar'], { autoAlpha: 0, y: -24, duration: 0.45, ease: 'power2.in' }, '<')
    .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, '-=0.15')
    .add(heroIntro(), '-=0.8');
}

/* ------------------------------------------------------------------ */
/* Reveals genéricos                                                   */
/* ------------------------------------------------------------------ */
function initSplits() {
  $$('.split').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'line',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.15,
          stagger: 0.09,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none reverse' },
        });
      },
    });
  });
}

function initReveals() {
  const sel = [
    '.impact__head .eyebrow', '.impact__head .btn', '.stats li',
    '.panel .eyebrow', '.panel__lead', '.panel__text .btn', '.panel__figures p', '.chips li',
    '.savings__content .eyebrow', '.checks li', '.savings__content > .btn',
    '.section-head .eyebrow', '.guarantee',
    '.join__intro .eyebrow', '.join__lead', '.join__moment', '.join__intro > .btn', '.jblock',
    '.contact .eyebrow', '.contact__ctas', '.ccard', '.socials li', '.footer__inner > *',
  ].join(',');
  const els = $$(sel);
  gsap.set(els, { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch(els, {
    start: 'top 90%',
    onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.95, stagger: 0.08, ease: 'power3.out', overwrite: true }),
    onLeaveBack: (b) => gsap.to(b, { autoAlpha: 0, y: 40, duration: 0.45, ease: 'power2.in', overwrite: true }),
  });

  $$('.reveal-img').forEach((fig) => {
    const img = $('img', fig);
    const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 82%', toggleActions: 'play none none reverse' } });
    tl.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' })
      .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0.1);
  });

  $$<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    const o = { v: 0 };
    gsap.to(o, {
      v: end,
      duration: 2,
      ease: 'power2.out',
      onUpdate: () => (el.textContent = String(Math.round(o.v))),
      scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none reverse' },
    });
  });

  gsap.fromTo('.contact__media', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  gsap.from('.footer__giant', { yPercent: 50, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });
}

/* ------------------------------------------------------------------ */
/* Marquee con velocidad ligada al scroll                              */
/* ------------------------------------------------------------------ */
function initMarquee() {
  const tweens: gsap.core.Tween[] = [];
  $$('[data-marquee]').forEach((band) => {
    const track = $('.marquee__track', band)!;
    for (let i = 0; i < 3; i++) {
      const c = track.cloneNode(true) as HTMLElement;
      c.setAttribute('aria-hidden', 'true');
      band.appendChild(c);
    }
    const dir = Number(band.dataset.marquee);
    const tracks = $$('.marquee__track', band);
    const tw = dir > 0
      ? gsap.fromTo(tracks, { xPercent: 0 }, { xPercent: -100, duration: 28, ease: 'none', repeat: -1 })
      : gsap.fromTo(tracks, { xPercent: -100 }, { xPercent: 0, duration: 34, ease: 'none', repeat: -1 });
    tweens.push(tw);
  });
  let target = 1;
  let current = 1;
  const tick = () => {
    target += ((target > 0 ? 1 : -1) - target) * 0.04;
    const next = current + (target - current) * 0.1;
    if (Math.abs(next - current) < 0.001) return;
    current = next;
    tweens.forEach((t) => t.timeScale(current));
  };
  tweens.forEach((t) => t.pause());
  ScrollTrigger.create({
    trigger: '.marquee',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      const v = Math.min(Math.abs(self.getVelocity()) / 500, 5);
      target = self.direction * (1 + v);
    },
    onToggle: (self) => {
      tweens.forEach((t) => (self.isActive ? t.resume() : t.pause()));
      if (self.isActive) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    },
  });
}

/* ------------------------------------------------------------------ */
/* Servicios: orb 3D, cards con tilt, carrusel táctil                  */
/* ------------------------------------------------------------------ */
let orbGL: OrbGL | null = null;
function initImpact(mm: gsap.MatchMedia) {
  const orbEl = $('.orb')!;
  if (webgl && !reduce) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import('./three/orb3d').then(({ createOrbGL }) => {
        orbGL = createOrbGL($<HTMLCanvasElement>('#orbGL')!);
      });
    }, { rootMargin: '400px' });
    io.observe(orbEl);
    ScrollTrigger.create({ trigger: '.impact', start: 'top bottom', end: 'bottom top', onUpdate: (s) => orbGL?.setProgress(s.progress) });
    $('.impact')!.addEventListener('pointermove', (e) => {
      orbGL?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });
  }

  gsap.from('.orb', { scale: 0.6, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.orb', start: 'top 85%', toggleActions: 'play none none reverse' } });
  gsap.fromTo('.impact__glow', { scale: 0.6, opacity: 0 }, { scale: 1.1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.impact', start: 'top bottom', end: 'center center', scrub: 0.5 } });

  mm.add({ desktop: '(min-width: 1000px)', fine: '(hover: hover) and (pointer: fine)' }, (ctx) => {
    const { desktop, fine } = ctx.conditions as { desktop: boolean; fine: boolean };
    const cards = $$('.card');
    if (desktop) {
      gsap.from(cards, {
        y: 120,
        autoAlpha: 0,
        rotationX: -12,
        transformPerspective: 900,
        duration: 1.3,
        stagger: { each: 0.12, from: 'edges' },
        ease: 'expo.out',
        scrollTrigger: { trigger: '.impact__grid', start: 'top 75%', toggleActions: 'play none none reverse' },
      });
    } else {
      gsap.from('.cards-wrap', { autoAlpha: 0, x: 80, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.cards-wrap', start: 'top 88%', toggleActions: 'play none none reverse' } });
    }

    const cleanups: (() => void)[] = [];
    if (fine) {
      cards.forEach((card) => {
        gsap.set(card, { transformPerspective: 900 });
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
        const onMove = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ry((px - 0.5) * 12);
          rx(-(py - 0.5) * 10);
          card.style.setProperty('--mx', `${px * 100}%`);
          card.style.setProperty('--my', `${py * 100}%`);
        };
        const onLeave = () => {
          rx(0);
          ry(0);
        };
        card.addEventListener('pointermove', onMove);
        card.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
        });
      });
    }
    return () => cleanups.forEach((f) => f());
  });

  // carrusel táctil (móvil / tablet)
  const track = $('#cards')!;
  const dots = $$('.cards-nav__dots i');
  let raf = 0;
  const cards = $$('.card', track);
  let pad = 0;
  let offsets: number[] = [];
  const measure = () => {
    pad = parseFloat(getComputedStyle(track).scrollPaddingLeft || '0') || 0;
    offsets = cards.map((c) => c.offsetLeft - track.offsetLeft);
  };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  const update = () => {
    raf = 0;
    const left = track.scrollLeft;
    let idx = 0;
    let best = Infinity;
    offsets.forEach((o, i) => {
      const d = Math.abs(o - left - pad);
      if (d < best) { best = d; idx = i; }
    });
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) idx = cards.length - 1;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  };
  track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  update();
  $$<HTMLButtonElement>('.cards-nav__btn').forEach((b) =>
    b.addEventListener('click', () => {
      const card = $('.card', track)!;
      track.scrollBy({ left: Number(b.dataset.dir) * (card.offsetWidth + 16), behavior: reduce ? 'auto' : 'smooth' });
    }),
  );
}

/* ------------------------------------------------------------------ */
/* Paneles apilados (PPA / Huerto / Otros)                             */
/* ------------------------------------------------------------------ */
function initStack() {
  const panels = $$('.panel');
  const last = panels[panels.length - 1];
  panels.forEach((panel, i) => {
    const inner = $('.panel__inner', panel)!;
    const dim = document.createElement('div');
    dim.className = 'panel__dim';
    inner.appendChild(dim);
    if (i < panels.length - 1) {
      ScrollTrigger.create({ trigger: panel, start: 'top top', endTrigger: last, end: 'top top', pin: true, pinSpacing: false });
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: panels[i + 1], start: 'top bottom', end: 'top top', scrub: 0.5 } })
        .to(inner, { scale: 0.9 }, 0)
        .to(dim, { opacity: 0.65 }, 0);
    }
    gsap.fromTo($('.panel__media img', panel), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top top', scrub: 0.5 } });
    gsap.from($('.panel__index', panel), { yPercent: 60, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: panel, start: 'top 50%', toggleActions: 'play none none reverse' } });
  });
}

/* ------------------------------------------------------------------ */
/* DESCUBRE: sección fijada que se revela con el scroll                */
/* ------------------------------------------------------------------ */
function initDiscover() {
  const sec = $('#descubre')!;
  const wa = $('#waBtn');
  ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: () => `+=${window.innerHeight * 4.6}`, invalidateOnRefresh: true, onToggle: (s) => wa?.classList.toggle('is-off', s.isActive) });
  const bill = $('.bill')!;
  const pctEl = $('.bill__pct')!;
  const ticks = $$('.d-progress i');
  const pct = { v: 0 };
  const lows = [0.32, 0.22, 0.28, 0.18, 0.24, 0.12];

  // Revelado circular: círculo que escala + foto contra-escalada (solo transform)
  const pin = $('.discover__pin', sec)!;
  const after = $('.d-after', sec)!;
  const afterIn = $('.d-after__in', sec)!;
  const sox = gsap.quickSetter(after, 'scaleX');
  const soy = gsap.quickSetter(after, 'scaleY');
  const six = gsap.quickSetter(afterIn, 'scaleX');
  const siy = gsap.quickSetter(afterIn, 'scaleY');
  const setOuter = (v: number) => { sox(v); soy(v); };
  const setInner = (v: number) => { six(v); siy(v); };
  const reveal = { s: 0.02 };
  const applyReveal = () => {
    const v = Math.max(reveal.s, 0.02);
    setOuter(v);
    setInner(1 / v);
    after.style.visibility = reveal.s > 0.021 ? 'visible' : 'hidden';
  };
  const measureReveal = () => {
    const w = pin.clientWidth;
    const h = pin.clientHeight;
    const cx = w * 0.5;
    const cy = h * 0.62;
    const D = 2 * Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 4;
    after.style.setProperty('--cx', `${cx}px`);
    after.style.setProperty('--cy', `${cy}px`);
    after.style.setProperty('--D', `${D}px`);
    after.style.setProperty('--w', `${w}px`);
    after.style.setProperty('--h', `${h}px`);
  };
  measureReveal();
  ScrollTrigger.addEventListener('refreshInit', measureReveal);
  applyReveal();

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${window.innerHeight * 4}`,
      scrub: 1,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate(self) {
        const idx = Math.min(3, Math.floor(self.progress * 4.2));
        ticks.forEach((t, i) => t.classList.toggle('is-active', i === idx));
        bill.classList.toggle('is-good', self.progress > 0.5);
      },
    },
  });
  tl.fromTo('.d-before img', { scale: 1 }, { scale: 1.18, duration: 5.8 }, 0)
    .fromTo('.bill', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, 0.1)
    .to('.d-step--1', { autoAlpha: 0, y: -70, duration: 0.5 }, 0.8)
    .fromTo('.d-step--2', { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 1.35)
    .fromTo('.bill__bars i', { scaleY: 1 }, { scaleY: 1.08, duration: 0.35, stagger: 0.03, yoyo: true, repeat: 1 }, 1.35)
    .to('.d-step--2', { autoAlpha: 0, y: -70, duration: 0.5 }, 2.1)
    .fromTo('.d-sun', { scale: 0, autoAlpha: 1 }, { scale: 1, duration: 0.6, ease: 'power2.out' }, 2.0)
    .fromTo(reveal, { s: 0.02 }, { s: 1, duration: 1.6, ease: 'power2.inOut', onUpdate: applyReveal, onStart: applyReveal }, 2.4)
    .fromTo('.d-after img', { scale: 1.25 }, { scale: 1, duration: 1.9 }, 2.4)
    .to('.d-sun', { scale: 4.5, autoAlpha: 0, duration: 1.2 }, 2.6)
    .fromTo('.d-step--3', { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 2.7)
    .to('.bill__bars i', { scaleY: (i: number) => lows[i], duration: 1.1, stagger: 0.05 }, 2.6)
    .to(pct, { v: 100, duration: 1.4, onUpdate: () => (pctEl.textContent = String(Math.round(pct.v))) }, 2.6)
    .fromTo('.bill__meter i', { scaleX: 0 }, { scaleX: 0.9, duration: 1.4 }, 2.6)
    .to('.d-step--3', { autoAlpha: 0, y: -70, duration: 0.5 }, 4.1)
    .fromTo('.d-step--4', { autoAlpha: 0, scale: 0.88 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'power2.out' }, 4.65)
    .to({}, { duration: 0.6 });
}

function staticDiscover() {
  $('#descubre')!.classList.add('is-static');
  $('.bill')!.classList.add('is-good');
  $('.bill__pct')!.textContent = '100';
  gsap.set('.bill__meter i', { scaleX: 0.9 });
}

/* ------------------------------------------------------------------ */
/* Cómo trabajamos: línea de energía                                   */
/* ------------------------------------------------------------------ */
function initProcess() {
  const st = { trigger: '.steps', start: 'top 65%', end: 'bottom 65%', scrub: 0.6 };
  gsap.fromTo('.steps__fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: st });
  const stepsEl = $('.steps')!;
  gsap.fromTo('.steps__spark', { y: 0 }, { y: () => stepsEl.offsetHeight, ease: 'none', scrollTrigger: { ...st, invalidateOnRefresh: true } });
  $$('.step').forEach((step) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 66%',
      onEnter: () => step.classList.add('is-active'),
      onLeaveBack: () => step.classList.remove('is-active'),
    });
  });
}

/* ------------------------------------------------------------------ */
/* WhatsApp: aparece tras empezar a hacer scroll (no tapa los CTA del hero) */
/* ------------------------------------------------------------------ */
function initWhatsApp() {
  const wa = $('#waBtn');
  if (!wa) return;
  const hero = $('.hero')!;
  let limit = hero.offsetHeight * 0.35;
  let early: boolean | null = null;
  const check = (y: number) => {
    const e = y < limit;
    if (e !== early) wa.classList.toggle('is-early', (early = e));
  };
  check(window.scrollY);
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (s) => check(s.scroll()),
    onRefresh: (s) => {
      limit = hero.offsetHeight * 0.35;
      check(s.scroll());
    },
  });
}

/* ------------------------------------------------------------------ */
/* Arranque                                                            */
/* ------------------------------------------------------------------ */
async function init() {
  await document.fonts.ready.catch(() => undefined);
  const mm = gsap.matchMedia();

  initWhatsApp();
  if (reduce) {
    staticDiscover();
    $$('.step').forEach((s) => s.classList.add('is-active'));
    gsap.set('.steps__fill', { scaleY: 1 });
    $$<HTMLElement>('[data-count]').forEach((el) => (el.textContent = el.dataset.count || ''));
    $$('.cards-nav__btn').forEach((b) =>
      b.addEventListener('click', () => {
        const track = $('#cards')!;
        track.scrollBy({ left: Number((b as HTMLElement).dataset.dir) * track.clientWidth * 0.8 });
      }),
    );
    runLoader();
    return;
  }

  // ScrollTriggers creados en el orden de la página (de arriba a abajo)
  initPointerFX();
  heroScroll();
  initMarquee();
  initImpact(mm);
  initStack();
  initDiscover();
  initProcess();
  initSplits();
  initReveals();
  await runLoader();
}

init();
window.addEventListener('load', () => ScrollTrigger.refresh());
