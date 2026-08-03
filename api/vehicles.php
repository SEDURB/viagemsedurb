<?php
/**
 * Veículos.
 *   GET  vehicles.php  -> lista
 *   POST vehicles.php  -> cadastra { plate, model, year, type, status? }
 */

require __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = db();

function map_vehicle(array $v)
{
    return [
        'id'     => (string) $v['id'],
        'plate'  => $v['plate'],
        'model'  => $v['model'],
        'year'   => (int) $v['year'],
        'type'   => $v['type'],
        'status' => $v['status'],
    ];
}

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM vehicles ORDER BY id')->fetchAll();
    json_ok(array_map('map_vehicle', $rows));
}

if ($method === 'POST') {
    $in = body();
    $plate = trim(field($in, 'plate', ''));
    $model = trim(field($in, 'model', ''));
    $year = (int) field($in, 'year', 0);
    $type = trim(field($in, 'type', ''));
    $status = field($in, 'status', 'disponivel');

    if ($plate === '' || $model === '' || $year <= 0 || $type === '') {
        json_error('Preencha placa, modelo, ano e tipo.');
    }
    if (!in_array($status, ['disponivel', 'em_uso', 'manutencao'], true)) {
        $status = 'disponivel';
    }

    $ins = $pdo->prepare('INSERT INTO vehicles (plate, model, year, type, status) VALUES (?, ?, ?, ?, ?)');
    $ins->execute([$plate, $model, $year, $type, $status]);

    json_ok(map_vehicle([
        'id' => (int) $pdo->lastInsertId(),
        'plate' => $plate, 'model' => $model, 'year' => $year, 'type' => $type, 'status' => $status,
    ]), 201);
}

if ($method === 'PUT') {
    $id = (int) field($_GET, 'id', 0);
    if ($id <= 0) {
        json_error('Veículo inválido.');
    }
    $in = body();
    $plate = trim(field($in, 'plate', ''));
    $model = trim(field($in, 'model', ''));
    $year = (int) field($in, 'year', 0);
    $type = trim(field($in, 'type', ''));
    $status = field($in, 'status', 'disponivel');

    if ($plate === '' || $model === '' || $year <= 0 || $type === '') {
        json_error('Preencha placa, modelo, ano e tipo.');
    }
    if (!in_array($status, ['disponivel', 'em_uso', 'manutencao'], true)) {
        $status = 'disponivel';
    }

    $upd = $pdo->prepare('UPDATE vehicles SET plate = ?, model = ?, year = ?, type = ?, status = ? WHERE id = ?');
    $upd->execute([$plate, $model, $year, $type, $status, $id]);

    json_ok(map_vehicle([
        'id' => $id, 'plate' => $plate, 'model' => $model, 'year' => $year, 'type' => $type, 'status' => $status,
    ]));
}

if ($method === 'DELETE') {
    $id = (int) field($_GET, 'id', 0);
    if ($id <= 0) {
        json_error('Veículo inválido.');
    }
    // Bloqueia exclusão se o veículo estiver vinculado a alguma solicitação.
    $chk = $pdo->prepare('SELECT COUNT(*) AS c FROM requests WHERE vehicle_id = ?');
    $chk->execute([$id]);
    if ((int) $chk->fetch()['c'] > 0) {
        json_error('Este veículo está vinculado a solicitações e não pode ser excluído. Use o status "Manutenção" para tirá-lo de circulação.');
    }
    $pdo->prepare('DELETE FROM vehicles WHERE id = ?')->execute([$id]);
    json_ok(['success' => true]);
}

json_error('Método não suportado.', 405);
