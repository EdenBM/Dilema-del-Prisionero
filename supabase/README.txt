1) Crea un proyecto en https://supabase.com
2) SQL Editor: pega y ejecuta el contenido de schema.sql
3) Authentication > Providers: habilita Email; en Email puedes desactivar "Confirm email" para pruebas
4) Copia Project URL y anon public key a js/config/trustBackend.js o trustBackend.local.js (LOCAL_URL / LOCAL_KEY), o pégalo en el formulario del panel admin (se guarda en sessionStorage de ese navegador)
5) Table Editor > profiles: pon is_admin = true en la fila de tu usuario administrador (tras registrarte una vez)

Los jugadores solo insertan en dpi_events; el admin (is_admin) puede leer todos los dpi_events (RLS en schema.sql).
