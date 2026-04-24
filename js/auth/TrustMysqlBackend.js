/**
 * API PHP + MySQL (XAMPP). Usado por TrustSync y AdminDashboard si TRUST_MYSQL_API_BASE está definido.
 */
(function () {
	"use strict";

	function base() {
		return (window.TRUST_MYSQL_API_BASE || "").trim().replace(/\/$/, "");
	}

	function secret() {
		return (window.TRUST_MYSQL_API_SECRET || "").trim();
	}

	function isActive() {
		return !!(base() && secret());
	}

	function parseFetchJson(j) {
		return {
			data: j.data || [],
			names: j.names && typeof j.names === "object" && !Array.isArray(j.names) ? j.names : {}
		};
	}

	function insertEvents(userId, dpiSessionId, entries, displayNameOpt) {
		if (!isActive() || !userId || !entries || !entries.length) {
			return Promise.resolve({ ok: true, inserted: 0 });
		}
		var body = {
			secret: secret(),
			user_id: String(userId),
			dpi_session_id: String(dpiSessionId || ""),
			events: entries
		};
		var dn = displayNameOpt != null ? String(displayNameOpt).trim() : "";
		if (dn) {
			body.display_name = dn.substring(0, 200);
		}
		return fetch(base() + "/dpi_insert.php", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		}).then(function (r) {
			return r.json().then(function (j) {
				if (!r.ok || !j.ok) {
					throw new Error((j && j.error) ? j.error : "dpi_insert falló");
				}
				return j;
			});
		});
	}

	function fetchRows(userIdOpt) {
		if (!isActive()) {
			return Promise.reject(new Error("MySQL API no configurada"));
		}
		var q = "secret=" + encodeURIComponent(secret()) + "&limit=200000";
		if (userIdOpt) {
			q += "&user_id=" + encodeURIComponent(String(userIdOpt));
		}
		return fetch(base() + "/dpi_fetch.php?" + q, { method: "GET" }).then(function (r) {
			return r.json().then(function (j) {
				if (!r.ok || !j.ok) {
					throw new Error((j && j.error) ? j.error : "dpi_fetch falló");
				}
				return parseFetchJson(j);
			});
		});
	}

	function fetchAllRows() {
		return fetchRows(null);
	}

	function deleteUserData(userId) {
		if (!isActive() || !userId) {
			return Promise.reject(new Error("MySQL API no configurada"));
		}
		return fetch(base() + "/dpi_delete_user.php", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				secret: secret(),
				user_id: String(userId)
			})
		}).then(function (r) {
			return r.json().then(function (j) {
				if (!r.ok || !j.ok) {
					throw new Error((j && j.error) ? j.error : "dpi_delete_user falló");
				}
				return j;
			});
		});
	}

	window.TrustMysqlBackend = {
		isActive: isActive,
		insertEvents: insertEvents,
		fetchRows: fetchRows,
		fetchAllRows: fetchAllRows,
		deleteUserData: deleteUserData
	};
})();
