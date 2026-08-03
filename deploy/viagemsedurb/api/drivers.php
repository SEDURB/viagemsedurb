<?php
/**
 * Motoristas.
 *   GET  drivers.php  -> lista
 *   POST drivers.php  -> cadastra { name, cnh, phone, status? }
 */

require __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = db();

function map_driver(array $d)
{
    return [
        'id'     => (string) $d['id'],
        'name'   => $d['name'],
        'cnh'    => $d['cnh'],
        'phone'  => $d['phone'],
        'status' => $d['status'],
    ];
}

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM drivers ORDER BY id')->fetchAll();
    json_ok(array_map('map_driver', $rows));
}

if ($method === 'POST') {
    $in = body();
    $name = trim(field($in, 'name', ''));
    $cnh = trim(field($in, 'cnh', ''));
    $phone = trim(field($in, 'phone', ''));
    $status = field($in, 'status', 'disponivel');

    if ($name === '' || $cnh === '' || $phone === '') {
        json_error('Preencha nome, CNH e telefone.');
    }
    if (!in_array($status, ['disponivel', 'em_viagem', 'indisponivel'], true)) {
        $status = 'disponivel';
    }

    $ins = $pdo->prepare('INSERT INTO drivers (name, cnh, phone, status) VALUES (?, ?, ?, ?)');
    $ins->execute([$name, $cnh, $phone, $status]);

    json_ok(map_driver([
        'id' => (int) $pdo->lastInsertId(),
        'name' => $name, 'cnh' => $cnh, 'phone' => $phone, 'status' => $status,
    ]), 201);
}

if ($method === 'PUT') {
    $id = (int) field($_GET, 'id', 0);
    if ($id <= 0) {
        json_error('Motorista inválido.');
    }
    $in = body();
    $name = trim(field($in, 'name', ''));
    $cnh = trim(field($in, 'cnh', ''));
    $phone = trim(field($in, 'phone', ''));
    $status = field($in, 'status', 'disponivel');

    if ($name === '' || $cnh === '' || $phone === '') {
        json_error('Preencha nome, CNH e telefone.');
    }
    if (!in_array($status, ['disponivel', 'em_viagem', 'indisponivel'], true)) {
        $status = 'disponivel';
    }

    $upd = $pdo->prepare('UPDATE drivers SET name = ?, cnh = ?, phone = ?, status = ? WHERE id = ?');
    $upd->execute([$name, $cnh, $phone, $status, $id]);

    json_ok(map_driver([
        'id' => $id, 'name' => $name, 'cnh' => $cnh, 'phone' => $phone, 'status' => $status,
    ]));
}

if ($method === 'DELETE') {
    $id = (int) field($_GET, 'id', 0);
    if ($id <= 0) {
        json_error('Motorista inválido.');
    }
    // Bloqueia exclusão se o motorista estiver vinculado a alguma solicitação.
    $chk = $pdo->prepare('SELECT COUNT(*) AS c FROM requests WHERE driver_id = ?');
    $chk->execute([$id]);
    if ((int) $chk->fetch()['c'] > 0) {
        json_error('Este motorista está vinculado a solicitações e não pode ser excluído. Use o status "Indisponível" para tirá-lo de circulação.');
    }
    $pdo->prepare('DELETE FROM drivers WHERE id = ?')->execute([$id]);
    json_ok(['success' => true]);
}

json_error('Método não suportado.', 405);
