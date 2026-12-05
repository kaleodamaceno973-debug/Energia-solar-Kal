# A Napoletana Pizzeria — site

Site cinematográfico da A Napoletana (Poços de Caldas, MG): hero 3D em Three.js, scroll suave (Lenis), animações com GSAP + ScrollTrigger.

## Rodar localmente

```bash
npm install
npm run dev       # desenvolvimento
npm run build     # gera /dist
npm run preview   # testa o build
```

## Deploy na Vercel

Importe o repositório na Vercel. O `vercel.json` já define o build (`npm run build`) e a pasta de saída (`dist`).

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Cardápio, preços, links, telefone e endereço | `src/data.js` |
| Textos das seções | `index.html` |
| Cores e fontes | topo de `src/styles.css` (`:root`) |
| Cena 3D do hero | `src/hero3d.js` |
| Animações de scroll | `src/main.js` (`scrollAnimations`) |

## Fotos

As fotos ficam em `public/img/`. Para trocar uma, substitua o arquivo mantendo o mesmo nome.
As da própria pizzaria são `hero-pizza`, `margherita-real`, `fachada-2021`, `salao-festa`, `salao-mesas`, `mesa-velas`, `chef-forno` e `imersao-turma`.
As demais são fotos provisórias do Unsplash, que podem ser trocadas por fotos reais de cada produto:
`amatriciana`, `marinara`, `diavola`, `pepperoni`, `formaggi`, `bufala`, `funghi`, `frango`, `portughesi`, `lombo`, `carbonara`, `prosciutto`, `fatias`, `tabua`, `calzone`, `risotto`, `tiramisu`, `bruschetta`, `lasagna`, `gnocchi`, `pasta`, `parmegiana`, `salao`.

O ideal é foto quadrada, vista de cima, sobre a toalha xadrez (mín. 800×800).

## Acessibilidade e desempenho

- `prefers-reduced-motion`: sem scroll suave, sem pin e sem 3D animado; conteúdo estático.
- Sem WebGL: o hero mostra uma imagem girando no lugar da cena 3D.
- O 3D pausa fora da tela e com a aba oculta; DPR máximo 2 (1,75 no celular).

## Animação "Veja a sua napoletana nascer"

A montagem usa a foto real da Margherita (`public/img/margherita-real.jpg`), separada em camadas:
massa crua, molho, 15 pedaços de mozzarella, 5 folhas de manjericão e a pizza assada (`public/img/montagem/`).
Para refazer com outra foto vista de cima: troque `margherita-real.jpg` e rode

```bash
pip install numpy opencv-python-headless
python3 tools/separar-camadas.py
```
