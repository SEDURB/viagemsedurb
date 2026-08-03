<?php
/**
 * Usuários.
 *   GET  users.php            -> lista todos os usuários (sem senha)
 *   POST users.php            -> convida/cria usuário
 *                                { ra, name, email, password, role, sector }
 */

require __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = db();

function map_user(array $u)
{
    return [
        'id'                 => (string) $u['id'],
        'ra'                 => $u['ra'],
        'name'               => $u['name'],
        'email'              => $u['email'],
        'role'               => $u['role'],
        'sector'             => $u['sector'],
        'mustChangePassword' => !empty($u['must_change_password']),
    ];
}

if ($method === 'GET') {
    $rows = $pdo->query('SELECT id, ra, name, email, role, sector, must_change_password FROM users ORDER BY id')->fetchAll();
    json_ok(array_map('map_user', $rows));
}

if ($method === 'POST') {
    $in = body();
    $ra = trim(field($in, 'ra', ''));
    $name = trim(field($in, 'name', ''));
    $email = trim(field($in, 'email', ''));
    $password = (string) field($in, 'password', '');
    $role = field($in, 'role', '');
    $sector = trim(field($in, 'sector', ''));

    if ($ra === '' || $name === '' || $email === '' || $password === '') {
        json_error('Preencha todos os campos obrigatórios.');
    }
    if (!str_ends_with(strtolower($email), EMAIL_DOMAIN)) {
        json_error('Apenas e-mails com domínio ' . EMAIL_DOMAIN . ' são permitidos.');
    }
    if (!in_array($role, ['admin', 'solicitante'], true)) {
        json_error('Selecione um perfil válido.');
    }
    if (strlen($password) < 6) {
        json_error('A senha deve ter pelo menos 6 caracteres.');
    }

    $chk = $pdo->prepare('SELECT id FROM users WHERE ra = ? OR email = ? LIMIT 1');
    $chk->execute([$ra, $email]);
    if ($chk->fetch()) {
        json_error('Este RA ou e-mail já está cadastrado.');
    }

    $ins = $pdo->prepare(
        'INSERT INTO users (ra, name, email, password, role, sector) VALUES (?, ?, ?, ?, ?, ?)'
    );
    $ins->execute([$ra, $name, $email, password_hash($password, PASSWORD_DEFAULT), $role, $sector]);

    json_ok(map_user([
        'id' => (int) $pdo->lastInsertId(),
        'ra' => $ra, 'name' => $name, 'email' => $email, 'role' => $role,
        'sector' => $sector, 'must_change_password' => 0,
    ]), 201);
}

if ($method === 'PUT') {
    $id = (int) field($_GET, 'id', 0);
    if ($id <= 0) {
        json_error('Usuário inválido.');
    }
    $action = field($_GET, 'action', '');
    $in = body();

    // Confirma que o usuário existe (usado por ambos os ramos abaixo).
    $target = $pdo->prepare('SELECT role FROM users WHERE id = ? LIMIT 1');
    $target->execute([$id]);
    $current = $target->fetch();
    if (!$current) {
        json_error('Usuário não encontrado.', 404);
    }

    // Definição de senha pelo administrador (senha genérica / redefinição).
    if ($action === 'password') {
        $password = (string) field($in, 'password', '');
        $mustChange = !empty(field($in, 'mustChangePassword', false)) ? 1 : 0;

        if (strlen($password) < 6) {
            json_error('A senha deve ter pelo menos 6 caracteres.');
        }

        $upd = $pdo->prepare('UPDATE users SET password = ?, must_change_password = ? WHERE id = ?');
        $upd->execute([password_hash($password, PASSWORD_DEFAULT), $mustChange, $id]);

        $stmt = $pdo->prepare('SELECT id, ra, name, email, role, sector, must_change_password FROM users WHERE id = ?');
        $stmt->execute([$id]);
        json_ok(map_user($stmt->fetch()));
    }

    // Edição de dados cadastrais (não altera senha nem a flag de troca).
    $name = trim(field($in, 'name', ''));
    $role = field($in, 'role', '');
    $sector = trim(field($in, 'sector', ''));

    if ($name === '') {
        json_error('O nome é obrigatório.');
    }
    if (!in_array($role, ['admin', 'solicitante'], true)) {
        json_error('Selecione um perfil válido.');
    }

    // Não permitir rebaixar o último administrador.
    if ($current['role'] === 'admin' && $role !== 'admin') {
        $admins = (int) $pdo->query("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'")->fetch()['c'];
        if ($admins <= 1) {
            json_error('Não é possível rebaixar o único administrador do sistema.');
        }
    }

    $upd = $pdo->prepare('UPDATE users SET name = ?, role = ?, sector = ? WHERE id = ?');
    $upd->execute([$name, $role, $sector, $id]);

    $stmt = $pdo->prepare('SELECT id, ra, name, email, role, sector, must_change_password FROM users WHERE id = ?');
    $stmt->execute([$id]);
    json_ok(map_user($stmt->fetch()));
}

if ($method === 'DELETE') {
    $id = (int) field($_GET, 'id', 0);
    if ($id <= 0) {
        json_error('Usuário inválido.');
    }
    $target = $pdo->prepare('SELECT role FROM users WHERE id = ? LIMIT 1');
    $target->execute([$id]);
    $current = $target->fetch();
    if (!$current) {
        json_error('Usuário não encontrado.', 404);
    }
    if ($current['role'] === 'admin') {
        $admins = (int) $pdo->query("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'")->fetch()['c'];
        if ($admins <= 1) {
            json_error('Não é possível excluir o único administrador do sistema.');
        }
    }
    $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
    json_ok(['success' => true]);
}

json_error('Método não suportado.', 405);
