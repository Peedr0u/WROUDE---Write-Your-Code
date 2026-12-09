<?php
require __DIR__ . '/_comum.php';

$origemLocal = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
if (!$origemLocal) falhar('Restart is only available locally', 403);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') falhar('Method not allowed', 405);

$ficheiroServidor = realpath(dirname(__DIR__) . '/backend/server.php');
if ($ficheiroServidor === false || !is_file($ficheiroServidor)) {
  falhar('server.php not found', 404);
}
if (!function_exists('proc_open') || !function_exists('proc_close')) {
  falhar('proc_open is required to restart Workerman', 500);
}

function executarReinicio(string $script, string $diretorio): array {
  $descritores = [
    0 => ['file', '/dev/null', 'r'],
    1 => ['pipe', 'w'],
    2 => ['pipe', 'w'],
  ];
  $processo = @proc_open([$script], $descritores, $pipes, $diretorio);
  if (!is_resource($processo)) return ['codigo' => 127, 'saida' => '', 'erro' => 'Could not start restart-workerman.sh'];

  $saida = stream_get_contents($pipes[1]);
  $erro = stream_get_contents($pipes[2]);
  fclose($pipes[1]);
  fclose($pipes[2]);
  return ['codigo' => proc_close($processo), 'saida' => (string)$saida, 'erro' => (string)$erro];
}

$diretorioProjeto = dirname($ficheiroServidor);
$scriptReinicio = $diretorioProjeto . '/restart-workerman.sh';
if (!is_file($scriptReinicio) || !is_executable($scriptReinicio)) {
  falhar('restart-workerman.sh is missing or is not executable', 500);
}

$reinicio = executarReinicio($scriptReinicio, $diretorioProjeto);
if ($reinicio['codigo'] !== 0) {
  $detalhe = trim($reinicio['erro'] . "\n" . $reinicio['saida']);
  falhar($detalhe !== '' ? $detalhe : 'Could not restart Workerman', 500);
}

responder(['ok' => true, 'mensagem' => 'Workerman restarted on port 8282.']);
