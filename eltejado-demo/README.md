# El Tejado Solar · loja online (proposta de redesign)

Proposta de redesign da loja **eltejadosolar.com**, com os **1.939 produtos reais** e os preços
publicados no site oficial (IVA incluído), os 666 kits com o detalhe das peças, o logo e as cores da marca.

> Modo proposta: a web tem `noindex`, mostra a etiqueta «Propuesta de rediseño · pagos en modo prueba»
> e só aceita chaves de teste do Stripe. Para publicar de verdade, veja [Publicar em produção](#publicar-em-produção).

## O que tem

**Site público** (em espanhol, para o cliente final)
- Home cinematográfica: herói 3D (Three.js) com o sol nascendo sobre um telhado com painéis, que reage ao mouse/toque e ao scroll;
  recorrido fixado «Del sol a tu enchufe» (GSAP ScrollTrigger + DrawSVG) que vai revelando painel → inversor → bateria → kit, com preços reais;
  a página passa da noite ao meio-dia conforme se rola. Lenis para o scroll suave; marquee de marcas; carrossel de categorias com tilt;
  calculadora de instalação; contadores; opiniões; FAQ em acordeão; CTA.
- Loja `/tienda`: filtros por categoria, marca, preço, estoque e ofertas; busca instantânea; ordenação; paginação; tudo na URL.
- Busca global (Ctrl/⌘ K) com sugestões e teclado.
- Ficha de produto: galeria com zoom ao passar o mouse e tela cheia, peças do kit (com economia vs. comprar separado), relacionados, WhatsApp, JSON-LD.
- Carrinho lateral animado (Framer Motion) com barra de frete grátis; checkout com validação Zod; página do pedido com resumo por WhatsApp.
- Instalação (preços fechados), Quem somos, Contato (server action), Privacidade/Termos/Cookies (RGPD/LOPDGDD), banner de cookies, 404 e 500 próprios.

**Área do cliente** `/cuenta`: login com email/senha e Google, cadastro, recuperar senha; pedidos com **status em tempo real** (Supabase Realtime),
cancelar pedido pendente, editar perfil (preenche o checkout).

**Painel admin** `/admin` (papel `admin`): resumo com faturamento 30 dias, pedidos de hoje e gráfico diário; pedidos com filtro, busca,
troca de status com nota para o cliente e histórico; CRUD de produtos com upload de imagens (Supabase Storage); textos e banners
(anúncio, herói, banner promocional, contato, cifras, FAQ, opiniões); mensagens do formulário de contato.

**Automações**
- Webhook do Stripe com assinatura verificada → marca o pedido como pago (confere o valor cobrado) → email de confirmação (uma vez só, mesmo que o Stripe reenvie).
- Se o cliente volta do Stripe antes do webhook, a página do pedido confirma o pagamento consultando o Stripe no servidor.
- Email ao cliente quando o pedido passa a «Enviado» ou «Entregado»; cópia para a loja (`ADMIN_NOTIFY_EMAIL`).
- Link de WhatsApp com o resumo do pedido já escrito.

## Stack

Next.js 16 (App Router, Turbopack, `proxy.ts`) · React 19 · TypeScript strict · Tailwind CSS v4 · componentes estilo shadcn sobre Radix ·
GSAP + ScrollTrigger + SplitText + DrawSVG · Lenis · Framer Motion · Three.js · Recharts · Supabase (Postgres, Auth, Realtime, Storage) ·
Stripe Checkout (modo teste) · Resend ou SMTP · Zod 4.

## Segurança

- Rotas `/cuenta` e `/admin` protegidas no servidor (proxy + verificação de novo em cada página e em cada server action do admin).
- RLS em todas as tabelas; o papel só muda pelo banco (trigger `protect_profile_role`). Pedidos só são criados pelo servidor.
- **Preços calculados no servidor** a partir do banco (o navegador só envia id + quantidade). O webhook confere `amount_total`.
- Assinatura do webhook verificada; claves `sk_live_` recusadas em modo demo; nenhuma chave secreta no front (`server-only`).
- Validação Zod no navegador e no servidor; proteção contra open redirect no login; honeypot e limite simples no contato.
- Cabeçalhos de segurança (`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`).

## Rodar localmente

Requisitos: Node 20.9+ e Docker (para o Supabase local).

```bash
npm install
cp .env.example .env.local
npx supabase start          # sobe Postgres, Auth, Realtime, Storage e Mailpit
npx supabase status         # copie API URL, Publishable key e Secret key para .env.local
npm run seed                # 13 categorias, 1.939 produtos, 5.156 peças de kits, textos e o admin
npm run dev                 # http://localhost:3000
```

Em `.env.local` para o ambiente local, use `SMTP_HOST=127.0.0.1` e `SMTP_PORT=54325`: os emails aparecem no Mailpit em http://127.0.0.1:54324.

### Usuário administrador de teste

| Email | Senha |
| --- | --- |
| `admin@eltejado.test` | `Demo-Admin-2026!` |

Criado pelo `npm run seed` a partir de `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. **Troque a senha antes de publicar.**
Para promover outro usuário: `update public.profiles set role = 'admin' where email = '...';` no SQL Editor do Supabase.

### Pagar com Stripe (modo teste)

1. Coloque `STRIPE_SECRET_KEY=sk_test_...` em `.env.local`.
2. `stripe listen --forward-to localhost:3000/api/stripe/webhook` e copie o `whsec_...` para `STRIPE_WEBHOOK_SECRET`.
3. No checkout use o cartão `4242 4242 4242 4242`, qualquer data futura e qualquer CVC.

Sem chave do Stripe a loja funciona toda, e o checkout mostra a mensagem «El pago online no está configurado…».

### Login com Google

Supabase → Authentication → Providers → Google: cole o Client ID e o Secret do Google Cloud (OAuth, tipo «Web»).
No Google, a URL de redirecionamento autorizada é `https://<seu-projeto>.supabase.co/auth/v1/callback`.
Em Supabase → Authentication → URL Configuration, adicione `https://seu-dominio.com/auth/callback`.
Sem isso o botão volta para `/entrar` com um aviso.

## Testes

```bash
npm run lint
npm run typecheck
npm run build
npm run e2e        # compila, sobe a app na porta 3100 com um Stripe simulado e roda o fluxo completo num Chromium real
```

O `e2e` precisa do Supabase local rodando e do seed feito. Na primeira vez: `npx playwright install chromium`.
Como não há chave real do Stripe no repositório, os testes usam `scripts/fake-stripe.ts`: um servidor local que responde como a API do
Stripe e envia o webhook **assinado com a biblioteca oficial**, então a verificação de assinatura é a mesma do Stripe real.
A página de pagamento hospedada do Stripe em si não é testada.

### Resultado da última execução (2 de dezembro de 2026)

`npm run lint` ✓ · `npm run typecheck` ✓ · `npm run build` ✓ · `npm run e2e` **20/20**:

| # | Teste |
| --- | --- |
| 1 | Início: carrega sem erros de console, herói 3D (ou fundo estático) e seções |
| 2 | Loja: filtro por categoria, busca e estado vazio |
| 3 | Ficha de produto: preço igual ao do banco e JSON-LD |
| 4 | API de checkout: valida com Zod (422), calcula o preço no servidor, recusa produto sem preço (409) |
| 5 | Webhook: recusa assinaturas falsas e valores que não batem com o pedido |
| 6 | Cadastro de cliente com email e senha (com validação) |
| 7 | Compra completa: carrinho → checkout → pagamento → webhook → confirmação, link de WhatsApp, carrinho esvaziado, email no Mailpit |
| 8 | Webhook idempotente: reenvio do Stripe não duplica o email |
| 9 | Página do pedido confirma o pagamento consultando o Stripe se o webhook ainda não chegou |
| 10 | Cancelar no Stripe volta ao checkout; o cliente anula o pedido pendente em `/cuenta` |
| 11 | Perfil: editar dados com validação; o checkout vem preenchido |
| 12 | Rotas protegidas: visitante → `/entrar`; cliente sem papel fora de `/admin` |
| 13 | Admin: painel com faturamento, gráfico e pedidos de hoje |
| 14 | Admin muda o status → o cliente vê em tempo real e recebe email; nota no histórico |
| 15 | Admin: filtro de pedidos por status e busca |
| 16 | Admin: criar produto com imagem enviada, ver na loja e excluir |
| 17 | Admin: editar o texto do anúncio publica na web |
| 18 | Contato: validação e envio gravado no banco |
| 19 | 404 próprio e `noindex` em modo proposta |
| 20 | iPhone 390×844: sem rolagem horizontal em 7 páginas-chave |

### Lighthouse (build de produção, `NEXT_PUBLIC_CONCEPT_MODE=false`)

| Página | Mobile (Perf / A11y / BP / SEO) | Desktop (Perf / A11y / BP / SEO) |
| --- | --- | --- |
| Início | 74 / 97 / 100 / 100 | 99 / 97 / 100 / 100 |
| Loja | 83 / 100 / 100 / 100 | 98 / 97 / 100 / 100 |
| Produto | 86 / 100 / 100 / 100 | 99 / 100 / 100 / 100 |
| Instalação | 90 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

Notas honestas sobre esses números:
- Medido num container sem acesso à internet a partir do Node, então o otimizador de imagens ficou desligado
  (`NEXT_IMAGE_UNOPTIMIZED=1`): as fotos foram servidas em JPG/PNG originais. Na Vercel o `next/image` entrega AVIF/WebP
  redimensionado, o que deve melhorar o LCP mobile da loja e da ficha.
- O mobile simula CPU 4× mais lenta. Na home o que resta é a hidratação do React da página longa (≈600 ms de TBT);
  o three.js (570 KB) só é baixado se o aparelho tem GPU de verdade, e o 3D pausa fora da tela.
- Em modo proposta o SEO cai para ~60 de propósito, por causa do `noindex`.
- Em navegadores com renderização WebGL por software (como o Chromium headless) o herói mostra o fundo estático.
  Para forçar o 3D: `/?3d=forzar`.


## Link rápido: modo vitrine (sem banco de dados)

Para mostrar o site com um link sem configurar nada: importe a pasta na Vercel sem nenhuma variável de ambiente.
Sem `NEXT_PUBLIC_SUPABASE_URL`, o site entra sozinho em **modo vitrine**: home, loja, busca, fichas e carrinho funcionam
com os 1.939 produtos lidos de `data/showcase.json`; conta, checkout, pedidos e admin levam à página `/version-completa`.
Para forçar o modo vitrine mesmo com Supabase configurado: `NEXT_PUBLIC_SHOWCASE=1`.

Pela linha de comando: `npx vercel deploy --prod` dentro de `eltejado-demo/`.

## Publicar em produção

1. **Supabase**: crie o projeto e rode as migrações: `npx supabase link --project-ref <ref>` e `npx supabase db push`.
   Depois `npm run seed` com as variáveis do projeto remoto (para carregar o catálogo e o admin).
   Em Authentication → URL Configuration: Site URL = seu domínio; Redirect URLs = `https://seu-dominio.com/**`.
2. **Vercel**: importe o repositório (Root Directory = `eltejado-demo` se ficar dentro deste monorepo) e configure as variáveis do `.env.example`.
3. **Stripe**: crie o endpoint do webhook `https://seu-dominio.com/api/stripe/webhook` com os eventos
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`,
   `checkout.session.expired` e `charge.refunded`.
4. **Resend**: verifique o domínio e defina `RESEND_API_KEY` e `EMAIL_FROM`.
5. Para sair do modo proposta: `NEXT_PUBLIC_CONCEPT_MODE=false`. Para cobrar de verdade: chaves `sk_live_` + `ALLOW_LIVE_PAYMENTS=true`.
6. Revise com a assessoria os textos legais (`/privacidad`, `/terminos`, `/cookies`) e complete titular e NIF.

## Estrutura

```
src/
  app/(site)/        páginas públicas, conta e auth (header, footer, carrinho, cookies)
  app/admin/         painel de administração
  app/api/           checkout, webhook do Stripe, busca, carrinho
  components/home/   herói 3D, recorrido com scroll, categorias, calculadora…
  components/shop/   cards, filtros, galeria, carrinho, checkout
  lib/               Supabase, Stripe, email, validação Zod, catálogo, dinheiro
  proxy.ts           sessão + proteção de rotas
supabase/migrations/ esquema, RLS, funções, storage
scripts/             seed.ts, e2e.ts, fake-stripe.ts
data/catalog.json    catálogo extraído do site oficial (preços em centavos, IVA incluído)
```

## Dados

Os produtos, preços, descrições, peças dos kits e imagens vêm do site público eltejadosolar.com (extraídos em dezembro de 2026).
77 produtos não têm preço publicado e aparecem como «Precio bajo consulta» com botão de WhatsApp.
As imagens continuam servidas pelo domínio oficial; antes de publicar convém copiá-las para o Storage do Supabase.
