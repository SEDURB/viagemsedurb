<?php
/**
 * Configuração do banco de dados e utilitários da API.
 *
 * Valores padrão do WampServer (MySQL/MariaDB):
 *   host: localhost | usuário: root | senha: (vazia)
 * Se você tiver definido uma senha para o root do MySQL, altere DB_PASS abaixo.
 */

define('DB_HOST', '127.0.0.1');
define('DB_PORT', '3306');
define('DB_NAME', 'viagens_sedurb');
define('DB_USER', 'root');
define('DB_PASS', ''); // senha padrão do WampServer é vazia

// Domínio de e-mail permitido para cadastro/convite de usuários.
define('EMAIL_DOMAIN', '@sedurb.es.gov.br');

// Cabeçalhos: JSON + acesso a partir de qualquer máquina da rede local.
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Requisição de "preflight" do navegador — responde OK e encerra.
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/**
 * Retorna uma conexão PDO com o banco (sem selecionar database — usado no instalador).
 */
function pdo_server()
{
    $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';charset=utf8mb4';
    return new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
}

/**
 * Retorna uma conexão PDO já apontando para o banco viagens_sedurb.
 */
function db()
{
    static $pdo = null;
    if ($pdo === null) {
        try {
            $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
        } catch (PDOException $e) {
            json_error(
                'Não foi possível conectar ao banco de dados. Abra api/install.php no navegador para criar o banco.',
                500
            );
        }
    }
    return $pdo;
}

// Polyfill: str_ends_with só existe no PHP 8. Garante funcionamento no PHP 5.6/7.
if (!function_exists('str_ends_with')) {
    function str_ends_with($haystack, $needle)
    {
        $len = strlen($needle);
        return $len === 0 || substr($haystack, -$len) === $needle;
    }
}

/**
 * Lê um campo de um array (ex.: $_GET ou o corpo JSON) com valor padrão.
 * Substitui o operador ?? (que só existe no PHP 7+).
 */
function field($arr, $key, $default = null)
{
    return isset($arr[$key]) ? $arr[$key] : $default;
}

/** Lê e decodifica o corpo JSON da requisição. */
function body()
{
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/** Envia uma resposta JSON de sucesso e encerra. */
function json_ok($data = null, $code = 200)
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Envia uma resposta JSON de erro e encerra. */
function json_error($message, $code = 400)
{
    http_response_code($code);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}
