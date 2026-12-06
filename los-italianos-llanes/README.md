# Los Italianos Llanes — site (demonstração em espanhol)

Versão em espanhol do site cinematográfico, feita para apresentar ao restaurante
**Los Italianos – Pasta & Pizza**, em Llanes (Astúrias, Espanha).
Mesma base técnica do site da A Napoletana: hero 3D (Three.js), scroll suave (Lenis) e animações com GSAP + ScrollTrigger.

## Antes de fechar com o cliente, confirmar/trocar

- **Cardápio e preços** (`src/data.js`): são de exemplo, montados para a demonstração. Trocar pela carta real.
- **Telefone e endereço** (`src/data.js`, `index.html`): +34 695 06 30 50 e Plaza de la Constitución, 1 vieram de guias públicos (Trip.com). Confirmar com o restaurante.
- **Horário**: aparece "Consúltanos por teléfono" até termos o horário real.
- **Fotos**: todas são de banco de imagens (Unsplash). O ideal é trocar pelas fotos do restaurante.

## Rodar localmente

```bash
npm install
npm run dev       # desenvolvimento
npm run build     # gera /dist
npm run preview   # testa o build
```

## Deploy na Vercel

Na Vercel, o projeto aponta para esta pasta (`los-italianos-llanes`) como *Root Directory*.
O `vercel.json` já define o build (`npm run build`) e a pasta de saída (`dist`).

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Carta, preços, telefone e endereço | `src/data.js` |
| Textos das seções | `index.html` |
| Cores e fontes | topo de `src/styles.css` (`:root`) |
| Cena 3D do hero | `src/hero3d.js` |
| Animações de scroll | `src/main.js` (`scrollAnimations`) |

## Animação "Mira cómo nace tu pizza"

A montagem separa uma foto de pizza vista de cima (`tools/pizza-base.jpg`) em camadas:
massa crua, molho, pedaços de mozzarella, folhas verdes e a pizza assada (`public/img/montagem/`).
Para refazer com uma foto do próprio restaurante (vista de cima, pizza inteira no quadro):
troque `tools/pizza-base.jpg` e rode

```bash
pip install numpy opencv-python-headless
python3 tools/separar-camadas.py
```

Depois gere de novo `public/img/hero-pizza.jpg` (recorte quadrado da pizza) para a pizza 3D do topo.
