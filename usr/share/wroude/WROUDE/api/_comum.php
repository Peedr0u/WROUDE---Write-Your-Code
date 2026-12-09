<?php
// _comum.php: incluído no topo de todos os outros

$permitidos = [
  'http://127.0.0.1:8283', 'http://localhost:8283',   // front servido por php -S (ajusta a porta)
  'tauri://localhost', 'http://tauri.localhost'
];
$origem = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origem !== '') {
  if (!in_array($origem, $permitidos, true)) { http_response_code(403); exit; }
  header('Access-Control-Allow-Origin: ' . $origem);
  header('Vary: Origin');
}
header('Access-Control-Allow-Headers: Content-Type, X-Wroude-Token');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

header('Content-Type: application/json; charset=utf-8');

function responder(array $dados, int $codigo = 200): void {
  http_response_code($codigo);
  echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
  exit;
}
function falhar(string $erro, int $codigo = 400): void {
  responder(['ok' => false, 'erro' => $erro], $codigo);
}

// token
$esperado = getenv('WROUDE_TOKEN');
$recebido = $_SERVER['HTTP_X_WROUDE_TOKEN'] ?? '';
if ($esperado === false || $esperado === '' || !hash_equals($esperado, $recebido)) {
  falhar('não autorizado', 401);
}

// corpo JSON (POST)
function corpo(): array {
  $j = json_decode(file_get_contents('php://input'), true);
  return is_array($j) ? $j : [];
}

// caminhos que nunca se tocam em escrita
// $exato = true: também bloqueia "/" e a própria home (para apagar/gravar o item em si)
// $exato = false: só bloqueia o interior de pastas de sistema (para criar dentro de algo)
function caminhoProtegido(string $p, bool $exato = true): bool {
  $home = rtrim(getenv('HOME') ?: '', '/');
  if ($exato && ($p === '/' || $p === $home)) return true;
  foreach (['/etc', '/bin', '/sbin', '/usr', '/boot', '/dev', '/proc', '/sys', '/lib', '/var'] as $s) {
    if ($p === $s || strpos($p, $s . '/') === 0) return true;
  }
  if ($home !== '') {
    foreach (['/.ssh', '/.gnupg'] as $s) {
      if ($p === $home . $s || strpos($p, $home . $s . '/') === 0) return true;
    }
  }
  return false;
}

// caminho absoluto de algo que JÁ existe
function caminhoExistente($c): string {
  if (!is_string($c) || $c === '' || strpos($c, "\0") !== false) falhar('caminho inválido');
  $r = realpath($c);
  if ($r === false) falhar('não existe');
  return $r;
}

// caminho de algo NOVO: pasta pai tem de existir e o nome não pode ter separadores
function caminhoNovo($pai, $nome): string {
  $p = caminhoExistente($pai);
  if (!is_dir($p)) falhar('a pasta de destino não existe');
  if (!is_string($nome) || $nome === '' || $nome === '.' || $nome === '..'
      || strpbrk($nome, "/\\\0") !== false) falhar('nome inválido');
  if (caminhoProtegido($p, false)) falhar('pasta protegida', 403);
  return rtrim($p, '/') . '/' . $nome;
}