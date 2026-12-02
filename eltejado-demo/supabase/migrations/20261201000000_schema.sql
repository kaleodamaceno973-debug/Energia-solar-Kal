-- El Tejado Solar · esquema principal
-- Precios siempre en céntimos (integer) y con IVA incluido.

create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- Perfiles y roles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  address text,
  city text,
  postal_code text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Un cliente no puede cambiarse el rol a sí mismo.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and not public.is_admin()
     and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'No autorizado a cambiar el rol';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_protect_role
before update on public.profiles
for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------------
create table public.categories (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  sort_order int not null default 100
);

create table public.products (
  id bigint generated always as identity primary key,
  source_id bigint unique,
  slug text not null unique,
  name text not null,
  sku text,
  brand text,
  category_id bigint references public.categories (id) on delete set null,
  tags text[] not null default '{}',
  short_description text,
  description text,
  price_cents integer check (price_cents is null or price_cents >= 0),
  regular_price_cents integer check (regular_price_cents is null or regular_price_cents >= 0),
  stock_status text not null default 'in_stock' check (stock_status in ('in_stock', 'backorder', 'out_of_stock')),
  is_kit boolean not null default false,
  images text[] not null default '{}',
  active boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products (category_id) where active;
create index products_brand_idx on public.products (brand) where active;
create index products_price_idx on public.products (price_cents) where active;
create index products_name_trgm_idx on public.products using gin (name extensions.gin_trgm_ops);

-- Componentes de cada kit (precio de referencia de la pieza suelta).
create table public.kit_items (
  id bigint generated always as identity primary key,
  kit_id bigint not null references public.products (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  name text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_cents integer,
  position integer not null default 0
);
create index kit_items_kit_idx on public.kit_items (kit_id);

-- ---------------------------------------------------------------------------
-- Pedidos
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity unique,
  user_id uuid references auth.users (id) on delete set null,
  email text not null,
  full_name text not null,
  phone text not null,
  address text not null,
  city text not null,
  postal_code text not null,
  notes text,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  subtotal_cents integer not null check (subtotal_cents >= 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  currency text not null default 'eur',
  stripe_session_id text unique,
  stripe_payment_intent text,
  paid_at timestamptz,
  confirmation_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_created_idx on public.orders (created_at desc);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  name text not null,
  image text,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity > 0 and quantity <= 99),
  line_total_cents integer not null check (line_total_cents >= 0)
);
create index order_items_order_idx on public.order_items (order_id);

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz not null default now()
);
create index order_events_order_idx on public.order_events (order_id, created_at);

create or replace function public.log_order_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_events (order_id, status) values (new.id, new.status);
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger orders_status_log
before update on public.orders
for each row execute function public.log_order_status();

create or replace function public.log_order_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.order_events (order_id, status) values (new.id, new.status);
  return new;
end;
$$;

create trigger orders_created_log
after insert on public.orders
for each row execute function public.log_order_created();

-- El cliente solo puede cancelar un pedido que aún no se ha pagado ni enviado.
create or replace function public.cancel_my_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  select status into v_status from public.orders
  where id = p_order_id and user_id = auth.uid()
  for update;

  if v_status is null then
    raise exception 'Pedido no encontrado';
  end if;
  if v_status <> 'pending' then
    raise exception 'Este pedido ya no se puede cancelar desde la web';
  end if;

  update public.orders set status = 'cancelled' where id = p_order_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Contenido editable del sitio (textos y banners)
-- ---------------------------------------------------------------------------
create table public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Mensajes de contacto
-- ---------------------------------------------------------------------------
create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.kit_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.site_content enable row level security;
alter table public.contact_messages enable row level security;

create policy "profiles: leer el propio o admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles: editar el propio o admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "categories: lectura pública" on public.categories for select using (true);
create policy "categories: admin escribe" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

create policy "products: lectura pública de activos" on public.products
  for select using (active or public.is_admin());
create policy "products: admin escribe" on public.products for all
  using (public.is_admin()) with check (public.is_admin());

create policy "kit_items: lectura pública" on public.kit_items for select using (true);
create policy "kit_items: admin escribe" on public.kit_items for all
  using (public.is_admin()) with check (public.is_admin());

-- Los pedidos se crean solo desde el servidor (service role) con precios calculados allí.
create policy "orders: leer los propios o admin" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());
create policy "orders: admin actualiza" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

create policy "order_items: leer los propios o admin" on public.order_items
  for select using (
    exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
  );

create policy "order_events: leer los propios o admin" on public.order_events
  for select using (
    exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
  );

create policy "site_content: lectura pública" on public.site_content for select using (true);
create policy "site_content: admin escribe" on public.site_content for all
  using (public.is_admin()) with check (public.is_admin());

create policy "contact_messages: admin lee" on public.contact_messages
  for select using (public.is_admin());

revoke execute on function public.cancel_my_order(uuid) from anon, public;
grant execute on function public.cancel_my_order(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Realtime para el estado de los pedidos
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.orders;

-- ---------------------------------------------------------------------------
-- Storage: imágenes de productos y banners
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "media: lectura pública" on storage.objects
  for select using (bucket_id = 'media');
create policy "media: admin sube" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media: admin actualiza" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());
create policy "media: admin borra" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());
