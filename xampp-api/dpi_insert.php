<?php
require __DIR__ . '/_bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
	http_response_code(405);
	echo json_encode(['ok' => false, 'error' => 'POST only']);
	exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
	http_response_code(400);
	echo json_encode(['ok' => false, 'error' => 'JSON inválido']);
	exit;
}

if (empty($data['secret']) || !hash_equals($cfg['api_secret'], (string) $data['secret'])) {
	http_response_code(403);
	echo json_encode(['ok' => false, 'error' => 'secret incorrecto']);
	exit;
}

$userId = isset($data['user_id']) ? (string) $data['user_id'] : '';
if ($userId === '') {
	http_response_code(400);
	echo json_encode(['ok' => false, 'error' => 'Falta user_id']);
	exit;
}

$sid = isset($data['dpi_session_id']) ? (string) $data['dpi_session_id'] : '';
$displayName = isset($data['display_name']) ? trim((string) $data['display_name']) : '';
if (strlen($displayName) > 200) {
	$displayName = substr($displayName, 0, 200);
}
$events = $data['events'] ?? null;
if (!is_array($events) || !count($events)) {
	http_response_code(400);
	echo json_encode(['ok' => false, 'error' => 'Falta events[]']);
	exit;
}

try {
	$pdo = dpi_db();
	$sql = 'INSERT INTO dpi_events (user_id, dpi_session_id, event_payload) VALUES (?,?,?)';
	$st = $pdo->prepare($sql);
	$n = 0;
	foreach ($events as $entry) {
		$payload = is_string($entry) ? $entry : json_encode($entry, JSON_UNESCAPED_UNICODE);
		if ($payload === false || $payload === 'null') {
			continue;
		}
		$st->execute([$userId, $sid, $payload]);
		$n++;
	}
	if ($displayName !== '') {
		try {
			$stn = $pdo->prepare(
				'INSERT INTO dpi_player_names (user_id, display_name) VALUES (?, ?) ON DUPLICATE KEY UPDATE display_name = VALUES(display_name), updated_at = CURRENT_TIMESTAMP'
			);
			$stn->execute([$userId, $displayName]);
		} catch (Throwable $eName) {
			// dpi_player_names aún no creada: los eventos igual se guardaron
		}
	}
	echo json_encode(['ok' => true, 'inserted' => $n]);
} catch (Throwable $e) {
	http_response_code(500);
	echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
