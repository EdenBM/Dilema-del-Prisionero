-- Ejecutar en Supabase → SQL Editor (nuevo proyecto).
-- Luego marca un usuario como admin: Table Editor → profiles → is_admin = true para tu cuenta.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Panel equipo: el admin puede leer display_name de todos los participantes (lista en nube).
create policy "profiles_select_admin" on public.profiles
  for select using (
    exists (
      select 1 from public.profiles me
      where me.id = auth.uid() and me.is_admin = true
    )
  );

-- El panel admin usa solo la fila propia (is_admin) y agrega dpi_events por user_id.

create table if not exists public.dpi_events (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  dpi_session_id text,
  event_payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists dpi_events_user_id_idx on public.dpi_events (user_id);

alter table public.dpi_events enable row level security;

create policy "dpi_insert_own" on public.dpi_events
  for insert with check (auth.uid() = user_id);

create policy "dpi_select_own" on public.dpi_events
  for select using (auth.uid() = user_id);

create policy "dpi_select_admin" on public.dpi_events
  for select using (
    exists (
      select 1 from public.profiles me
      where me.id = auth.uid() and me.is_admin = true
    )
  );
