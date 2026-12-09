<?php
require __DIR__ . '/_comum.php';

$origemLocal = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
if (!$origemLocal) falhar('gestão de servidores disponível apenas localmente', 403);

function descodificarEnderecoProc(string $hex, bool $ipv6): string {
  $bytes = hex2bin($hex);
  if ($bytes === false) return 'desconhecido';
  if ($ipv6) {
    $descodificado = '';
    for ($i = 0; $i < strlen($bytes); $i += 4) {
      $descodificado .= strrev(substr($bytes, $i, 4));
    }
    $bytes = $descodificado;
  } else {
    $bytes = strrev($bytes);
  }
  return inet_ntop($bytes) ?: 'desconhecido';
}

function obterListeners(): array {
  $porInode = [];
  foreach ([['/proc/net/tcp', false], ['/proc/net/tcp6', true]] as [$ficheiro, $ipv6]) {
    $linhas = @file($ficheiro, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($linhas)) continue;
    foreach (array_slice($linhas, 1) as $linha) {
      $campos = preg_split('/\s+/', trim($linha));
      if (count($campos) < 10 || $campos[3] !== '0A') continue;
      [$enderecoHex, $portaHex] = array_pad(explode(':', $campos[1], 2), 2, '');
      $inode = $campos[9];
      if ($inode === '' || $portaHex === '') continue;
      $endereco = descodificarEnderecoProc($enderecoHex, $ipv6);
      $porta = hexdec($portaHex);
      $porInode[$inode] = [
        'endereco' => $ipv6 ? '[' . $endereco . ']:' . $porta : $endereco . ':' . $porta,
      ];
    }
  }

  $porProcesso = [];
  foreach (glob('/proc/[0-9]*/fd') ?: [] as $diretorioFds) {
    if (!preg_match('#^/proc/(\d+)/fd$#D', $diretorioFds, $correspondencia)) continue;
    $pid = (int)$correspondencia[1];
    foreach (@scandir($diretorioFds) ?: [] as $fd) {
      $alvo = @readlink($diretorioFds . '/' . $fd);
      if (!is_string($alvo) || !preg_match('/^socket:\[(\d+)\]$/', $alvo, $correspondencia)) continue;
      $inode = $correspondencia[1];
      if (isset($porInode[$inode])) $porProcesso[$pid][$inode] = $porInode[$inode]['endereco'];
    }
  }

  $scriptServidor = realpath(dirname(__DIR__) . '/backend/server.php');
  $servidores = [];
  foreach ($porProcesso as $pid => $enderecos) {
    $args = @file_get_contents('/proc/' . $pid . '/cmdline');
    $cwd = @readlink('/proc/' . $pid . '/cwd');
    if (!is_string($args) || $args === '' || !is_string($cwd)) continue;
    $argumentos = array_values(array_filter(explode("\0", $args), static fn($valor) => $valor !== ''));
    $gerido = false;
    $nomeScript = '';
    foreach ($argumentos as $argumento) {
      if (basename($argumento) !== 'server.php') continue;
      $caminho = realpath(($argumento[0] ?? '') === '/' ? $argumento : $cwd . '/' . $argumento);
      if ($scriptServidor !== false && $caminho === $scriptServidor) {
        $gerido = true;
        $nomeScript = 'server.php';
        break;
      }
    }
    $nome = basename($argumentos[0] ?? 'processo');
    if ($nomeScript !== '') $nome .= ' (' . $nomeScript . ')';
    $servidores[] = [
      'pid' => (int)$pid,
      'nome' => $nome,
      'enderecos' => array_values(array_unique($enderecos)),
      'gerido' => $gerido,
    ];
  }
  usort($servidores, static fn($a, $b) => strcmp($a['nome'], $b['nome']) ?: $a['pid'] <=> $b['pid']);
  return $servidores;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') falhar('método não permitido', 405);
responder(['ok' => true, 'servidores' => obterListeners()]);
