<?php
/**
 * Borra todos los eventos y el nombre guardado de un user_id (panel admin MySQL).
 * POST JSON: secret, user_id
 */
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

$userId = isset($data['user_id']) ? trim((string) $data['user_id']) : '';
if ($userId === '' || strlen($userId) > 128) {
	http_response_code(400);
	echo json_encode(['ok' => false, 'error' => 'user_id inválido']);
	exit;
}

$pdo = null;
try {
	$pdo = dpi_db();
	$pdo->beginTransaction();
	$st1 = $pdo->prepare('DELETE FROM dpi_events WHERE user_id = ?');
	$st1->execute([$userId]);
	$deletedEvents = $st1->rowCount();
	$deletedNames = 0;
	try {
		$st2 = $pdo->prepare('DELETE FROM dpi_player_names WHERE user_id = ?');
		$st2->execute([$userId]);
		$deletedNames = $st2->rowCount();
	} catch (Throwable $e2) {
		// tabla opcional si aún no migró
	}
	$pdo->commit();
	echo json_encode(['ok' => true, 'deleted_events' => $deletedEvents, 'deleted_name_row' => $deletedNames]);
} catch (Throwable $e) {
	if ($pdo && $pdo->inTransaction()) {
		$pdo->rollBack();
	}
	http_response_code(500);
	echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
