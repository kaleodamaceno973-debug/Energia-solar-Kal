# Luzentum · placas solares em Alicante (proposta de site, não oficial)

Landing page para **Luzentum Renovables S.L.** feita a partir do site EnergyLux (`../energylux-site`): mesma estrutura, animações e 3D; trocados nome e informações.

Dados (luzentum.com e diretórios): "Luzentum reduce a 0 tu factura de la luz"; particulares, empresas/naves, comunidades, agrovoltaica (autoconsumo, bombeo, invernadero), cargadores (7,4 kW desde 1.510 € + IVA, MOVES III); até 60% de economia, 100% com batería virtual; preço médio 4.000–10.000 €; exemplo 4.700 € → 1.169,50 € após ajudas; tel. +34 629 49 00 75; info@luzentum.com; Av. de la Condomina 11, Alicante.

> Logo e cores ainda são as do modelo EnergyLux (o site da Luzentum bloqueia acesso automático). Para trocar: logo em `public/` + `index.html` (`#i-mark`, `.logo__mark`), cores em `src/style.css` (`:root`).

## Rodar
```bash
npm install && npm run dev
```

## Deploy na Vercel
Root Directory = `luzentum-site`.
