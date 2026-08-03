<?php
/**
 * Autenticação: login e cadastro.
 *   POST auth.php?action=login     { email, password }
 *   POST auth.php?action=register  { ra, name, email, password, sector }
 * Retorna o usuário (sem a senha) em caso de sucesso.
 */

require __DIR__ . '/config.php';

$action = field($_GET, 'action', '');
$in = body();

function public_user(array $u)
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

if ($action === 'login') {
    $email = trim(field($in, 'email', ''));
    $password = (string) field($in, 'password', '');
    if ($email === '' || $password === '') {
        json_error('Informe e-mail e senha.');
    }

    $stmt = db()->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        json_error('Credenciais inválidas. Verifique seu e-mail e senha.', 401);
    }
    json_ok(public_user($user));
}

if ($action === 'register') {
    $ra = trim(field($in, 'ra', ''));
    $name = trim(field($in, 'name', ''));
    $email = trim(field($in, 'email', ''));
    $password = (string) field($in, 'password', '');
    $sector = trim(field($in, 'sector', ''));

    if ($ra === '' || $name === '' || $email === '' || $password === '') {
        json_error('Preencha todos os campos obrigatórios.');
    }
    if (!str_ends_with(strtolower($email), EMAIL_DOMAIN)) {
        json_error('Apenas e-mails com domínio ' . EMAIL_DOMAIN . ' são permitidos.');
    }
    if (strlen($password) < 6) {
        json_error('A senha deve ter pelo menos 6 caracteres.');
    }

    $pdo = db();
    $chk = $pdo->prepare('SELECT id FROM users WHERE ra = ? OR email = ? LIMIT 1');
    $chk->execute([$ra, $email]);
    if ($chk->fetch()) {
        json_error('Este RA ou e-mail já está cadastrado.');
    }

    $ins = $pdo->prepare(
        'INSERT INTO users (ra, name, email, password, role, sector)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $ins->execute([$ra, $name, $email, password_hash($password, PASSWORD_DEFAULT), 'solicitante', $sector]);

    $id = (int) $pdo->lastInsertId();
    json_ok(public_user([
        'id' => $id, 'ra' => $ra, 'name' => $name, 'email' => $email,
        'role' => 'solicitante', 'sector' => $sector, 'must_change_password' => 0,
    ]), 201);
}

if ($action === 'change-password') {
    $email = trim(field($in, 'email', ''));
    $current = (string) field($in, 'currentPassword', '');
    $new = (string) field($in, 'newPassword', '');

    if ($email === '' || $current === '' || $new === '') {
        json_error('Preencha a senha atual e a nova senha.');
    }
    if (strlen($new) < 6) {
        json_error('A nova senha deve ter pelo menos 6 caracteres.');
    }

    $pdo = db();
    $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($current, $user['password'])) {
        json_error('Senha atual incorreta.', 401);
    }

    $upd = $pdo->prepare('UPDATE users SET password = ?, must_change_password = 0 WHERE id = ?');
    $upd->execute([password_hash($new, PASSWORD_DEFAULT), (int) $user['id']]);

    $user['password'] = null;
    $user['must_change_password'] = 0;
    json_ok(public_user($user));
}

json_error('Ação inválida.', 404);
