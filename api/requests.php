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
require __DIR__ . '/mailer.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = db();

function hm($t)
{
    return $t ? substr($t, 0, 5) : '';
}

/** E-mails de todos os administradores. */
function admin_emails($pdo)
{
    $rows = $pdo->query("SELECT email FROM users WHERE role = 'admin'")->fetchAll();
    return array_map(function ($r) { return $r['email']; }, $rows);
}

/** E-mail do solicitante (ou null). */
function requester_email($pdo, $requesterId)
{
    $s = $pdo->prepare('SELECT email FROM users WHERE id = ? LIMIT 1');
    $s->execute([(int) $requesterId]);
    $r = $s->fetch();
    return $r ? $r['email'] : null;
}

/** Notifica solicitante (confirmação) e administradores (nova solicitação). */
function notify_new_request($pdo, array $req, $requesterEmail)
{
    if ($requesterEmail) {
        $intro = '<p style="margin:0 0 16px;">Sua solicitação de veículo foi <strong>registrada</strong> e está '
            . '<strong>pendente de aprovação</strong>. Guarde este e-mail como comprovante.</p>';
        send_email(
            $requesterEmail,
            'Solicitação de veículo registrada (#' . $req['id'] . ')',
            email_layout('Solicitação de veículo registrada', $intro . request_rows_html($req))
        );
    }
    $admins = admin_emails($pdo);
    if ($admins) {
        $intro = '<p style="margin:0 0 16px;">Uma nova solicitação de veículo foi registrada e aguarda avaliação '
            . 'no <strong>Painel de Aprovação</strong>.</p>';
        send_email(
            $admins,
            'Nova solicitação de veículo — ' . $req['requesterName'],
            email_layout('Nova solicitação de veículo', $intro . request_rows_html($req))
        );
    }
}

/** Notifica solicitante + administradores sobre aprovação/rejeição. */
function notify_decision($pdo, array $req, $tipo, array $extra)
{
    $emails = admin_emails($pdo);
    $re = requester_email($pdo, $req['requesterId']);
    if ($re) {
        array_unshift($emails, $re);
    }
    if (!$emails) {
        return;
    }

    if ($tipo === 'aprovada') {
        $titulo = 'Solicitação aprovada';
        $assunto = 'Solicitação #' . $req['id'] . ' aprovada';
        $intro = '<p style="margin:0 0 16px;">A solicitação abaixo foi <strong style="color:#16a34a;">APROVADA</strong>.</p>';
    } else {
        $titulo = 'Solicitação rejeitada';
        $assunto = 'Solicitação #' . $req['id'] . ' rejeitada';
        $intro = '<p style="margin:0 0 16px;">A solicitação abaixo foi <strong style="color:#b91c1c;">REJEITADA</strong>.</p>';
    }
    send_email($emails, $assunto, email_layout($titulo, $intro . request_rows_html($req, $extra)));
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

    // Busca nome/setor/e-mail do solicitante no banco (fonte confiável).
    $u = $pdo->prepare('SELECT name, sector, email FROM users WHERE id = ? LIMIT 1');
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
    $req = map_request($stmt->fetch());

    // Notificações (best-effort: nunca interrompe a resposta).
    try {
        notify_new_request($pdo, $req, $user['email']);
    } catch (Exception $e) {
        // Ignora falhas de e-mail.
    }

    json_ok($req, 201);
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
    $req = map_request($row);

    // Notificações de aprovação/rejeição (best-effort).
    try {
        if ($action === 'approve') {
            $extra = array();
            if (!empty($req['vehicleId'])) {
                $v = $pdo->prepare('SELECT plate, model FROM vehicles WHERE id = ? LIMIT 1');
                $v->execute([(int) $req['vehicleId']]);
                $veh = $v->fetch();
                if ($veh) {
                    $extra['Veículo'] = $veh['plate'] . ' - ' . $veh['model'];
                }
            }
            if (!empty($req['driverId'])) {
                $d = $pdo->prepare('SELECT name FROM drivers WHERE id = ? LIMIT 1');
                $d->execute([(int) $req['driverId']]);
                $drv = $d->fetch();
                if ($drv) {
                    $extra['Motorista'] = $drv['name'];
                }
            }
            notify_decision($pdo, $req, 'aprovada', $extra);
        } elseif ($action === 'reject') {
            notify_decision($pdo, $req, 'rejeitada', array('Motivo da rejeição' => $req['rejectionReason']));
        }
    } catch (Exception $e) {
        // Ignora falhas de e-mail.
    }

    json_ok($req);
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
