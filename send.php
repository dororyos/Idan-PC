<?php
/**
 * send.php - contact-form handler for my365.co.il
 * Drop-in replacement for the "form that only opens WhatsApp".
 *
 * Requirements: PHP 7.4+ on the hosting account (Apache). No database needed.
 * Change $MAIL_TO if the mailbox ever changes.
 */

declare(strict_types=1);

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$MAIL_TO        = 'lior@my365.co.il';
$MAIL_FROM      = 'noreply@my365.co.il';   // must be on your own domain, or mail is spam-filtered
$MAIL_FROM_NAME = 'אתר עידן המחשבים';
$LOG_FILE       = __DIR__ . '/../leads.csv'; // outside the web root; keep out of public_html
$RATE_LIMIT     = 5;                        // submissions
$RATE_WINDOW    = 600;                      // per 10 minutes, per IP

$isFetch = isset($_SERVER['HTTP_X_REQUESTED_WITH'])
    && strtolower((string) $_SERVER['HTTP_X_REQUESTED_WITH']) === 'fetch';

function respond(bool $ok, string $message, bool $isFetch, int $status = 200): void
{
    if ($isFetch) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        $target = $ok ? 'thank-you.html?sent=1' : 'index.html?error=1#contact';
        header('Location: ' . $target, true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /', true, 303);
    exit;
}

$clean = static function (string $value, int $max = 500): string {
    $value = trim(str_replace(["\r", "\n", "\0"], ' ', $value));
    $value = strip_tags($value);
    return mb_substr($value, 0, $max, 'UTF-8');
};

// Honeypot: bots fill the hidden field. Pretend success, send nothing.
if (!empty($_POST['company_website'])) {
    respond(true, 'ok', $isFetch);
}

$name    = $clean((string) ($_POST['name'] ?? ''), 120);
$email   = $clean((string) ($_POST['email'] ?? ''), 160);
$phone   = $clean((string) ($_POST['phone'] ?? ''), 40);
$message = trim(strip_tags((string) ($_POST['message'] ?? '')));
$message = mb_substr(str_replace("\0", '', $message), 0, 4000, 'UTF-8');
$consent = !empty($_POST['consent']);
$source  = $clean((string) ($_POST['source_page'] ?? 'home'), 40);

if ($name === '' || $phone === '') {
    respond(false, 'missing_name_or_phone', $isFetch, 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'invalid_email', $isFetch, 422);
}
if (!$consent) {
    respond(false, 'missing_consent', $isFetch, 422);
}
if (preg_match('/https?:\/\/|\[url=/i', $name . $message)) {
    respond(false, 'spam', $isFetch, 422); // link spam
}
$digits = preg_replace('/\D+/', '', $phone);
if (strlen((string) $digits) < 9) {
    respond(false, 'invalid_phone', $isFetch, 422);
}

// Simple per-IP rate limit
$ip   = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$file = sys_get_temp_dir() . '/my365_leads_' . hash('sha256', $ip);
$now  = time();
$hits = [];
if (is_readable($file)) {
    $hits = json_decode((string) file_get_contents($file), true) ?: [];
}
$hits = array_values(array_filter($hits, static fn ($t) => is_int($t) && $t > $now - $RATE_WINDOW));
if (count($hits) >= $RATE_LIMIT) {
    respond(false, 'rate_limited', $isFetch, 429);
}
$hits[] = $now;
@file_put_contents($file, json_encode($hits), LOCK_EX);

$subjectText = 'פנייה חדשה מהאתר - ' . $name;
$subject     = '=?UTF-8?B?' . base64_encode($subjectText) . '?=';

$body = implode("\n", [
    'פנייה חדשה מהאתר my365.co.il',
    '',
    'שם:      ' . $name,
    'מייל:    ' . $email,
    'טלפון:   ' . $phone,
    'מקור:    ' . $source,
    'אישור פרטיות: כן',
    'נשלח ב:  ' . date('d/m/Y H:i'),
    '',
    'תוכן הפנייה:',
    $message !== '' ? $message : '(לא נכתבה הודעה)',
]);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: =?UTF-8?B?' . base64_encode($MAIL_FROM_NAME) . '?= <' . $MAIL_FROM . '>',
    'Reply-To: ' . $email,
    'X-Mailer: my365-contact-form',
];

$sent = @mail($MAIL_TO, $subject, $body, implode("\r\n", $headers));

// Keep a copy so a mail failure never loses a lead.
$row = [date('c'), $name, $email, $phone, $source, str_replace(["\r", "\n"], ' ', $message), $sent ? 'mailed' : 'mail_failed'];
if ($handle = @fopen($LOG_FILE, 'a')) {
    @flock($handle, LOCK_EX);
    @fputcsv($handle, $row);
    @flock($handle, LOCK_UN);
    @fclose($handle);
}

if (!$sent) {
    respond(false, 'mail_failed', $isFetch, 500);
}

respond(true, 'ok', $isFetch);
