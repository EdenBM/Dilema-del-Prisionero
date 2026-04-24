/**
 * Página dedicada admin.html: panel de jugadores (AdminDashboard) + acciones del header.
 */
(function() {
	"use strict";

	function boot() {
		if (!window.__TRUST_AUTH_READY__) {
			setTimeout(boot, 40);
			return;
		}
		if (!window.AppRole || !AppRole.isLoggedIn() || !AppRole.isAdmin()) {
			try {
				window.location.replace(new URL("index.html", window.location.href).href);
			} catch (e) {
				window.location.href = "index.html";
			}
			return;
		}
		var shell = document.getElementById("admin-shell");
		if (shell) shell.style.display = "block";
		try {
			document.documentElement.classList.add("trust-admin-html");
			document.body.classList.add("trust-admin-page");
		} catch (e0) {}

		/* En admin no hace falta el HUD del operador (evita caja fija y ruido visual). */
		if (window.__TRUST_ADMIN_PAGE__ !== true && window.DPIOperatorHUD && typeof DPIOperatorHUD.init === "function") {
			DPIOperatorHUD.init();
		}

		if (window.AdminDashboard && typeof AdminDashboard.mount === "function") {
			AdminDashboard.mount("#admin-dashboard-root");
		}

		function openIndexNewTab() {
			try {
				var u = new URL("index.html", window.location.href);
				window.open(u.href, "_blank", "noopener,noreferrer");
			} catch (e2) {
				window.open("index.html", "_blank", "noopener,noreferrer");
			}
		}

		var b1 = document.getElementById("admin-open-player");
		if (b1) b1.onclick = openIndexNewTab;

		var blog = document.getElementById("admin-logout");
		if (blog) {
			blog.onclick = function() {
				try {
					sessionStorage.removeItem(AppRole.STORAGE_KEY || "trust_app_role");
					sessionStorage.removeItem(AppRole.LOGIN_OK_KEY || "trust_login_ok");
				} catch (e) {}
				try {
					if (window.TrustLocalAuth && TrustLocalAuth.signOut) TrustLocalAuth.signOut();
				} catch (e4) {}
				try {
					if (window.TrustAuth && TrustAuth.signOut) TrustAuth.signOut();
				} catch (e5) {}
				try {
					window.location.replace(new URL("index.html", window.location.href).href);
				} catch (e6) {
					window.location.href = "index.html";
				}
			};
		}
	}

	if (document.readyState === "complete") boot();
	else window.addEventListener("load", boot);
})();
