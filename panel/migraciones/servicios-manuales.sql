create schema if not exists servicios_manuales_privado;
revoke all on schema servicios_manuales_privado from public,anon,authenticated;
create table servicios_manuales_privado.repartidores(id uuid primary key default gen_random_uuid(),nombre text unique not null,activo boolean not null default true,pin_hash text not null);
create table servicios_manuales_privado.jornadas(fecha date primary key,token uuid unique not null default gen_random_uuid(),creado_en timestamptz not null default now());
create table servicios_manuales_privado.servicios(id uuid primary key default gen_random_uuid(),folio bigint generated always as identity unique,fecha date not null,creado_en timestamptz not null default now(),repartidor uuid not null references servicios_manuales_privado.repartidores(id),referencia text not null check(length(trim(referencia)) between 1 and 100),registrado_por uuid not null,estado text not null default 'pendiente' check(estado in ('pendiente','confirmado','rechazado','faltante','cancelado')),comision_centavos integer not null default 300, pagado boolean not null default false);
alter table servicios_manuales_privado.repartidores enable row level security;
alter table servicios_manuales_privado.jornadas enable row level security;
alter table servicios_manuales_privado.servicios enable row level security;
revoke all on all tables in schema servicios_manuales_privado from public,anon,authenticated;
create function public.servicios_manual_listar(dia date) returns jsonb language plpgsql security definer set search_path='' as $$begin
if auth.uid() is null or not public.piloto_es_operador() then raise exception 'Sin autorización';end if;
return jsonb_build_object('maestro',public.piloto_es_admin(),'repartidores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nombre',nombre,'activo',activo) order by nombre) from servicios_manuales_privado.repartidores),'[]'::jsonb),'servicios',coalesce((select jsonb_agg(to_jsonb(s)-'registrado_por' order by folio) from servicios_manuales_privado.servicios s where fecha=dia),'[]'::jsonb),'cerrado',exists(select 1 from servicios_manuales_privado.jornadas where fecha=dia));end$$;
create function public.servicios_manual_registrar(clave uuid,rider uuid,detalle text) returns bigint language plpgsql security definer set search_path='' as $$declare d date:=(now() at time zone 'America/Mexico_City'-interval '1 hour')::date;f bigint;begin
if auth.uid() is null or not public.piloto_es_operador() then raise exception 'Sin autorización';end if;
perform pg_advisory_xact_lock(712453, d-current_date);
if exists(select 1 from servicios_manuales_privado.jornadas where fecha=d) then raise exception 'Jornada cerrada';end if;
if not exists(select 1 from servicios_manuales_privado.repartidores where id=rider and activo) then raise exception 'Repartidor no disponible';end if;
insert into servicios_manuales_privado.servicios(id,fecha,repartidor,referencia,registrado_por) values(clave,d,rider,trim(detalle),auth.uid()) on conflict(id) do nothing returning folio into f;
if f is null then select folio into f from servicios_manuales_privado.servicios where id=clave and registrado_por=auth.uid() and repartidor=rider and referencia=trim(detalle);end if;
if f is null then raise exception 'Clave duplicada';end if;return f;end$$;
revoke all on function public.servicios_manual_listar(date),public.servicios_manual_registrar(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.servicios_manual_listar(date),public.servicios_manual_registrar(uuid,uuid,text) to authenticated;