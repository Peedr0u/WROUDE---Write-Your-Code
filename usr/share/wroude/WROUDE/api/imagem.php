<?php
$origemLocal = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
$esperado = getenv('WROUDE_TOKEN');
$token = $_GET['token'] ?? '';
$caminho = $_GET['caminho'] ?? '';
$home = realpath(getenv('HOME') ?: '');
$ficheiro = is_string($caminho) ? realpath($caminho) : false;
$formatos = [
  'avif' => 'image/avif',
  'bmp' => 'image/bmp',
  'gif' => 'image/gif',
  'ico' => 'image/x-icon',
  'jpg' => 'image/jpeg',
  'jpeg' => 'image/jpeg',
  'png' => 'image/png',
  'svg' => 'image/svg+xml',
  'webp' => 'image/webp',
];

if (!$origemLocal || !$esperado || !is_string($token) || !hash_equals($esperado, $token)
    || $home === false || $ficheiro === false || !is_file($ficheiro) || !is_readable($ficheiro)
    || strpos($ficheiro, rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR) !== 0) {
  http_response_code(404);
  exit;
}

$extensao = strtolower(pathinfo($ficheiro, PATHINFO_EXTENSION));
if (!isset($formatos[$extensao])) {
  http_response_code(404);
  exit;
}

header('Content-Type: ' . $formatos[$extensao]);
header('Content-Length: ' . filesize($ficheiro));
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
readfile($ficheiro);