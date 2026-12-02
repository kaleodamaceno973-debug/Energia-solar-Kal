# EGRA · Tu Escudo Energético (proposta de site, não oficial)

Landing page para **EGRA** (Jerez de la Frontera, Cádiz — desde 2009), feita a partir do site EnergyLux (`../energylux-site`): mesma estrutura, animações e 3D; trocados nome, logo e informações da empresa.

Dados usados (de egra.es): consultoria energética independente ("No somos una Comercializadora. Somos tu Escudo Energético."), instalações elétricas, energia solar/venda de excedentes, energia reativa (baterias de condensadores), iluminação LED + loja online; +500 clientes, até 40% de economia; Cádiz, Sevilla, Málaga e Córdoba; tel./WhatsApp 618 40 22 90; info@egra.es / cliente@egra.es; C/ Marruecos, 5 · 11408 Jerez de la Frontera; L–V 10:00–14:00 e 17:00–20:30.

> Logo: o escudo com raio em `index.html` (`#i-mark`) e `public/favicon.svg` é provisório. Para usar a logo oficial, coloque o arquivo em `public/` e troque o `<svg class="logo__mark">` por `<img>`.

## Rodar
```bash
npm install
npm run dev
npm run build
```

## Deploy na Vercel
Importar o repositório e definir **Root Directory = `egra-site`**.
