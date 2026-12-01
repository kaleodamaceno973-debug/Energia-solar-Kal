# EnergyLux · site cinematográfico

Landing page de EnergyLux (Energylux Soluciones Energéticas S.L.) com intro cinematográfica, 3D e animações de scroll.

## Stack
- **Vite + TypeScript** (sem framework, HTML semântico em `index.html`)
- **GSAP 3** + ScrollTrigger + SplitText (pins, scrub, reveals por linha)
- **Lenis** (scroll suave, sincronizado com ScrollTrigger; desligado em `prefers-reduced-motion`)
- **Three.js** (partículas de energia no hero + esfera de energia em "Servicios"; carregados sob demanda)

## Rodar
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview  # testa o build
```

## Deploy na Vercel
Importar o repositório e definir **Root Directory = `energylux-site`** (framework Vite é detectado; `vercel.json` já incluso).

## Estrutura
- `index.html` — todo o conteúdo e links originais de energylux.es
- `src/main.ts` — loader/intro, hero, marquee, cards com tilt, painéis empilhados, seção "Descubre" (pin + reveal), linha do processo, contadores, menu
- `src/three/hero3d.ts` — partículas + linhas de energia (reage a mouse/toque e scroll, pausa fora da tela, DPR ≤ 2)
- `src/three/orb3d.ts` — esfera de energia (pausa fora da tela)
- `src/style.css` — tokens da marca (verde #116928 / #0E5420, amarelo #FFD966, Montserrat + Open Sans)
- `public/img/` — fotos (WebP 800w/1600w). Trocar mantendo o mesmo nome para substituir.

## Acessibilidade / performance
- `prefers-reduced-motion`: sem loader animado, sem pins, sem 3D, conteúdo estático
- Fallback sem WebGL (classe `no-webgl`)
- Three.js em chunk separado, carregado depois da intro / quando a seção se aproxima
