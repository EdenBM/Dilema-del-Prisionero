/**
 * Lógica compartida: agregación dpi_events, CSV, paginación admin.
 * Usado por AdminRemotePanel (index) y AdminDashboard (admin.html).
 */
(function() {
	"use strict";

	function esc(s) {
		if (s == null || s === undefined) return "";
		return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	}

	function escapeCSV(val) {
		if (val == null || val === "") return "";
		var str = String(val);
		if (/[,\n"]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
		return str;
	}

	function parsePayload(pl) {
		if (pl == null) return {};
		if (typeof pl === "string") {
			try {
				return JSON.parse(pl);
			} catch (e) {
				return {};
			}
		}
		return pl;
	}

	function aggregateFromPayloads(rows) {
		var map = {};
		for (var i = 0; i < rows.length; i++) {
			var uid = rows[i].user_id;
			if (!uid) continue;
			var pl = parsePayload(rows[i].event_payload);
			var sid = rows[i].dpi_session_id || "";
			if (!map[uid]) {
				map[uid] = {
					nEvents: 0,
					sessions: {},
					nChoices: 0,
					bestTs: -1,
					lastPayload: null
				};
			}
			var u = map[uid];
			u.nEvents++;
			if (sid) u.sessions[sid] = true;
			var ec = pl && pl.event_code;
			var ecn = typeof ec === "string" ? parseInt(ec, 10) : ec;
			if (ecn === 41) u.nChoices++;
			var ts = pl && pl.timestamp_ms;
			var tsn = typeof ts === "number" ? ts : (typeof ts === "string" ? parseFloat(ts) : NaN);
			if (!isNaN(tsn) && tsn >= u.bestTs) {
				u.bestTs = tsn;
				u.lastPayload = pl;
			}
		}
		return map;
	}

	function mergeAggregates(dest, src) {
		for (var uid in src) {
			if (!Object.prototype.hasOwnProperty.call(src, uid)) continue;
			var b = src[uid];
			if (!dest[uid]) {
				dest[uid] = {
					nEvents: b.nEvents,
					sessions: Object.assign({}, b.sessions),
					nChoices: b.nChoices,
					bestTs: b.bestTs,
					lastPayload: b.lastPayload
				};
				continue;
			}
			var a = dest[uid];
			a.nEvents += b.nEvents;
			a.nChoices += b.nChoices;
			for (var k in b.sessions) {
				if (Object.prototype.hasOwnProperty.call(b.sessions, k)) a.sessions[k] = true;
			}
			if (b.bestTs > a.bestTs) {
				a.bestTs = b.bestTs;
				a.lastPayload = b.lastPayload;
			}
		}
	}

	function fetchAllDpiEventsForAdmin(client) {
		var PAGE = 2500;
		var MAX_ROWS = 200000;
		var agg = {};
		var totalRows = 0;
		function loadFrom(from) {
			return client
				.from("dpi_events")
				.select("user_id, dpi_session_id, event_payload")
				.order("id", { ascending: true })
				.range(from, from + PAGE - 1)
				.then(function(er) {
					if (er.error) return Promise.reject(er.error);
					var rows = er.data || [];
					totalRows += rows.length;
					mergeAggregates(agg, aggregateFromPayloads(rows));
					if (rows.length < PAGE || totalRows >= MAX_ROWS) {
						return { agg: agg, totalRows: totalRows, capped: totalRows >= MAX_ROWS && rows.length === PAGE };
					}
					return loadFrom(from + PAGE);
				});
		}
		return loadFrom(0);
	}

	function lastCumulativeFromAgg(u) {
		if (!u || !u.lastPayload) return null;
		var ch = u.lastPayload.cumulative_human;
		if (ch === "" || ch == null) return null;
		var n = Number(ch);
		return isNaN(n) ? null : n;
	}

	function sortEventsByTime(rows) {
		var copy = rows.slice();
		copy.sort(function(a, b) {
			var pa = parsePayload(a.event_payload);
			var pb = parsePayload(b.event_payload);
			var ta = Number(pa.timestamp_ms) || 0;
			var tb = Number(pb.timestamp_ms) || 0;
			return ta - tb;
		});
		return copy;
	}

	function countEventCodes(rows) {
		var counts = {};
		for (var i = 0; i < rows.length; i++) {
			var pl = parsePayload(rows[i].event_payload);
			var ec = pl && pl.event_code;
			var key = ec != null ? String(ec) : "?";
			counts[key] = (counts[key] || 0) + 1;
		}
		return counts;
	}

	function buildCsvForUser(rows) {
		var header = "timestamp_ms,event_code,event_label,phase,session_id,block_num,trial_num,choice,outcome,rt_ms,payoff_human,payoff_agent,cumulative_human,dpi_session_id";
		var lines = [header];
		var sorted = sortEventsByTime(rows);
		for (var i = 0; i < sorted.length; i++) {
			var pl = parsePayload(sorted[i].event_payload);
			var sid = sorted[i].dpi_session_id || "";
			lines.push([
				pl.timestamp_ms, pl.event_code, pl.event_label, pl.phase, pl.session_id,
				pl.block_num, pl.trial_num, pl.choice, pl.outcome, pl.rt_ms,
				pl.payoff_human, pl.payoff_agent, pl.cumulative_human, sid
			].map(escapeCSV).join(","));
		}
		return lines.join("\n");
	}

	function chunk(arr, size) {
		var out = [];
		for (var j = 0; j < arr.length; j += size) out.push(arr.slice(j, j + size));
		return out;
	}

	window.AdminCloudCore = {
		esc: esc,
		escapeCSV: escapeCSV,
		parsePayload: parsePayload,
		aggregateFromPayloads: aggregateFromPayloads,
		mergeAggregates: mergeAggregates,
		fetchAllDpiEventsForAdmin: fetchAllDpiEventsForAdmin,
		lastCumulativeFromAgg: lastCumulativeFromAgg,
		sortEventsByTime: sortEventsByTime,
		countEventCodes: countEventCodes,
		buildCsvForUser: buildCsvForUser,
		chunk: chunk
	};
})();
