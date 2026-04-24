/**
 * Envía cada fila del log DPI a MySQL (API XAMPP) o a Supabase (dpi_events) cuando hay usuario identificado.
 */
(function() {
	"use strict";

	var queue = [];
	var timer = null;
	var FLUSH_MS = 800;

	function currentUserForSync() {
		if (window.TrustAuth && TrustAuth.getUser && TrustAuth.getUser()) {
			return TrustAuth.getUser();
		}
		if (window.TrustLocalAuth && TrustLocalAuth.getUser && TrustLocalAuth.getUser()) {
			return TrustLocalAuth.getUser();
		}
		/* Entró como «equipo» (admin/admin123): no hay TrustLocalAuth, pero MySQL puede agrupar la prueba. */
		if (window.TrustMysqlBackend && TrustMysqlBackend.isActive() && window.AppRole && AppRole.isLoggedIn && AppRole.isLoggedIn() && AppRole.isAdmin && AppRole.isAdmin()) {
			try {
				var k = "trust_mysql_lab_uid";
				var sid = sessionStorage.getItem(k);
				if (!sid) {
					sid = "lab_" + (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)).replace(/[^a-z0-9]/gi, "").substring(0, 48);
					sessionStorage.setItem(k, sid);
				}
				return { id: sid.substring(0, 80), email: "lab@sesion", user_metadata: { display_name: "Equipo (prueba)" } };
			} catch (e) {}
		}
		return null;
	}

	function displayNameForMysql(um) {
		if (!um) return "";
		var m = um.user_metadata && um.user_metadata.display_name;
		if (m && String(m).trim()) return String(m).trim().substring(0, 200);
		if (um.email) return String(um.email).split("@")[0].substring(0, 200);
		return "";
	}

	function flush() {
		timer = null;
		if (!queue.length) {
			return;
		}
		var sid = (window.DPISpec && DPISpec.getSessionId) ? DPISpec.getSessionId() : "";
		if (window.TrustMysqlBackend && TrustMysqlBackend.isActive()) {
			var um = currentUserForSync();
			if (!um) {
				return;
			}
			var batchM = queue.splice(0, queue.length);
			TrustMysqlBackend.insertEvents(um.id, sid, batchM, displayNameForMysql(um)).catch(function(err) {
				if (typeof console !== "undefined" && console.warn) {
					console.warn("TrustSync MySQL:", err && err.message ? err.message : err);
				}
			});
			return;
		}
		var c = window.TrustAuth && TrustAuth.getClient ? TrustAuth.getClient() : null;
		var u = window.TrustAuth && TrustAuth.getUser ? TrustAuth.getUser() : null;
		if (!c || !u) {
			return;
		}
		var batch = queue.splice(0, queue.length);
		var rows = batch.map(function(entry) {
			return {
				user_id: u.id,
				dpi_session_id: sid || "",
				event_payload: entry
			};
		});
		c.from("dpi_events").insert(rows).then(function(r) {
			if (r.error && typeof console !== "undefined" && console.warn) {
				console.warn("TrustSync: insert", r.error.message || r.error);
			}
		});
	}

	function schedule() {
		if (timer) return;
		timer = setTimeout(flush, FLUSH_MS);
	}

	function onEventLogged(entry) {
		if (!entry) return;
		if (window.TrustMysqlBackend && TrustMysqlBackend.isActive()) {
			if (!currentUserForSync()) return;
			queue.push(entry);
			schedule();
			return;
		}
		if (!window.TrustAuth || !TrustAuth.isConfigured || !TrustAuth.isConfigured()) return;
		if (!TrustAuth.getUser || !TrustAuth.getUser()) return;
		queue.push(entry);
		schedule();
	}

	function enabled() {
		if (window.TrustMysqlBackend && TrustMysqlBackend.isActive()) {
			return !!currentUserForSync();
		}
		return !!(TrustAuth && TrustAuth.isConfigured && TrustAuth.isConfigured() && TrustAuth.getUser && TrustAuth.getUser());
	}

	/**
	 * Por qué no se suben eventos a Supabase (para mostrar aviso en la tarea).
	 * - no_cloud: falta URL/clave en trustBackend.js
	 * - no_supabase_session: hay nube pero el jugador no inició sesión con Supabase Auth
	 * - local_only: entró con cuenta solo-local (no sirve para dpi_events: user_id debe ser UUID de Auth)
	 */
	function getStatus() {
		if (window.TrustMysqlBackend && TrustMysqlBackend.isActive()) {
			if (!currentUserForSync()) {
				return {
					ok: false,
					code: "no_user",
					message: "Inicia sesión para guardar los eventos en la base MySQL (XAMPP)."
				};
			}
			return { ok: true, code: "mysql", message: "" };
		}
		if (!window.TrustAuth || !TrustAuth.isConfigured || !TrustAuth.isConfigured()) {
			return { ok: false, code: "no_cloud", message: "Sin nube: configura Supabase (trustBackend.local.js) o MySQL (trustMysql.js + carpeta xampp-api)." };
		}
		var supa = TrustAuth.getUser && TrustAuth.getUser();
		if (supa) return { ok: true, code: "sync", message: "" };
		var local = window.TrustLocalAuth && TrustLocalAuth.getUser && TrustLocalAuth.getUser();
		if (local) {
			return {
				ok: false,
				code: "local_only",
				message: "Cuenta solo en este navegador: el equipo no verá tu sesión en la nube. Inicia sesión con el correo y contraseña del estudio (Supabase)."
			};
		}
		return {
			ok: false,
			code: "no_supabase_session",
			message: "Inicia sesión con tu cuenta del estudio (Supabase) para que se guarden los eventos en el panel del equipo."
		};
	}

	window.TrustSync = {
		onEventLogged: onEventLogged,
		enabled: enabled,
		flush: flush,
		getStatus: getStatus
	};
})();
