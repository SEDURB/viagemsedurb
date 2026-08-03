<?php
/**
 * Lista os wallpapers disponíveis para a tela de login.
 *   GET wallpapers.php -> ["assets/img/foo.jpg", "assets/img/bar.png", ...]
 *
 * Varre a pasta assets/img (irmã da pasta api). Endpoint público: não exige
 * autenticação e não acessa o banco. Se a pasta não existir, retorna [].
 * Basta soltar/remover imagens na pasta — a lista reflete na hora.
 */

require __DIR__ . '/config.php';

$dir = __DIR__ . '/../assets/img';
$out = array();

if (is_dir($dir)) {
    $files = scandir($dir);
    if ($files !== false) {
        foreach ($files as $f) {
            if ($f === '.' || $f === '..') {
                continue;
            }
            if (preg_match('/\.(jpe?g|png|webp|avif)$/i', $f)) {
                // Codifica o nome do arquivo para uso seguro em URL (espaços, acentos).
                $out[] = 'assets/img/' . rawurlencode($f);
            }
        }
    }
    sort($out);
}

json_ok($out);
