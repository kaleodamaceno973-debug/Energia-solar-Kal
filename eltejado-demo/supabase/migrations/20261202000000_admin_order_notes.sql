-- El administrador puede anotar los cambios de estado de un pedido.
create policy "order_events: admin escribe" on public.order_events
  for update using (public.is_admin()) with check (public.is_admin());
