-- Ejecutar UNA VEZ en Supabase → SQL Editor si el proyecto ya existía sin esta política.
-- Sin esto, el panel admin no puede leer display_name de otros usuarios (solo "Sin nombre").

create policy "profiles_select_admin" on public.profiles
  for select using (
    exists (
      select 1 from public.profiles me
      where me.id = auth.uid() and me.is_admin = true
    )
  );
