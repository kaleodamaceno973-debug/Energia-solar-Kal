-- Facetas del catálogo (marcas con recuento) para una categoría o para todo el catálogo.
create or replace function public.catalog_brands(p_category_slug text default null)
returns table (brand text, total bigint)
language sql
stable
set search_path = ''
as $$
  select p.brand, count(*) as total
  from public.products p
  left join public.categories c on c.id = p.category_id
  where p.active
    and p.brand is not null
    and (p_category_slug is null or c.slug = p_category_slug)
  group by p.brand
  order by total desc, p.brand
  limit 40;
$$;

-- Recuento por categoría para el menú y la home.
create or replace function public.category_counts()
returns table (slug text, name text, sort_order int, total bigint, min_price integer)
language sql
stable
set search_path = ''
as $$
  select c.slug, c.name, c.sort_order, count(p.id) as total, min(p.price_cents) as min_price
  from public.categories c
  left join public.products p on p.category_id = c.id and p.active
  group by c.id
  order by c.sort_order;
$$;

-- Ventas de los últimos N días para el panel (solo admin).
create or replace function public.sales_by_day(p_days int default 30)
returns table (day date, revenue_cents bigint, orders bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'No autorizado';
  end if;
  return query
    select d::date as day,
           coalesce(sum(o.total_cents) filter (where o.status in ('paid','processing','shipped','delivered')), 0)::bigint,
           count(o.id) filter (where o.status in ('paid','processing','shipped','delivered'))::bigint
    from generate_series((now() at time zone 'Europe/Madrid')::date - (p_days - 1), (now() at time zone 'Europe/Madrid')::date, interval '1 day') d
    left join public.orders o on (o.paid_at at time zone 'Europe/Madrid')::date = d::date
    group by d
    order by d;
end;
$$;

grant execute on function public.catalog_brands(text) to anon, authenticated;
grant execute on function public.category_counts() to anon, authenticated;
revoke execute on function public.sales_by_day(int) from anon, public;
grant execute on function public.sales_by_day(int) to authenticated;
