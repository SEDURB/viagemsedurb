<?php
/**
 * Instalador do banco de dados.
 *
 * Abra este arquivo UMA VEZ no navegador depois de copiar a pasta para o www:
 *   http://localhost/viagemsedurb/api/install.php
 *
 * Ele cria o banco "viagens_sedurb", todas as tabelas e os dados iniciais
 * (usuários de acesso, veículos, motoristas e exemplos). Pode ser executado
 * novamente com segurança — não duplica dados já existentes.
 */

require __DIR__ . '/config.php';

// Este arquivo responde em HTML (e não JSON) para ser lido no navegador.
header('Content-Type: text/html; charset=utf-8');

$log = [];
$erro = null;

try {
    // 1) Cria o banco de dados, se não existir.
    $server = pdo_server();
    $server->exec(
        'CREATE DATABASE IF NOT EXISTS `' . DB_NAME . '`
         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $log[] = 'Banco de dados "' . DB_NAME . '" pronto.';

    $pdo = db();

    // 2) Tabelas.
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            ra VARCHAR(50) NOT NULL UNIQUE,
            name VARCHAR(150) NOT NULL,
            email VARCHAR(150) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role ENUM('admin','solicitante') NOT NULL DEFAULT 'solicitante',
            sector VARCHAR(100) NOT NULL DEFAULT '',
            must_change_password TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $log[] = 'Tabela "users" pronta.';

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS vehicles (
            id INT AUTO_INCREMENT PRIMARY KEY,
            plate VARCHAR(20) NOT NULL,
            model VARCHAR(100) NOT NULL,
            year INT NOT NULL,
            type VARCHAR(50) NOT NULL,
            status ENUM('disponivel','em_uso','manutencao') NOT NULL DEFAULT 'disponivel'
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $log[] = 'Tabela "vehicles" pronta.';

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS drivers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            cnh VARCHAR(30) NOT NULL,
            phone VARCHAR(30) NOT NULL,
            status ENUM('disponivel','em_viagem','indisponivel') NOT NULL DEFAULT 'disponivel'
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $log[] = 'Tabela "drivers" pronta.';

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS requests (
            id INT AUTO_INCREMENT PRIMARY KEY,
            requester_id INT NOT NULL,
            requester_name VARCHAR(150) NOT NULL,
            sector VARCHAR(100) NOT NULL DEFAULT '',
            destination VARCHAR(255) NOT NULL,
            reason TEXT NOT NULL,
            passengers INT NOT NULL DEFAULT 1,
            departure_date DATE NOT NULL,
            departure_time TIME NOT NULL,
            return_date DATE NOT NULL,
            return_time TIME NOT NULL,
            status ENUM('pendente','aprovada','rejeitada','concluida') NOT NULL DEFAULT 'pendente',
            vehicle_id INT NULL,
            driver_id INT NULL,
            notes TEXT NULL,
            rejection_reason TEXT NULL,
            created_at DATE NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $log[] = 'Tabela "requests" pronta.';

    // 2b) Migrações para bancos já existentes (idempotentes: cada passo em
    //     try/catch para ignorar erro quando já foi aplicado).
    // Coluna de "exigir troca de senha".
    try {
        $pdo->exec('ALTER TABLE users ADD COLUMN must_change_password TINYINT(1) NOT NULL DEFAULT 0');
        $log[] = 'Migração: coluna must_change_password adicionada.';
    } catch (Exception $e) {
        // Coluna já existe — segue.
    }
    // Unificação de perfis: Gestor passa a ser Administrador.
    try {
        $changed = $pdo->exec("UPDATE users SET role = 'admin' WHERE role = 'gestor'");
        if ($changed) {
            $log[] = 'Migração: ' . $changed . ' usuário(s) Gestor convertido(s) em Administrador.';
        }
        // Ajusta o ENUM para apenas admin/solicitante (após converter as linhas).
        $pdo->exec("ALTER TABLE users MODIFY role ENUM('admin','solicitante') NOT NULL DEFAULT 'solicitante'");
    } catch (Exception $e) {
        // ENUM já ajustado — segue.
    }

    // 3) Dados iniciais — só insere se a tabela de usuários estiver vazia.
    $hasUsers = (int) $pdo->query('SELECT COUNT(*) AS c FROM users')->fetch()['c'];

    if ($hasUsers === 0) {
        $insUser = $pdo->prepare(
            'INSERT INTO users (id, ra, name, email, password, role, sector)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $insUser->execute([1, '10001', 'Administrador SEDURB', 'admin@sedurb.es.gov.br',
            password_hash('admin123', PASSWORD_DEFAULT), 'admin', 'GEAD']);
        $insUser->execute([3, '10003', 'Servidor Solicitante', 'solicitante@sedurb.es.gov.br',
            password_hash('sol123', PASSWORD_DEFAULT), 'solicitante', 'GEHAB']);
        $log[] = 'Usuários de acesso criados.';

        $insVeh = $pdo->prepare(
            'INSERT INTO vehicles (id, plate, model, year, type, status) VALUES (?, ?, ?, ?, ?, ?)'
        );
        $insVeh->execute([1, 'GOV-1234', 'Toyota Corolla', 2023, 'Sedan', 'disponivel']);
        $insVeh->execute([2, 'GOV-5678', 'Chevrolet S10', 2022, 'Pickup', 'disponivel']);
        $insVeh->execute([3, 'GOV-9012', 'Renault Master', 2021, 'Van', 'em_uso']);
        $insVeh->execute([4, 'GOV-3456', 'Fiat Strada', 2023, 'Pickup', 'manutencao']);
        $insVeh->execute([5, 'GOV-7890', 'VW Virtus', 2024, 'Sedan', 'disponivel']);
        $log[] = 'Veículos cadastrados.';

        $insDrv = $pdo->prepare(
            'INSERT INTO drivers (id, name, cnh, phone, status) VALUES (?, ?, ?, ?, ?)'
        );
        $insDrv->execute([1, 'Pedro Almeida', '12345678900', '(27) 99999-0001', 'disponivel']);
        $insDrv->execute([2, 'Ana Costa', '12345678901', '(27) 99999-0002', 'disponivel']);
        $insDrv->execute([3, 'Roberto Lima', '12345678902', '(27) 99999-0003', 'em_viagem']);
        $insDrv->execute([4, 'Fernanda Souza', '12345678903', '(27) 99999-0004', 'disponivel']);
        $log[] = 'Motoristas cadastrados.';

        $insReq = $pdo->prepare(
            'INSERT INTO requests
             (requester_id, requester_name, sector, destination, reason, passengers,
              departure_date, departure_time, return_date, return_time, status,
              vehicle_id, driver_id, rejection_reason, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $insReq->execute([3, 'Servidor Solicitante', 'GEHAB', 'Escola Municipal do Planalto',
            'Vistoria técnica nas instalações', 3, '2026-08-05', '08:00', '2026-08-05', '12:00',
            'pendente', null, null, null, '2026-07-24']);
        $insReq->execute([3, 'Servidor Solicitante', 'GEHAB', 'Centro Administrativo',
            'Reunião intersetorial', 2, '2026-08-06', '14:00', '2026-08-06', '17:00',
            'pendente', null, null, null, '2026-07-23']);
        $insReq->execute([3, 'Servidor Solicitante', 'GEHAB', 'Almoxarifado Central',
            'Retirada de material', 1, '2026-08-01', '09:00', '2026-08-01', '11:00',
            'aprovada', 3, 3, null, '2026-07-20']);
        $log[] = 'Solicitações de exemplo criadas.';
    } else {
        $log[] = 'Dados já existentes — nenhum dado inicial foi inserido (execução repetida).';
    }
} catch (Exception $e) {
    $erro = $e->getMessage();
}
?>
<!doctype html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Instalação — Agendamento de Veículos SEDURB</title>
    <style>
        body { font-family: system-ui, Arial, sans-serif; background: #f1f5f9; margin: 0; padding: 2rem; color: #0f172a; }
        .card { max-width: 640px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 2rem; box-shadow: 0 4px 20px rgba(0,0,0,.08); }
        h1 { font-size: 1.4rem; margin-top: 0; }
        .ok { color: #15803d; } .err { color: #b91c1c; }
        ul { line-height: 1.7; } li { list-style: none; }
        li::before { content: "✔ "; color: #15803d; font-weight: bold; }
        .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1rem; margin-top: 1rem; }
        code { background: #e2e8f0; padding: .1rem .4rem; border-radius: 4px; }
        a.btn { display: inline-block; margin-top: 1.5rem; background: #1d4ed8; color: #fff; text-decoration: none; padding: .7rem 1.4rem; border-radius: 8px; font-weight: 600; }
    </style>
</head>
<body>
<div class="card">
<?php if ($erro): ?>
    <h1 class="err">✗ Falha na instalação</h1>
    <p>Ocorreu um erro ao preparar o banco de dados:</p>
    <div class="box"><code><?= htmlspecialchars($erro) ?></code></div>
    <p>Verifique se o <strong>MySQL do WampServer está ativo</strong> (ícone verde) e se os dados de
    conexão em <code>api/config.php</code> estão corretos.</p>
<?php else: ?>
    <h1 class="ok">✔ Instalação concluída!</h1>
    <ul>
        <?php foreach ($log as $line): ?><li><?= htmlspecialchars($line) ?></li><?php endforeach; ?>
    </ul>
    <div class="box">
        <strong>Acessos criados (troque as senhas depois):</strong>
        <ul style="margin:.5rem 0 0">
            <li>Administrador — <code>admin@sedurb.es.gov.br</code> / <code>admin123</code></li>
            <li>Solicitante — <code>solicitante@sedurb.es.gov.br</code> / <code>sol123</code></li>
        </ul>
    </div>
    <p style="margin-top:1.5rem"><strong>Importante:</strong> por segurança, apague o arquivo
    <code>api/install.php</code> depois que o sistema estiver funcionando.</p>
    <a class="btn" href="../">Abrir o sistema →</a>
<?php endif; ?>
</div>
</body>
</html>
