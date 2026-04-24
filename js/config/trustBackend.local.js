/**
 * UNA VEZ: rellena las dos cadenas de abajo (Supabase → tu proyecto → Settings → API).
 *   Project URL   → LOCAL_URL   (ej. https://abcd1234.supabase.co)
 *   anon public   → LOCAL_KEY   (JWT largo que empieza por eyJ…)
 * Guarda, recarga admin.html: verás lista de jugadores → clic → descargar CSV.
 */
(function () {
	var LOCAL_URL = "";
	var LOCAL_KEY = "";
	if (LOCAL_URL) window.TRUST_SUPABASE_URL = LOCAL_URL;
	if (LOCAL_KEY) window.TRUST_SUPABASE_ANON_KEY = LOCAL_KEY;
})();
