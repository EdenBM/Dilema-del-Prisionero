/**
 * Backend Supabase (panel equipo + sync DPI).
 *
 * Opción A — Rellena las dos cadenas de abajo.
 * Opción B — Déjalas vacías y usa js/config/trustBackend.local.js (solo pegar URL + anon).
 *
 * Valores: https://supabase.com → tu proyecto → Settings → API → Project URL y "anon public".
 * Luego en SQL Editor ejecuta supabase/schema.sql; en profiles pon is_admin=true a tu usuario.
 *
 * Vacío = juego en local sin nube (el admin dirá "Supabase no configurado").
 */
window.TRUST_SUPABASE_URL = "";
window.TRUST_SUPABASE_ANON_KEY = "";
