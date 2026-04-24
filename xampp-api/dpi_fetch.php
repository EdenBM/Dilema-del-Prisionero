<?php
/**
 * Lista todos los eventos (panel admin). Misma forma que Supabase: user_id, dpi_session_id, event_payload.
 * GET: ?secret=TU_CLAVE  o cabecera X-Api-Secret
 */
require __DIR__ . '/_bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
	http_response_code(405);
	echo json_encode(['ok' => false, 'error' => 'GET only']);
	exit;
}

dpi_require_secret($cfg);

$limit = isset($_GET['limit']) ? min(200000, max(1, (int) $_GET['limit'])) : 100000;
$userFilter = isset($_GET['user_id']) ? trim((string) $_GET['user_id']) : '';
if (strlen($userFilter) > 128) {
	$userFilter = substr($userFilter, 0, 128);
}

try {
	$pdo = dpi_db();
	if ($userFilter !== '') {
		$st = $pdo->prepare(
			'SELECT user_id, dpi_session_id, event_payload FROM dpi_events WHERE user_id = ? ORDER BY id ASC LIMIT ' . (int) $limit
		);
		$st->execute([$userFilter]);
	} else {
		$st = $pdo->prepare(
			'SELECT user_id, dpi_session_id, event_payload FROM dpi_events ORDER BY id ASC LIMIT ' . (int) $limit
		);
		$st->execute();
	}
	$rows = $st->fetchAll();
	$out = [];
	foreach ($rows as $r) {
		$pl = $r['event_payload'];
		if (is_string($pl)) {
			$decoded = json_decode($pl, true);
			$pl = $decoded !== null ? json_encode($decoded, JSON_UNESCAPED_UNICODE) : $pl;
		} else {
			$pl = json_encode($pl, JSON_UNESCAPED_UNICODE);
		}
		$out[] = [
			'user_id' => $r['user_id'],
			'dpi_session_id' => $r['dpi_session_id'] ?? '',
			'event_payload' => $pl,
		];
	}
	$names = [];
	try {
		$nst = $pdo->query('SELECT user_id, display_name FROM dpi_player_names');
		if ($nst) {
			while ($nr = $nst->fetch(PDO::FETCH_ASSOC)) {
				if (!empty($nr['user_id'])) {
					$names[$nr['user_id']] = (string) $nr['display_name'];
				}
			}
		}
	} catch (Throwable $eNames) {
		$names = [];
	}
	echo json_encode(['ok' => true, 'data' => $out, 'count' => count($out), 'names' => $names]);
} catch (Throwable $e) {
	http_response_code(500);
	echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
