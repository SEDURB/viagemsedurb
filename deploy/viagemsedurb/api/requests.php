<?php
/**
 * Solicitações de veículo.
 *   GET    requests.php                      -> todas
 *   GET    requests.php?requesterId=3        -> apenas de um solicitante
 *   POST   requests.php                      -> cria nova solicitação
 *   PUT    requests.php?id=5&action=edit     -> edita (solicitante)
 *   PUT    requests.php?id=5&action=approve  -> aprova { vehicleId, driverId }
 *   PUT    requests.php?id=5&action=reject   -> rejeita { rejectionReason }
 *   DELETE requests.php?id=5                  -> cancela/remove
 */

require __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = db();

function hm($t)
{
    return $t ? substr($t, 0, 5) : '';
}

function map_request(array $r)
{
    return [
        'id'              => (string) $r['id'],
        'requesterId'     => (string) $r['requester_id'],
        'requesterName'   => $r['requester_name'],
        'requesterRa'     => field($r, 'requester_ra', null),
        'sector'          => $r['sector'],
        'destination'     => $r['destination'],
        'reason'          => $r['reason'],
        'passengers'      => (int) $r['passengers'],
        'departureDate'   => $r['departure_date'],
        'departureTime'   => hm($r['departure_time']),
        'returnDate'      => $r['return_date'],
        'returnTime'      => hm($r['return_time']),
        'status'          => $r['status'],
        'vehicleId'       => $r['vehicle_id'] !== null ? (string) $r['vehicle_id'] : null,
        'driverId'        => $r['driver_id'] !== null ? (string) $r['driver_id'] : null,
        'notes'           => $r['notes'],
        'rejectionReason' => $r['rejection_reason'],
        'createdAt'       => $r['created_at'],
    ];
}

$SELECT = 'SELECT r.*, u.ra AS requester_ra
           FROM requests r LEFT JOIN users u ON u.id = r.requester_id';

if ($method === 'GET') {
    $requesterId = field($_GET, 'requesterId', null);
    if ($requesterId !== null) {
        $stmt = $pdo->prepare($SELECT . ' WHERE r.requester_id = ? ORDER BY r.departure_date DESC, r.id DESC');
        $stmt->execute([(int) $requesterId]);
    } else {
        $stmt = $pdo->query($SELECT . ' ORDER BY r.departure_date DESC, r.id DESC');
    }
    json_ok(array_map('map_request', $stmt->fetchAll()));
}

if ($method === 'POST') {
    $in = body();
    $required = ['requesterId', 'destination', 'reason', 'departureDate', 'departureTime', 'returnDate', 'returnTime'];
    foreach ($required as $f) {
        if (empty($in[$f])) {
            json_error('Preencha todos os campos obrigatórios.');
        }
    }

    // Busca nome/setor do solicitante no banco (fonte confiável).
    $u = $pdo->prepare('SELECT name, sector FROM users WHERE id = ? LIMIT 1');
    $u->execute([(int) $in['requesterId']]);
    $user = $u->fetch();
    if (!$user) {
        json_error('Solicitante não encontrado.', 404);
    }

    $ins = $pdo->prepare(
        'INSERT INTO requests
         (requester_id, requester_name, sector, destination, reason, passengers,
          departure_date, departure_time, return_date, return_time, status, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "pendente", ?, ?)'
    );
    $ins->execute([
        (int) $in['requesterId'], $user['name'], $user['sector'],
        trim($in['destination']), trim($in['reason']), max(1, (int) field($in, 'passengers', 1)),
        $in['departureDate'], $in['departureTime'], $in['returnDate'], $in['returnTime'],
        trim(field($in, 'notes', '')) ?: null, date('Y-m-d'),
    ]);

    $stmt = $pdo->prepare($SELECT . ' WHERE r.id = ?');
    $stmt->execute([(int) $pdo->lastInsertId()]);
    json_ok(map_request($stmt->fetch()), 201);
}

if ($method === 'PUT') {
    $id = (int) field($_GET, 'id', 0);
    $action = field($_GET, 'action', 'edit');
    if ($id <= 0) {
        json_error('Solicitação inválida.');
    }
    $in = body();

    if ($action === 'approve') {
        if (empty($in['vehicleId']) || empty($in['driverId'])) {
            json_error('Selecione um veículo e um motorista.');
        }
        $stmt = $pdo->prepare(
            'UPDATE requests SET status = "aprovada", vehicle_id = ?, driver_id = ?, rejection_reason = NULL
             WHERE id = ?'
        );
        $stmt->execute([(int) $in['vehicleId'], (int) $in['driverId'], $id]);
    } elseif ($action === 'reject') {
        if (empty(trim(field($in, 'rejectionReason', '')))) {
            json_error('Informe o motivo da rejeição.');
        }
        $stmt = $pdo->prepare(
            'UPDATE requests SET status = "rejeitada", rejection_reason = ?, vehicle_id = NULL, driver_id = NULL
             WHERE id = ?'
        );
        $stmt->execute([trim($in['rejectionReason']), $id]);
    } elseif ($action === 'edit') {
        $stmt = $pdo->prepare(
            'UPDATE requests SET destination = ?, reason = ?, passengers = ?,
             departure_date = ?, departure_time = ?, return_date = ?, return_time = ?
             WHERE id = ? AND status = "pendente"'
        );
        $stmt->execute([
            trim(field($in, 'destination', '')), trim(field($in, 'reason', '')), max(1, (int) field($in, 'passengers', 1)),
            field($in, 'departureDate', null), field($in, 'departureTime', null),
            field($in, 'returnDate', null), field($in, 'returnTime', null), $id,
        ]);
    } else {
        json_error('Ação inválida.', 404);
    }

    $stmt = $pdo->prepare($SELECT . ' WHERE r.id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        json_error('Solicitação não encontrada.', 404);
    }
    json_ok(map_request($row));
}

if ($method === 'DELETE') {
    $id = (int) field($_GET, 'id', 0);
    if ($id <= 0) {
        json_error('Solicitação inválida.');
    }
    $pdo->prepare('DELETE FROM requests WHERE id = ?')->execute([$id]);
    json_ok(['success' => true]);
}

json_error('Método não suportado.', 405);
