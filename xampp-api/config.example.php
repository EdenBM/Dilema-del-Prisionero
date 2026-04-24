<?php
/**
 * Copia este archivo como config.php y rellena.
 * Nunca subas config.php con claves reales a un repo público.
 */
return [
	'db_host' => '127.0.0.1',
	/** Puerto del servidor MySQL/MariaDB (phpMyAdmin suele mostrarlo arriba, ej. 3307) */
	'db_port' => 3306,
	'db_name' => 'dilema-prisionero',
	'db_user' => 'root',
	'db_pass' => '',
	'charset' => 'utf8mb4',
	/** Misma clave que TRUST_MYSQL_API_SECRET en js/config/trustMysql.js */
	'api_secret' => 'CAMBIA_ESTA_CLAVE_LARGA',
];
