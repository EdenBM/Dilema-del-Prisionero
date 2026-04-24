<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Api-Secret');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
	http_response_code(204);
	exit;
}

$configPath = __DIR__ . '/config.php';
if (!is_readable($configPath)) {
	http_response_code(500);
	echo json_encode(['ok' => false, 'error' => 'Falta config.php (copia config.example.php).']);
	exit;
}
$cfg = require $configPath;
if (empty($cfg['api_secret']) || $cfg['api_secret'] === 'CAMBIA_ESTA_CLAVE_LARGA') {
	http_response_code(500);
	echo json_encode(['ok' => false, 'error' => 'Configura api_secret en config.php']);
	exit;
}

function dpi_db(PDO $pdo = null) {
	global $cfg;
	if ($pdo) {
		return $pdo;
	}
	$port = isset($cfg['db_port']) ? (int) $cfg['db_port'] : 3306;
	if ($port < 1 || $port > 65535) {
		$port = 3306;
	}
	$dsn = 'mysql:host=' . $cfg['db_host'] . ';port=' . $port . ';dbname=' . $cfg['db_name'] . ';charset=' . ($cfg['charset'] ?? 'utf8mb4');
	return new PDO($dsn, $cfg['db_user'], $cfg['db_pass'], [
		PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
		PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
	]);
}

function dpi_require_secret(array $cfg): void {
	$secret = $_SERVER['HTTP_X_API_SECRET'] ?? '';
	if ($secret === '' && isset($_GET['secret'])) {
		$secret = (string) $_GET['secret'];
	}
	if (!hash_equals($cfg['api_secret'], $secret)) {
		http_response_code(403);
		echo json_encode(['ok' => false, 'error' => 'Clave API incorrecta']);
		exit;
	}
}
