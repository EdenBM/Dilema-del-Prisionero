/**
 * Cliente Supabase + sesión. Requiere js/config/trustBackend.js con URL y anon key.
 */
(function() {
	"use strict";

	/** Credenciales guardadas desde el panel admin (sessionStorage). El archivo js/config tiene prioridad. */
	var SS_URL = "trust_study_supabase_url";
	var SS_KEY = "trust_study_supabase_anon";

	var client = null;
	var cachedUser = null;
	var readyPromise = null;

	function urlKey() {
		try {
			var wu = (window.TRUST_SUPABASE_URL || "").trim();
			var wk = (window.TRUST_SUPABASE_ANON_KEY || "").trim();
			var su = "";
			var sk = "";
			try {
				su = (sessionStorage.getItem(SS_URL) || "").trim();
				sk = (sessionStorage.getItem(SS_KEY) || "").trim();
			} catch (e0) {}
			var u = wu || su;
			var k = wk || sk;
			return u && k ? { url: u, key: k } : null;
		} catch (e) {
			return null;
		}
	}

	/**
	 * Analiza URL + anon del formulario del panel (o archivos) para mensajes en vivo y para guardar sin errores.
	 * No confundir con el usuario «admin» del TrustStartupGate (acceso al estudio en index).
	 */
	function analyzeSupabaseSetupForm(url, key) {
		var u = String(url || "").trim();
		var k = String(key || "").trim();
		var out = { blocking: "", positive: "", canSave: false };
		if (!u && !k) {
			return out;
		}
		if (u) {
			var uLow = u.toLowerCase();
			if (uLow === "admin" || uLow === "admin123") {
				out.blocking = "«admin» / «admin123» son solo para la pantalla de acceso al estudio (overlay en index.html), no son la URL de Supabase. En supabase.com abre tu proyecto → engranaje Settings → API → copia «Project URL» (https://…supabase.co).";
				return out;
			}
			if (uLow === "participante" || uLow === "usuario" || uLow === "password" || uLow === "contraseña") {
				out.blocking = "Eso no es una URL de proyecto Supabase. Copia «Project URL» del panel API (Settings → API).";
				return out;
			}
			if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u) || (u.indexOf("@") >= 0 && u.indexOf("://") < 0)) {
				out.blocking = "Eso es un correo, no la Project URL. La URL del proyecto empieza por https:// y termina en .supabase.co (Settings → API). Tu correo lo usarás después en «Cuenta admin de Supabase».";
				return out;
			}
			if (u.indexOf("https://") !== 0) {
				if (u.indexOf(".") < 0 && u.length <= 32) {
					out.blocking = "No parece una URL. La Project URL siempre empieza por https:// e incluye .supabase.co (no uses el usuario del laboratorio aquí).";
				} else {
					out.blocking = "La URL debe empezar por https:// (cópiala tal cual de Supabase → Settings → API → Project URL).";
				}
				return out;
			}
			try {
				var h = new URL(u).hostname.toLowerCase();
				if (h !== "supabase.co" && !h.endsWith(".supabase.co")) {
					out.blocking = "El host debe ser *.supabase.co. Si usas otro dominio personalizado, adapta la validación o pega la URL que muestra el panel API de Supabase.";
					return out;
				}
			} catch (eH) {
				out.blocking = "URL no válida. Ejemplo: https://abcdefghijkl.supabase.co";
				return out;
			}
		} else if (k) {
			out.blocking = "Primero pega la Project URL (https://….supabase.co); la clave anon va en el segundo campo.";
			return out;
		}
		if (u.indexOf("https://") === 0) {
			out.positive = "La URL del proyecto es correcta.";
			if (!k) {
				out.positive += " Falta pegar la clave «anon public» debajo.";
				return out;
			}
		}
		if (k) {
			if (k.length < 80 || k.indexOf(".") < 0) {
				out.blocking = "La clave anon public es un JWT largo (cientos de caracteres). Si pegaste la contraseña de tu usuario Supabase o la del laboratorio, no es esa: vuelve a API → anon public.";
				out.positive = "";
				return out;
			}
			if (k.indexOf("eyJ") !== 0) {
				out.blocking = "La clave anon public casi siempre empieza por eyJ…. Vuelve a copiarla desde Supabase → Settings → API.";
				out.positive = "";
				return out;
			}
		}
		if (u.indexOf("https://") === 0 && k.length >= 80 && k.indexOf("eyJ") === 0) {
			try {
				var h2 = new URL(u).hostname.toLowerCase();
				if (h2 === "supabase.co" || h2.endsWith(".supabase.co")) {
					out.blocking = "";
					out.positive = "Todo correcto: pulsa «Guardar y recargar».";
					out.canSave = true;
				}
			} catch (e2) {}
		}
		return out;
	}

	function invalidateClient() {
		client = null;
		readyPromise = null;
		cachedUser = null;
		try {
			document.documentElement.removeAttribute("data-trust-user-id");
		} catch (e1) {}
	}

	/**
	 * Guarda URL + anon en sessionStorage y recarga. Valida antes con analyzeSupabaseSetupForm.
	 * @returns {string} error si no se guardó; "" si recarga
	 */
	function persistSessionConfig(url, key) {
		var a = analyzeSupabaseSetupForm(url, key);
		if (!a.canSave) {
			var u0 = String(url || "").trim();
			var k0 = String(key || "").trim();
			if (!u0 && !k0) {
				return "Rellena la Project URL (https://….supabase.co) y la clave anon public del panel API de Supabase.";
			}
			return a.blocking || "Revisa la URL y la clave anon public (Settings → API en supabase.com).";
		}
		var u = String(url || "").trim();
		var k = String(key || "").trim();
		try {
			sessionStorage.setItem(SS_URL, u);
			sessionStorage.setItem(SS_KEY, k);
		} catch (e2) {}
		try {
			window.location.reload();
		} catch (e3) {
			location.href = location.href;
		}
		return "";
	}

	function clearSessionConfig() {
		try {
			sessionStorage.removeItem(SS_URL);
			sessionStorage.removeItem(SS_KEY);
		} catch (e4) {}
		invalidateClient();
		try {
			window.location.reload();
		} catch (e5) {
			location.href = location.href;
		}
	}

	function getClient() {
		if (client) return client;
		var cfg = urlKey();
		var sb = window.supabase;
		var createClient = sb && (typeof sb.createClient === "function" ? sb.createClient : (sb.default && typeof sb.default.createClient === "function" ? sb.default.createClient : null));
		if (!cfg || !createClient) return null;
		client = createClient(cfg.url, cfg.key, {
			auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
		});
		return client;
	}

	function isConfigured() {
		return urlKey() !== null;
	}

	function getUser() {
		return cachedUser;
	}

	function setUserFromSession(sess) {
		cachedUser = (sess && sess.user) ? sess.user : null;
		try {
			if (cachedUser && cachedUser.id) {
				document.documentElement.setAttribute("data-trust-user-id", cachedUser.id);
			} else {
				document.documentElement.removeAttribute("data-trust-user-id");
			}
		} catch (e) {}
	}

	function init() {
		if (readyPromise) return readyPromise;
		readyPromise = new Promise(function(resolve) {
			var c = getClient();
			if (!c) {
				setUserFromSession(null);
				resolve(null);
				return;
			}
			c.auth.getSession().then(function(res) {
				setUserFromSession(res.data && res.data.session ? res.data.session : null);
				if (cachedUser) {
					ensureProfile().then(function() { resolve(cachedUser); });
				} else {
					resolve(null);
				}
			}).catch(function() {
				setUserFromSession(null);
				resolve(null);
			});
			c.auth.onAuthStateChange(function(_evt, session) {
				setUserFromSession(session);
			});
		});
		return readyPromise;
	}

	function ensureProfile(displayName) {
		var c = getClient();
		var u = getUser();
		if (!c || !u) return Promise.resolve();
		var name = displayName || (u.user_metadata && u.user_metadata.display_name) || (u.email && u.email.split("@")[0]) || "jugador";
		return c.from("profiles").upsert(
			{ id: u.id, display_name: name, is_admin: false },
			{ onConflict: "id" }
		);
	}

	function signUp(email, password, displayName) {
		var c = getClient();
		if (!c) return Promise.reject(new Error("Supabase no configurado"));
		return c.auth.signUp({
			email: email,
			password: password,
			options: { data: { display_name: displayName || "" } }
		}).then(function(res) {
			if (res.error) throw res.error;
			setUserFromSession(res.data && res.data.session ? res.data.session : null);
			if (getUser()) return ensureProfile(displayName).then(function() { return res; });
			return res;
		});
	}

	function signIn(email, password) {
		var c = getClient();
		if (!c) return Promise.reject(new Error("Supabase no configurado"));
		return c.auth.signInWithPassword({ email: email, password: password }).then(function(res) {
			if (res.error) throw res.error;
			setUserFromSession(res.data && res.data.session ? res.data.session : null);
			return ensureProfile().then(function() { return res; });
		});
	}

	function signOut() {
		var c = getClient();
		if (!c) return Promise.resolve();
		return c.auth.signOut().then(function() {
			setUserFromSession(null);
		});
	}

	function fetchProfile() {
		var c = getClient();
		var u = getUser();
		if (!c || !u) return Promise.resolve(null);
		return c.from("profiles").select("id, display_name, is_admin").eq("id", u.id).maybeSingle().then(function(r) {
			if (r.error) return null;
			return r.data;
		});
	}

	window.TrustAuth = {
		isConfigured: isConfigured,
		getClient: getClient,
		init: init,
		invalidateClient: invalidateClient,
		analyzeSupabaseSetupForm: analyzeSupabaseSetupForm,
		persistSessionConfig: persistSessionConfig,
		clearSessionConfig: clearSessionConfig,
		getUser: getUser,
		signUp: signUp,
		signIn: signIn,
		signOut: signOut,
		fetchProfile: fetchProfile,
		ensureProfile: ensureProfile
	};
})();
