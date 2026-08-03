<?php
/**
 * Envio de e-mail via SMTP — cliente mínimo, sem dependências externas.
 *
 * Usa as constantes SMTP_* definidas em config.php. Enquanto SMTP_HOST estiver
 * vazio, o envio fica desativado (send_email retorna false sem erro). Todo o
 * envio é "best-effort": qualquer falha resulta em false, nunca em exceção,
 * para não interromper as operações da API.
 *
 * Compatível com PHP 5.6+.
 */

require_once __DIR__ . '/config.php';

/** True quando o envio de e-mail está configurado. */
function smtp_enabled()
{
    return defined('SMTP_HOST') && SMTP_HOST !== '';
}

/**
 * Lê a resposta do servidor SMTP (trata respostas de múltiplas linhas, como
 * "250-..." seguido de "250 ..."). Retorna o código numérico ou 0.
 */
function smtp_read($fp)
{
    $code = 0;
    while (($line = fgets($fp, 515)) !== false) {
        $code = (int) substr($line, 0, 3);
        // A última linha traz um espaço na 4ª posição; continuação traz "-".
        if (!isset($line[3]) || $line[3] === ' ') {
            break;
        }
    }
    return $code;
}

/** Envia um comando e confere o código de resposta esperado. */
function smtp_cmd($fp, $cmd, $expected)
{
    if ($cmd !== null) {
        fwrite($fp, $cmd . "\r\n");
    }
    $code = smtp_read($fp);
    if (!in_array($code, (array) $expected, true)) {
        throw new Exception('SMTP: resposta inesperada (' . $code . ').');
    }
    return $code;
}

/** Codifica cabeçalhos com acentos (RFC 2047). */
function smtp_encode_header($text)
{
    if (preg_match('/[^\x20-\x7E]/', $text)) {
        return '=?UTF-8?B?' . base64_encode($text) . '?=';
    }
    return $text;
}

/**
 * Envia um e-mail HTML para um ou mais destinatários.
 * @param string|array $to      Destinatário(s).
 * @param string       $subject Assunto.
 * @param string       $htmlBody Corpo em HTML.
 * @return bool True em sucesso; false se desativado ou em qualquer falha.
 */
function send_email($to, $subject, $htmlBody)
{
    if (!smtp_enabled()) {
        return false;
    }
    $recipients = array_values(array_unique(array_filter(array_map('trim', (array) $to))));
    if (!$recipients) {
        return false;
    }
    // Remove quebras de linha do assunto (evita injeção de cabeçalho).
    $subject = str_replace(array("\r", "\n"), ' ', (string) $subject);

    $fp = null;
    try {
        $secure = defined('SMTP_SECURE') ? SMTP_SECURE : '';
        $host = ($secure === 'ssl' ? 'ssl://' : '') . SMTP_HOST;

        $fp = @stream_socket_client(
            $host . ':' . SMTP_PORT,
            $errno, $errstr, 8, STREAM_CLIENT_CONNECT, stream_context_create()
        );
        if (!$fp) {
            return false;
        }
        stream_set_timeout($fp, 8);

        smtp_read($fp); // saudação 220
        $ehlo = preg_replace('/[^A-Za-z0-9.\-]/', '', (string) field($_SERVER, 'SERVER_NAME', 'localhost'));
        if ($ehlo === '') {
            $ehlo = 'localhost';
        }
        smtp_cmd($fp, 'EHLO ' . $ehlo, 250);

        if ($secure === 'tls') {
            smtp_cmd($fp, 'STARTTLS', 220);
            $crypto = STREAM_CRYPTO_METHOD_TLS_CLIENT;
            if (defined('STREAM_CRYPTO_METHOD_TLSv1_1_CLIENT')) {
                $crypto |= STREAM_CRYPTO_METHOD_TLSv1_1_CLIENT;
            }
            if (defined('STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT')) {
                $crypto |= STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
            }
            if (!stream_socket_enable_crypto($fp, true, $crypto)) {
                throw new Exception('SMTP: falha ao iniciar TLS.');
            }
            smtp_cmd($fp, 'EHLO ' . $ehlo, 250);
        }

        if (SMTP_USER !== '') {
            smtp_cmd($fp, 'AUTH LOGIN', 334);
            smtp_cmd($fp, base64_encode(SMTP_USER), 334);
            smtp_cmd($fp, base64_encode(SMTP_PASS), 235);
        }

        smtp_cmd($fp, 'MAIL FROM:<' . SMTP_FROM . '>', 250);
        foreach ($recipients as $rcpt) {
            smtp_cmd($fp, 'RCPT TO:<' . $rcpt . '>', array(250, 251));
        }
        smtp_cmd($fp, 'DATA', 354);

        $headers = array(
            'Date: ' . date('r'),
            'From: ' . smtp_encode_header(SMTP_FROM_NAME) . ' <' . SMTP_FROM . '>',
            'To: ' . implode(', ', $recipients),
            'Subject: ' . smtp_encode_header($subject),
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
        );
        // Dot-stuffing: "." no início de linha é duplicado.
        $body = preg_replace('/^\./m', '..', $htmlBody);
        fwrite($fp, implode("\r\n", $headers) . "\r\n\r\n" . $body . "\r\n");
        smtp_cmd($fp, '.', 250);

        // Encerra educadamente; ignora o resultado do QUIT.
        @fwrite($fp, "QUIT\r\n");
        fclose($fp);
        return true;
    } catch (Exception $e) {
        if ($fp) {
            @fclose($fp);
        }
        return false;
    }
}

/** Converte 'YYYY-MM-DD' em 'DD/MM/YYYY' (mantém o valor se não casar). */
function br_date($d)
{
    if (preg_match('/^(\d{4})-(\d{2})-(\d{2})/', (string) $d, $m)) {
        return $m[3] . '/' . $m[2] . '/' . $m[1];
    }
    return (string) $d;
}

/** HTML completo do e-mail, no estilo do frame institucional. */
function email_layout($titulo, $conteudoHtml)
{
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width, initial-scale=1"></head>'
        . '<body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-top:5px solid #16a34a;border-radius:6px;">'
        . '<tr><td style="padding:28px 32px 8px;">'
        . '<h1 style="margin:0 0 4px;font-size:18px;color:#111827;">' . htmlspecialchars($titulo) . '</h1>'
        . '<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;">'
        . $conteudoHtml
        . '</td></tr>'
        . '<tr><td style="background:#312e81;color:#ffffff;padding:12px 32px;font-size:13px;font-weight:bold;text-align:center;">'
        . 'SEDURB &mdash; Sistema de Agendamento de Ve&iacute;culos</td></tr>'
        . '<tr><td style="padding:12px 32px;font-size:12px;color:#6b7280;text-align:center;">'
        . 'Esta mensagem foi enviada por um sistema autom&aacute;tico de notifica&ccedil;&atilde;o. N&atilde;o responda.</td></tr>'
        . '</table></body></html>';
}

/**
 * Tabela HTML com os dados de uma solicitação (array vindo de map_request).
 * Todos os valores são escapados. $extra permite acrescentar linhas
 * (ex.: 'Veículo' => '...', 'Motorista' => '...', 'Motivo da rejeição' => '...').
 */
function request_rows_html(array $req, array $extra = array())
{
    $rows = array(
        'Solicitação' => '#' . field($req, 'id', ''),
        'Solicitante' => field($req, 'requesterName', ''),
        'Setor'       => field($req, 'sector', ''),
        'Destino'     => field($req, 'destination', ''),
        'Motivo'      => field($req, 'reason', ''),
        'Passageiros' => field($req, 'passengers', ''),
        'Saída'       => br_date(field($req, 'departureDate', '')) . ' às ' . field($req, 'departureTime', ''),
        'Retorno'     => br_date(field($req, 'returnDate', '')) . ' às ' . field($req, 'returnTime', ''),
    );
    $notes = field($req, 'notes', '');
    if ($notes) {
        $rows['Observações'] = $notes;
    }
    foreach ($extra as $k => $v) {
        $rows[$k] = $v;
    }

    $html = '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px;">';
    foreach ($rows as $label => $value) {
        $html .= '<tr>'
            . '<td style="padding:6px 12px 6px 0;color:#6b7280;vertical-align:top;white-space:nowrap;">' . htmlspecialchars($label) . '</td>'
            . '<td style="padding:6px 0;color:#111827;">' . htmlspecialchars((string) $value) . '</td>'
            . '</tr>';
    }
    $html .= '</table>';
    return $html;
}
