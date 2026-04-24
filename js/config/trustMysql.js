/**
 * Backend MySQL (XAMPP / phpMyAdmin) en lugar de Supabase para dpi_events.
 * 1) Importa xampp-api/mysql_schema.sql en la base (ej. dilema-prisionero).
 * 2) Copia xampp-api/config.example.php → config.php y pon usuario/clave MySQL + api_secret.
 * 3) Sirve la carpeta xampp-api con Apache (URL abajo).
 * 4) Rellena TRUST_MYSQL_API_BASE y TRUST_MYSQL_API_SECRET (la misma que api_secret en PHP).
 * Si BASE o SECRET van vacíos, admin.html sigue mostrando solo las instrucciones (no es un bug).
 */
(function () {
	/** Apache: carpeta junction trust-dpi-xampp-api → este proyecto/xampp-api */
	window.TRUST_MYSQL_API_BASE = "http://localhost/trust-dpi-xampp-api";
	/** Mismo valor que api_secret en xampp-api/config.php */
	window.TRUST_MYSQL_API_SECRET = "trust_dpi_local_dev_9f3c2a1b8e7d6c5b4a39281726354ab";
})();
