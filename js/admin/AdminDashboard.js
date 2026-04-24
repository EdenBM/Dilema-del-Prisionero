/**
 * Panel admin dedicado (admin.html): jugadores en nube, ficha, Excel/CSV y JSON.
 */
(function() {
	"use strict";

	function openPlayerTask() {
		try {
			var u = new URL("index.html", window.location.href);
			window.open(u.href, "_blank", "noopener,noreferrer");
		} catch (e) {
			window.open("index.html", "_blank", "noopener,noreferrer");
		}
	}

	function mount(target) {
		var root = typeof target === "string" ? document.querySelector(target) : target;
		if (!root) return;
		var C = window.AdminCloudCore;
		if (!C) {
			root.innerHTML = "<p>Falta AdminCloudCore.js</p>";
			return;
		}
		var esc = C.esc;

		root.className = "adb-wrap";
		root.innerHTML = "";

		var useMysql = window.TrustMysqlBackend && TrustMysqlBackend.isActive();
		var useSupabase = window.TrustAuth && TrustAuth.isConfigured && TrustAuth.isConfigured();

		if (!useMysql && !useSupabase) {
			var hero0 = document.createElement("div");
			hero0.className = "adb-hero";
			hero0.innerHTML =
				"<h1>Descargas por jugador</h1>" +
				"<p>Para ver la <strong>lista</strong> y bajar <strong>CSV por jugador</strong>, hace falta enlazar <strong>una</strong> fuente de datos: <strong>MySQL (XAMPP)</strong> o <strong>Supabase</strong>. Elige la que use el laboratorio y haz los pasos de la tarjeta de abajo.</p>";
			root.appendChild(hero0);
			var no = document.createElement("div");
			no.className = "adb-card adb-card--muted";
			no.innerHTML =
				"<h2 class=\"adb-h2\">Opción A — MySQL en tu PC (XAMPP)</h2>" +
				"<ol class=\"adb-simple-steps\" style=\"margin:0;padding-left:1.25rem;line-height:1.55;font-size:0.92rem;color:#37474f;\">" +
				"<li>En phpMyAdmin crea o elige la base (p. ej. <code>dilema-prisionero</code>) y ejecuta el SQL de <code>xampp-api/mysql_schema.sql</code>.</li>" +
				"<li>Copia <code>xampp-api/config.example.php</code> a <code>config.php</code>, rellena usuario/clave MySQL y <code>api_secret</code>.</li>" +
				"<li>Sirve la carpeta <code>xampp-api</code> con Apache y anota la URL (p. ej. <code>http://localhost/.../xampp-api</code>).</li>" +
				"<li>En <code>js/config/trustMysql.js</code> pon <code>TRUST_MYSQL_API_BASE</code> y <code>TRUST_MYSQL_API_SECRET</code> (la misma clave que <code>api_secret</code> en PHP).</li>" +
				"<li>Recarga esta página: verás la lista sin iniciar sesión en Supabase.</li>" +
				"</ol>" +
				"<h2 class=\"adb-h2\" style=\"margin-top:18px;\">Opción B — Supabase (nube)</h2>" +
				"<ol class=\"adb-simple-steps\" style=\"margin:0;padding-left:1.25rem;line-height:1.55;font-size:0.92rem;color:#37474f;\">" +
				"<li>Abre <code>js/config/trustBackend.local.js</code> y rellena <code>LOCAL_URL</code> y <code>LOCAL_KEY</code> desde el panel de Supabase (Project Settings → API).</li>" +
				"<li>Recarga esta página e inicia sesión con el correo que tenga <code>is_admin=true</code> en <code>profiles</code>.</li>" +
				"</ol>" +
				"<p class=\"adb-empty\" style=\"margin:14px 0 0;\">Si MySQL está activo en <code>trustMysql.js</code>, los datos del panel salen de tu base local aunque también tengas Supabase configurado.</p>";
			root.appendChild(no);
			return;
		}

		var hero = document.createElement("div");
		hero.className = "adb-hero";
		hero.innerHTML =
			"<h1>Descargas por jugador</h1>" +
			"<p><strong>Lista</strong> a la izquierda → <strong>clic</strong> en el nombre → <strong>Descargar CSV</strong>. Opcional: <strong>CSV todos</strong> en la barra.</p>";
		root.appendChild(hero);

		var card = document.createElement("div");
		card.className = "adb-card";
		card.id = "adb-main-card";
		root.appendChild(card);

		var loginBox = document.createElement("div");
		loginBox.id = "adb-login";
		loginBox.className = "adb-login-grid";
		loginBox.style.display = "none";
		loginBox.innerHTML =
			"<p class=\"adb-h2\" style=\"margin:0 0 4px;\">Entrar</p>" +
			"<p class=\"adb-empty\" style=\"padding:0 0 8px;\">Correo y contraseña de Supabase (cuenta con admin en <code>profiles</code>).</p>" +
			"<label>Correo<input type=\"email\" id=\"adb-email\" autocomplete=\"username\" /></label>" +
			"<label>Contraseña<input type=\"password\" id=\"adb-pass\" autocomplete=\"current-password\" /></label>" +
			"<button type=\"button\" class=\"adb-btn adb-btn--primary\" id=\"adb-btn-login\">Entrar</button>" +
			"<p class=\"adb-msg\" id=\"adb-msg\"></p>";
		card.appendChild(loginBox);

		var appBox = document.createElement("div");
		appBox.id = "adb-app";
		appBox.style.display = "none";
		appBox.innerHTML =
			"<div class=\"adb-toolbar\">" +
			"<p class=\"adb-summary-line\" id=\"adb-summary\" style=\"margin:0;flex:1;\"></p>" +
			"<div style=\"display:flex;gap:8px;flex-wrap:wrap;\">" +
			"<button type=\"button\" class=\"adb-btn adb-btn--primary\" id=\"adb-dl-all-csv\" title=\"Un archivo CSV por cada jugador de la lista (puede tardar)\">CSV todos</button>" +
			"<button type=\"button\" class=\"adb-btn adb-btn--ghost\" id=\"adb-refresh\">Actualizar</button>" +
			"<button type=\"button\" class=\"adb-btn adb-btn--secondary\" id=\"adb-open-task\">Abrir tarea</button>" +
			"<button type=\"button\" class=\"adb-btn adb-btn--ghost\" id=\"adb-signout\">Cerrar sesión</button>" +
			"</div></div>" +
			"<div class=\"adb-grid\">" +
			"<div><h2 class=\"adb-h2\">Participantes</h2><div class=\"adb-player-list\" id=\"adb-names\"></div></div>" +
			"<div class=\"adb-detail\" id=\"adb-detail\"></div>" +
			"</div>";
		card.appendChild(appBox);

		var loginEl = card.querySelector("#adb-login");
		var appEl = card.querySelector("#adb-app");
		var msgEl = card.querySelector("#adb-msg");
		var summaryEl = card.querySelector("#adb-summary");
		var namesEl = card.querySelector("#adb-names");
		var detailEl = card.querySelector("#adb-detail");

		if (useMysql && !useSupabase) {
			var so0 = card.querySelector("#adb-signout");
			if (so0) so0.style.display = "none";
		}

		var lastNameMap = {};
		var selectedUid = null;
		var pollTimer = null;
		var cachedPlayerUidsForBulk = [];
		var lastListSummary = "";

		function unpackMysqlFetch(res) {
			if (!res || Array.isArray(res)) {
				return { data: res || [], names: {} };
			}
			return {
				data: res.data || [],
				names: res.names && typeof res.names === "object" && !Array.isArray(res.names) ? res.names : {}
			};
		}

		function triggerCsvDownload(fname, csv) {
			var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
			var a = document.createElement("a");
			a.href = URL.createObjectURL(blob);
			a.download = fname;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			URL.revokeObjectURL(a.href);
		}

		function downloadAllPlayersCsv() {
			var uids = cachedPlayerUidsForBulk;
			if (!uids || !uids.length) {
				alert("No hay jugadores en la lista. Pulsa Actualizar.");
				return;
			}
			var names = lastNameMap;
			function labelFor(uid) {
				return (names[uid] || "jugador").replace(/[^\w\-]/g, "_").substring(0, 36);
			}
			if (useMysql) {
				if (!window.TrustMysqlBackend || !TrustMysqlBackend.isActive()) return;
				summaryEl.textContent = "Descargando CSV (MySQL)…";
				TrustMysqlBackend.fetchAllRows().then(function(raw) {
					var pak = unpackMysqlFetch(raw);
					var allRows = pak.data;
					var map = {};
					for (var i = 0; i < allRows.length; i++) {
						var r = allRows[i];
						var uid = r.user_id;
						if (!uid) continue;
						if (!map[uid]) map[uid] = [];
						map[uid].push(r);
					}
					var idx = 0;
					function runOne() {
						if (idx >= uids.length) {
							summaryEl.textContent = lastListSummary || "";
							return;
						}
						var uid = uids[idx];
						summaryEl.textContent = "CSV " + (idx + 1) + "/" + uids.length + ": " + (names[uid] || uid.substring(0, 8)) + "…";
						var rows = map[uid];
						if (rows && rows.length) {
							try {
								triggerCsvDownload("dpi_" + labelFor(uid) + "_" + uid.substring(0, 8) + ".csv", C.buildCsvForUser(rows));
							} catch (e1) {}
						}
						idx++;
						setTimeout(runOne, 80);
					}
					runOne();
				}).catch(function(err) {
					summaryEl.textContent = lastListSummary || "";
					alert((err && err.message) ? err.message : "Error al leer MySQL.");
				});
				return;
			}
			var client = TrustAuth.getClient();
			if (!client) return;
			var idx = 0;
			function runOne() {
				if (idx >= uids.length) {
					summaryEl.textContent = lastListSummary || "";
					return;
				}
				var uid = uids[idx];
				summaryEl.textContent = "Descargando CSV " + (idx + 1) + "/" + uids.length + ": " + (names[uid] || uid.substring(0, 8)) + "…";
				client.from("dpi_events").select("user_id, dpi_session_id, event_payload").eq("user_id", uid).limit(20000).then(function(er) {
					if (!er.error && er.data && er.data.length) {
						var csv = C.buildCsvForUser(er.data);
						var fname = "dpi_" + labelFor(uid) + "_" + uid.substring(0, 8) + ".csv";
						try {
							triggerCsvDownload(fname, csv);
						} catch (e1) {}
					}
					idx++;
					setTimeout(runOne, 450);
				}).catch(function() {
					idx++;
					setTimeout(runOne, 450);
				});
			}
			runOne();
		}

		function clearPoll() {
			if (pollTimer) {
				clearInterval(pollTimer);
				pollTimer = null;
			}
		}
		function startPoll() {
			clearPoll();
			pollTimer = setInterval(function() {
				if (document.hidden) return;
				if (useMysql) {
					refreshTable();
					return;
				}
				if (!TrustAuth.getUser()) return;
				refreshTable();
			}, 25000);
		}

		function showLogin() {
			clearPoll();
			loginEl.style.display = "grid";
			appEl.style.display = "none";
		}
		function showApp() {
			loginEl.style.display = "none";
			appEl.style.display = "block";
			startPoll();
		}

		function renderDetail(uid, nameLabel, rows) {
			var agg = C.aggregateFromPayloads(rows.map(function(r) {
				return { user_id: uid, dpi_session_id: r.dpi_session_id, event_payload: r.event_payload };
			}));
			var u = agg[uid];
			var nSess = 0;
			if (u) {
				for (var k in u.sessions) if (Object.prototype.hasOwnProperty.call(u.sessions, k)) nSess++;
			}
			var pts = u ? C.lastCumulativeFromAgg(u) : null;
			var ptsStr = pts != null ? String(pts) : "—";
			var codeCounts = C.countEventCodes(rows);
			var codeTags = Object.keys(codeCounts).sort(function(a, b) { return Number(a) - Number(b); }).map(function(c) {
				return "<span class=\"adb-code-tag\">cód. " + esc(c) + ": " + codeCounts[c] + "</span>";
			}).join("");

			var sorted = C.sortEventsByTime(rows);
			var show = sorted.slice(Math.max(0, sorted.length - 120));
			var tableRows = show.map(function(r) {
				var pl = C.parsePayload(r.event_payload);
				return "<tr><td>" + esc(pl.timestamp_ms) + "</td><td>" + esc(pl.event_code) + "</td><td>" + esc((pl.event_label || "").substring(0, 36)) + "</td>" +
					"<td>" + esc(pl.trial_num) + "</td><td>" + esc(pl.choice) + "</td><td>" + esc(pl.rt_ms) + "</td><td>" + esc(pl.cumulative_human) + "</td></tr>";
			}).join("");

			var csv = C.buildCsvForUser(rows);
			var fname = "dpi_" + (nameLabel || "jugador").replace(/[^\w\-]/g, "_").substring(0, 36) + "_" + uid.substring(0, 8) + ".csv";
			var nm0 = (nameLabel || "").trim();
			var initial = nm0 ? esc(nm0.charAt(0).toUpperCase()) : "?";
			var mysqlDel = useMysql
				? "<button type=\"button\" class=\"adb-btn adb-btn--danger\" id=\"adb-mysql-delete\">Borrar datos (MySQL)</button>"
				: "";

			detailEl.innerHTML =
				"<div class=\"adb-detail-head\">" +
				"<div class=\"adb-avatar\" aria-hidden=\"true\">" + initial + "</div>" +
				"<div><h3 class=\"adb-detail-title\">" + esc(nameLabel || "Participante") + "</h3>" +
				"<div class=\"adb-detail-uid\">" + esc(uid) + "</div></div></div>" +
				"<div class=\"adb-metrics\">" +
				"<span class=\"adb-pill\"><strong>" + rows.length + "</strong> eventos</span>" +
				"<span class=\"adb-pill\"><strong>" + (u ? u.nChoices : 0) + "</strong> decisiones</span>" +
				"<span class=\"adb-pill\"><strong>" + nSess + "</strong> sesiones</span>" +
				"<span class=\"adb-pill\">Puntos (último): <strong>" + esc(ptsStr) + "</strong></span>" +
				"</div>" +
				"<div class=\"adb-actions\">" +
				"<button type=\"button\" class=\"adb-btn adb-btn--primary\" id=\"adb-dl-csv\">Descargar CSV (este jugador)</button>" +
				"<button type=\"button\" class=\"adb-btn adb-btn--secondary\" id=\"adb-dl-json\">Descargar JSON</button>" +
				"<button type=\"button\" class=\"adb-btn adb-btn--ghost\" id=\"adb-open-from-detail\">Abrir tarea</button>" +
				mysqlDel +
				"</div>" +
				"<p class=\"adb-h2\" style=\"font-size:0.85rem;\">Eventos por código</p><div class=\"adb-code-tags\">" + (codeTags || "<span class=\"adb-empty\">—</span>") + "</div>" +
				"<p class=\"adb-h2\" style=\"margin-top:16px;\">Últimos " + show.length + " eventos</p>" +
				"<div class=\"adb-table-wrap\"><table class=\"adb-table\"><thead><tr>" +
				"<th>t (ms)</th><th>cód</th><th>evento</th><th>ens</th><th>elec.</th><th>RT</th><th>cum.</th>" +
				"</tr></thead><tbody>" + (tableRows || "<tr><td colspan=\"7\" class=\"adb-empty\">Sin filas</td></tr>") + "</tbody></table></div>";

			detailEl.querySelector("#adb-dl-csv").onclick = function() {
				try {
					triggerCsvDownload(fname, csv);
				} catch (e) {
					alert("No se pudo descargar el CSV.");
				}
			};
			detailEl.querySelector("#adb-dl-json").onclick = function() {
				try {
					var payload = rows.map(function(r) {
						return {
							user_id: r.user_id,
							dpi_session_id: r.dpi_session_id,
							event: C.parsePayload(r.event_payload)
						};
					});
					var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
					var a = document.createElement("a");
					a.href = URL.createObjectURL(blob);
					a.download = fname.replace(/\.csv$/i, ".json");
					a.click();
					URL.revokeObjectURL(a.href);
				} catch (e2) {
					alert("No se pudo descargar el JSON.");
				}
			};
			detailEl.querySelector("#adb-open-from-detail").onclick = openPlayerTask;
			if (useMysql) {
				var delBtn = detailEl.querySelector("#adb-mysql-delete");
				if (delBtn && window.TrustMysqlBackend && TrustMysqlBackend.deleteUserData) {
					delBtn.onclick = function() {
						if (!confirm("¿Borrar todos los eventos de este usuario en MySQL? No se puede deshacer.")) return;
						TrustMysqlBackend.deleteUserData(uid).then(function() {
							refreshTable();
						}).catch(function(err) {
							alert((err && err.message) ? err.message : "No se pudo borrar.");
						});
					};
				}
			}
		}

		function setSelected(uid) {
			selectedUid = uid;
			var cards = namesEl.querySelectorAll(".adb-player-card");
			for (var i = 0; i < cards.length; i++) {
				var on = cards[i].getAttribute("data-participant-id") === uid;
				cards[i].classList.toggle("is-selected", on);
			}
		}

		function loadParticipant(uid) {
			setSelected(uid);
			var nameLabel = lastNameMap[uid] || "—";
			detailEl.innerHTML = "<p class=\"adb-empty\">Cargando…</p>";
			if (useMysql) {
				if (!window.TrustMysqlBackend || !TrustMysqlBackend.isActive()) {
					detailEl.innerHTML = "<p class=\"adb-msg\">MySQL API no configurada.</p>";
					return;
				}
				TrustMysqlBackend.fetchRows(uid).then(function(raw) {
					var pak = unpackMysqlFetch(raw);
					var rows = pak.data;
					var nice = (pak.names && pak.names[uid]) || nameLabel || lastNameMap[uid];
					if (!rows || !rows.length) {
						detailEl.innerHTML = "<p class=\"adb-empty\">No hay eventos para este usuario.</p>";
						return;
					}
					renderDetail(uid, nice, rows);
				}).catch(function(err) {
					detailEl.innerHTML = "<p class=\"adb-msg\">" + esc(err && err.message ? err.message : String(err)) + "</p>";
				});
				return;
			}
			var client = TrustAuth.getClient();
			if (!client) {
				detailEl.innerHTML = "<p class=\"adb-msg\">Sin cliente Supabase.</p>";
				return;
			}
			client.from("dpi_events").select("user_id, dpi_session_id, event_payload").eq("user_id", uid).limit(20000).then(function(er) {
				if (er.error) {
					detailEl.innerHTML = "<p class=\"adb-msg\">" + esc(er.error.message) + "</p>";
					return;
				}
				var rows = er.data || [];
				if (rows.length === 0) {
					detailEl.innerHTML = "<p class=\"adb-empty\">No hay eventos para este usuario.</p>";
					return;
				}
				renderDetail(uid, nameLabel, rows);
			});
		}

		function buildNameList(nameMap, agg, uids, preserveUid) {
			lastNameMap = nameMap || {};
			uids.sort(function(a, b) {
				var na = (lastNameMap[a] || a).toLowerCase();
				var nb = (lastNameMap[b] || b).toLowerCase();
				if (na !== nb) return na < nb ? -1 : 1;
				return a < b ? -1 : 1;
			});
			if (!uids.length) {
				cachedPlayerUidsForBulk = [];
				namesEl.innerHTML = useMysql
					? "<p class=\"adb-empty\">Sin jugadores con datos todavía (hace falta que la tarea envíe eventos a MySQL).</p>"
					: "<p class=\"adb-empty\">Sin jugadores con datos todavía (hace falta sesión Supabase en la tarea y eventos en nube).</p>";
				detailEl.innerHTML = "<p class=\"adb-empty\">Cuando aparezcan nombres, elige uno.</p>";
				selectedUid = null;
				return;
			}
			cachedPlayerUidsForBulk = uids.slice();
			namesEl.innerHTML = uids.map(function(id) {
				var u = agg[id];
				var label = lastNameMap[id] || "Sin nombre";
				var pts = C.lastCumulativeFromAgg(u);
				var ptsLine = pts != null ? pts + " pts · " : "";
				return "<button type=\"button\" class=\"adb-player-card\" data-participant-id=\"" + esc(id) + "\">" +
					"<span class=\"adb-player-card__name\">" + esc(label) + "</span>" +
					"<span class=\"adb-player-card__meta\">" + esc(ptsLine) + u.nEvents + " eventos · " + u.nChoices + " decisiones</span></button>";
			}).join("");

			namesEl.onclick = function(ev) {
				var t = ev.target;
				while (t && t !== namesEl) {
					if (t.getAttribute && t.getAttribute("data-participant-id")) {
						loadParticipant(t.getAttribute("data-participant-id"));
						return;
					}
					t = t.parentNode;
				}
			};

			if (preserveUid && uids.indexOf(preserveUid) >= 0) {
				loadParticipant(preserveUid);
			} else {
				detailEl.innerHTML = "<p class=\"adb-empty\">Elige un participante en la lista para <strong>Descargar CSV (este jugador)</strong>, o usa el botón <strong>CSV todos</strong> arriba.</p>";
				selectedUid = null;
			}
		}

		function refreshTable() {
			var preserveUid = selectedUid;
			summaryEl.textContent = "Cargando…";
			if (useMysql) {
				if (!window.TrustMysqlBackend || !TrustMysqlBackend.isActive()) return;
				TrustMysqlBackend.fetchAllRows().then(function(raw) {
					var pak = unpackMysqlFetch(raw);
					var rows = pak.data;
					var namesFromDb = pak.names || {};
					var totalRows = rows.length;
					var agg = C.aggregateFromPayloads(rows);
					var uids = Object.keys(agg);
					lastListSummary = uids.length + " jugador(es) · " + totalRows + " filas (MySQL)";
					summaryEl.textContent = lastListSummary;
					if (!uids.length) {
						lastListSummary = "0 jugadores (MySQL)";
						summaryEl.textContent = lastListSummary;
						buildNameList({}, agg, [], null);
						return;
					}
					var allNames = {};
					for (var ni = 0; ni < uids.length; ni++) {
						var idn = uids[ni];
						allNames[idn] = namesFromDb[idn] || ("Jugador " + idn.substring(0, 8));
					}
					buildNameList(allNames, agg, uids, preserveUid);
				}).catch(function(err) {
					summaryEl.textContent = "Error: " + (err && err.message ? err.message : String(err));
				});
				return;
			}
			var client = TrustAuth.getClient();
			if (!client) return;
			TrustAuth.fetchProfile().then(function(prof) {
				if (!prof || !prof.is_admin) {
					msgEl.textContent = "Esta cuenta no tiene is_admin=true en profiles.";
					showLogin();
					return;
				}
				return C.fetchAllDpiEventsForAdmin(client).then(
					function(result) {
						var agg = result.agg;
						var totalRows = result.totalRows;
						var capped = result.capped;
						var uids = Object.keys(agg);
						lastListSummary = uids.length + " jugador(es) · " + totalRows + " filas en nube" + (capped ? " (límite 200k filas leídas)" : "");
						summaryEl.textContent = lastListSummary;
						if (!uids.length) {
							lastListSummary = "0 jugadores en nube";
							summaryEl.textContent = lastListSummary;
							buildNameList({}, agg, [], null);
							return;
						}
						var allNames = {};
						var parts = C.chunk(uids, 80);
						var chain = Promise.resolve();
						for (var p = 0; p < parts.length; p++) {
							(function(ids) {
								chain = chain.then(function() {
									return client.from("profiles").select("id, display_name").in("id", ids).then(function(pr) {
										if (pr.error || !pr.data) return;
										for (var x = 0; x < pr.data.length; x++) {
											var row = pr.data[x];
											if (row.id) allNames[row.id] = row.display_name || row.id;
										}
									});
								});
							})(parts[p]);
						}
						chain.then(function() {
							buildNameList(allNames, agg, uids, preserveUid);
						});
					},
					function(err) {
						summaryEl.textContent = "Error: " + (err && err.message ? err.message : String(err));
					}
				);
			});
		}

		function checkSession() {
			if (useMysql) {
				showApp();
				refreshTable();
				return;
			}
			TrustAuth.init().then(function() {
				if (TrustAuth.getUser()) {
					showApp();
					refreshTable();
				} else {
					showLogin();
				}
			});
		}

		card.querySelector("#adb-btn-login").onclick = function() {
			msgEl.textContent = "";
			var em = card.querySelector("#adb-email").value.trim();
			var pw = card.querySelector("#adb-pass").value;
			if (!em || !pw) {
				msgEl.textContent = "Completa correo y contraseña.";
				return;
			}
			TrustAuth.signIn(em, pw).then(function() {
				showApp();
				refreshTable();
			}).catch(function(e) {
				msgEl.textContent = (e && e.message) ? e.message : "Error al entrar.";
			});
		};
		card.querySelector("#adb-refresh").onclick = function() { refreshTable(); };
		var btnAll = card.querySelector("#adb-dl-all-csv");
		if (btnAll) btnAll.onclick = function() { downloadAllPlayersCsv(); };
		card.querySelector("#adb-signout").onclick = function() {
			TrustAuth.signOut().then(function() { showLogin(); });
		};
		card.querySelector("#adb-open-task").onclick = openPlayerTask;

		checkSession();
	}

	window.AdminDashboard = { mount: mount, openPlayerTask: openPlayerTask };
})();
