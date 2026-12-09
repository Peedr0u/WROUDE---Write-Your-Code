<?php
require __DIR__ . '/_comum.php';

$entrada = corpo();
$acao = $entrada['acao'] ?? '';
$raizParam = $entrada['raiz'] ?? '';
$raizConfig = getenv('WROUDE_GIT_ROOT');

$caminhoAlvo = '';
if (is_string($raizParam) && $raizParam !== '' && is_dir($raizParam)) {
  $caminhoAlvo = realpath($raizParam);
} elseif ($raizConfig !== false && $raizConfig !== '' && is_dir($raizConfig)) {
  $caminhoAlvo = realpath($raizConfig);
} else {
  $caminhoAlvo = realpath(dirname(__DIR__));
}

$raiz = $caminhoAlvo;
if ($raiz === false || !is_dir($raiz)) falhar('pasta do projeto não encontrada', 500);

function executarGit(array $argumentos, string $diretorio, array $ambienteExtra = []): array {
  $especificacao = [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']];
  $ambiente = getenv();
  if (!is_array($ambiente)) $ambiente = [];
  $ambiente['GIT_TERMINAL_PROMPT'] = '0';
  foreach ($ambienteExtra as $chave => $valor) $ambiente[$chave] = $valor;

  $processo = @proc_open(array_merge(['git'], $argumentos), $especificacao, $pipes, $diretorio, $ambiente);
  if (!is_resource($processo)) falhar('não foi possível iniciar o Git', 500);
  fclose($pipes[0]);
  $saida = stream_get_contents($pipes[1]);
  $erro = stream_get_contents($pipes[2]);
  fclose($pipes[1]);
  fclose($pipes[2]);
  $codigo = proc_close($processo);
  return ['codigo' => $codigo, 'saida' => (string)$saida, 'erro' => trim((string)$erro)];
}

function exigirSucesso(array $resultado): string {
  if ($resultado['codigo'] !== 0) falhar($resultado['erro'] ?: trim($resultado['saida']) ?: 'operação Git falhou', 400);
  return $resultado['saida'];
}

function verificarRepositorio(string $raiz): bool {
  $resultado = executarGit(['rev-parse', '--show-toplevel'], $raiz);
  if ($resultado['codigo'] !== 0) return false;
  $topo = realpath(trim($resultado['saida']));
  if ($topo !== $raiz) falhar('a pasta configurada não é a raiz do repositório', 403);
  return true;
}

function obterOrigin(string $raiz): string {
  $resultado = executarGit(['remote', 'get-url', 'origin'], $raiz);
  return $resultado['codigo'] === 0 ? trim($resultado['saida']) : '';
}

function validarCaminhos($caminhos): array {
  if (!is_array($caminhos) || count($caminhos) === 0 || count($caminhos) > 200) falhar('selecione ao menos um arquivo');
  $validos = [];
  foreach ($caminhos as $caminho) {
    if (!is_string($caminho) || $caminho === '' || strlen($caminho) > 4096
        || $caminho[0] === '/' || strpos($caminho, "\0") !== false
        || preg_match('~(^|/)\.\.?(/|$)|(^|/)\.git(/|$)~', $caminho)) {
      falhar('caminho de arquivo inválido');
    }
    $validos[] = $caminho;
  }
  return array_values(array_unique($validos));
}

function autenticarGitHub(string $origin, array $entrada): array {
  $url = parse_url($origin);
  if (!$url || strtolower($url['host'] ?? '') !== 'github.com' || ($url['scheme'] ?? '') !== 'https') return [];
  $usuario = $entrada['usuario'] ?? '';
  $token = $entrada['tokenGitHub'] ?? '';
  if ($usuario === '' && $token === '') return [];
  if (!is_string($usuario) || !is_string($token) || $usuario === '' || $token === ''
      || strlen($usuario) > 200 || strlen($token) > 4096
      || strpbrk($usuario . $token, "\r\n\0") !== false) {
    falhar('informe usuário e token pessoal do GitHub');
  }
  $valor = 'Authorization: Basic ' . base64_encode($usuario . ':' . $token);
  return [
    'GIT_CONFIG_COUNT' => '1',
    'GIT_CONFIG_KEY_0' => 'http.extraHeader',
    'GIT_CONFIG_VALUE_0' => $valor,
  ];
}

function estadoGit(string $raiz): array {
  $branch = executarGit(['branch', '--show-current'], $raiz);
  $status = executarGit(['status', '--porcelain=v1', '-z', '--untracked-files=all'], $raiz);
  exigirSucesso($status);
  $registros = explode("\0", $status['saida']);
  $arquivos = [];
  for ($i = 0; $i < count($registros); $i++) {
    $registro = $registros[$i];
    if (strlen($registro) < 4) continue;
    $xy = substr($registro, 0, 2);
    $caminho = substr($registro, 3);
    if (strpbrk($xy, 'RC') !== false) $i++;
    $arquivos[] = ['caminho' => $caminho, 'estado' => $xy];
  }
  return ['branch' => trim($branch['saida']) ?: '(sem branch)', 'origin' => obterOrigin($raiz), 'arquivos' => $arquivos];
}

$estaInicializado = verificarRepositorio($raiz);
if ($acao === 'status') {
  responder(['ok' => true, 'inicializado' => $estaInicializado, 'estado' => $estaInicializado ? estadoGit($raiz) : null]);
}
if ($acao === 'init') {
  if (!$estaInicializado) exigirSucesso(executarGit(['init'], $raiz));
  responder(['ok' => true, 'inicializado' => true, 'estado' => estadoGit($raiz)]);
}
if (!$estaInicializado) falhar('inicialize o repositório Git primeiro');

if ($acao === 'stage' || $acao === 'unstage') {
  $caminhos = validarCaminhos($entrada['caminhos'] ?? null);
  $args = $acao === 'stage' ? ['add', '--'] : ['restore', '--staged', '--'];
  exigirSucesso(executarGit(array_merge($args, $caminhos), $raiz));
} elseif ($acao === 'commit') {
  $mensagem = $entrada['mensagem'] ?? '';
  if (!is_string($mensagem) || trim($mensagem) === '' || strlen($mensagem) > 200 || strpos($mensagem, "\0") !== false) {
    falhar('a mensagem do commit deve ter entre 1 e 200 caracteres');
  }
  exigirSucesso(executarGit(['commit', '-m', trim($mensagem)], $raiz));
} elseif ($acao === 'remote') {
  $url = $entrada['url'] ?? '';
  if (!is_string($url) || strlen($url) > 2048 || strpbrk($url, "\r\n\0") !== false
      || !preg_match('~^(https://[A-Za-z0-9.-]+(?::[0-9]+)?/[A-Za-z0-9._%/-]+|git@[A-Za-z0-9.-]+:[A-Za-z0-9._/-]+)(?:\.git)?$~', $url)) {
    falhar('URL remota inválida; use HTTPS ou SSH');
  }
  $atual = obterOrigin($raiz);
  $args = $atual === '' ? ['remote', 'add', 'origin', $url] : ['remote', 'set-url', 'origin', $url];
  exigirSucesso(executarGit($args, $raiz));
} elseif ($acao === 'push' || $acao === 'pull') {
  $origin = obterOrigin($raiz);
  if ($origin === '') falhar('configure o remoto origin primeiro');
  $auth = autenticarGitHub($origin, $entrada);
  $args = $acao === 'push'
    ? ['push', '--set-upstream', 'origin', 'HEAD']
    : ['pull', '--ff-only', 'origin'];
  exigirSucesso(executarGit($args, $raiz, $auth));
} elseif ($acao === 'history') {
  $saida = trim(exigirSucesso(executarGit(['log', '-8', '--format=%h%x1f%s%x1f%an%x1f%ar'], $raiz)));
  $historico = [];
  foreach (explode("\n", $saida) as $linha) {
    $partes = explode("\x1f", $linha, 4);
    if (count($partes) === 4) $historico[] = ['hash' => $partes[0], 'mensagem' => $partes[1], 'autor' => $partes[2], 'quando' => $partes[3]];
  }
  responder(['ok' => true, 'historico' => $historico]);
} else {
  falhar('ação Git não permitida');
}

responder(['ok' => true, 'inicializado' => true, 'estado' => estadoGit($raiz)]);