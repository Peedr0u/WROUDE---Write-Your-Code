<?php
require __DIR__ . '/_comum.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') falhar('método não permitido', 405);
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
  falhar('controlo de janela disponível apenas localmente', 403);
}

$entrada = corpo();
$acao = $entrada['action'] ?? '';
if (!is_string($acao) || !in_array($acao, ['minimize', 'maximize', 'close', 'focus'], true)) {
  falhar('ação não permitida');
}

function pidsEscutandoNaPorta(int $porta): array {
  $inodes = [];
  foreach (['/proc/net/tcp', '/proc/net/tcp6'] as $ficheiro) {
    $linhas = @file($ficheiro, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($linhas)) continue;
    foreach (array_slice($linhas, 1) as $linha) {
      $campos = preg_split('/\s+/', trim($linha));
      if (count($campos) < 10 || $campos[3] !== '0A') continue;
      $separador = strrpos($campos[1], ':');
      if ($separador === false || hexdec(substr($campos[1], $separador + 1)) !== $porta) continue;
      $inodes[$campos[9]] = true;
    }
  }
  if (!$inodes) return [];

  $pids = [];
  foreach (glob('/proc/[0-9]*/fd') ?: [] as $diretorioFds) {
    if (!preg_match('#^/proc/(\d+)/fd$#D', $diretorioFds, $correspondencia)) continue;
    foreach (@scandir($diretorioFds) ?: [] as $fd) {
      $alvo = @readlink($diretorioFds . '/' . $fd);
      if (is_string($alvo) && preg_match('/^socket:\[(\d+)\]$/', $alvo, $socket) && isset($inodes[$socket[1]])) {
        $pids[(int)$correspondencia[1]] = true;
        break;
      }
    }
  }
  return array_map('intval', array_keys($pids));
}

function argumentosProcesso(int $pid): array {
  $linha = @file_get_contents('/proc/' . $pid . '/cmdline');
  if (!is_string($linha) || $linha === '') return [];
  return array_values(array_filter(explode("\0", $linha), static fn($valor) => $valor !== ''));
}

function phpServidorEmExecucao(int $pid): bool {
  $argumentos = argumentosProcesso($pid);
  return in_array('-S', $argumentos, true);
}

function pararWorkerman(string $ficheiroServidor): void {
  $phpCli = PHP_BINARY;
  if (!is_executable($phpCli)) falhar('não foi possível localizar o PHP CLI', 500);
  $descritores = [
    0 => ['file', '/dev/null', 'r'],
    1 => ['pipe', 'w'],
    2 => ['pipe', 'w'],
  ];
  $processo = @proc_open([$phpCli, $ficheiroServidor, 'stop'], $descritores, $pipes, dirname($ficheiroServidor));
  if (!is_resource($processo)) falhar('não foi possível parar o Workerman', 500);
  stream_get_contents($pipes[1]);
  $erro = stream_get_contents($pipes[2]);
  fclose($pipes[1]);
  fclose($pipes[2]);
  $codigo = proc_close($processo);
  if ($codigo !== 0) {
    falhar(trim($erro) !== '' ? trim($erro) : 'não foi possível parar o Workerman', 500);
  }
}

function agendarParagemPhpServidor(array $pids): void {
  if (!$pids) return;
  $comando = 'sleep 1; kill -TERM ' . implode(' ', array_map('intval', $pids));
  $shell = 'nohup sh -c ' . escapeshellarg($comando) . ' >/dev/null 2>&1 </dev/null &';
  $processo = @proc_open(['/bin/sh', '-c', $shell], [
    0 => ['file', '/dev/null', 'r'],
    1 => ['file', '/dev/null', 'a'],
    2 => ['file', '/dev/null', 'a'],
  ], $pipes);
  if (!is_resource($processo) || proc_close($processo) !== 0) {
    falhar('não foi possível agendar o encerramento do servidor PHP', 500);
  }
}

if ($acao === 'close') {
  $ficheiroServidor = realpath(dirname(__DIR__) . '/backend/server.php');
  if ($ficheiroServidor === false) {
    falhar('não foi possível localizar os servidores do WROUDE', 500);
  }
  pararWorkerman($ficheiroServidor);
  $pidsPhp = array_values(array_filter(
    pidsEscutandoNaPorta(8283),
    static fn($pid) => phpServidorEmExecucao($pid)
  ));
  agendarParagemPhpServidor($pidsPhp);
}

$script = dirname(__DIR__) . '/backend/control.sh';
if (!is_file($script) || !is_executable($script)) {
  falhar('control.sh não existe ou não tem permissão de execução', 501);
}

$descritores = [
  0 => ['file', '/dev/null', 'r'],
  1 => ['file', '/dev/null', 'a'],
  2 => ['pipe', 'w'],
];
$processo = @proc_open([$script, $acao], $descritores, $pipes, dirname($script));
if (!is_resource($processo)) falhar('não foi possível iniciar o controlo da janela', 500);

$erro = stream_get_contents($pipes[2]);
fclose($pipes[2]);
$codigo = proc_close($processo);
if ($codigo !== 0) {
  $mensagem = trim($erro) !== '' ? trim($erro) : 'o controlo da janela falhou';
  error_log(sprintf('window-action: %s falhou (código %d): %s', $acao, $codigo, $mensagem));
  falhar($mensagem, 500);
}
responder(['ok' => true, 'mensagem' => 'Ação executada.']);
