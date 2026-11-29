create table public.negocio_cierres (
  slug text not null references public.piloto_menus_completos(slug) on delete cascade,
  fecha date not null,
  tipo text not null check (tipo in ('manual', 'programado')),
  primary key (slug, fecha, tipo)
);

create index negocio_cierres_fecha_idx on public.negocio_cierres (fecha);
alter table public.negocio_cierres enable row level security;
revoke all on public.negocio_cierres from public, anon, authenticated;
grant select on public.negocio_cierres to anon, authenticated;
grant insert, delete on public.negocio_cierres to authenticated;

create policy negocio_cierres_hoy on public.negocio_cierres
  for select to anon, authenticated
  using (fecha = (statement_timestamp() at time zone 'America/Mexico_City')::date);

create policy negocio_cierres_editor on public.negocio_cierres
  for select to authenticated
  using (public.dueno_permitido_v53(slug));

create policy negocio_cierres_crear on public.negocio_cierres
  for insert to authenticated
  with check (
    public.dueno_permitido_v53(slug)
    and case tipo
      when 'manual' then fecha = (statement_timestamp() at time zone 'America/Mexico_City')::date
      else fecha > (statement_timestamp() at time zone 'America/Mexico_City')::date
    end
  );

create policy negocio_cierres_cancelar on public.negocio_cierres
  for delete to authenticated
  using (
    public.dueno_permitido_v53(slug)
    and fecha >= (statement_timestamp() at time zone 'America/Mexico_City')::date
  );

create function public.negocio_cierres_agregar(negocio text, fechas date[], clase text)
returns void language sql security invoker set search_path = ''
as $$
  insert into public.negocio_cierres (slug, fecha, tipo)
  select negocio, fecha, clase from unnest(fechas) as fecha
  on conflict do nothing;
$$;

revoke all on function public.negocio_cierres_agregar(text, date[], text) from public, anon;
grant execute on function public.negocio_cierres_agregar(text, date[], text) to authenticated;
