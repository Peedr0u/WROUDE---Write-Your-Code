<?php
require __DIR__ . '/_comum.php';

function localizarFerramentaArduino(string $nome): ?string {
  $caminhos = explode(PATH_SEPARATOR, getenv('PATH') ?: '');
  $home = getenv('HOME');
  if ($home) {
    $caminhos[] = rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.local' . DIRECTORY_SEPARATOR . 'bin';
    $caminhos[] = rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.opencode' . DIRECTORY_SEPARATOR . 'bin';
  }
  foreach ($caminhos as $diretorio) {
    if ($diretorio === '') continue;
    $candidato = rtrim($diretorio, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $nome;
    if (is_file($candidato) && is_executable($candidato)) return $candidato;
  }
  return null;
}

function executarArduino(array $argumentos): array {
  $processo = @proc_open($argumentos, [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
  if (!is_resource($processo)) return ['codigo' => 127, 'saida' => '', 'erro' => 'Não foi possível iniciar o Arduino CLI.'];
  fclose($pipes[0]);
  $canais = [1 => $pipes[1], 2 => $pipes[2]];
  $capturado = [1 => '', 2 => ''];
  while ($canais) {
    $leitura = array_values($canais);
    $escrita = null;
    $excecao = null;
    $prontos = @stream_select($leitura, $escrita, $excecao, 1);
    if ($prontos === false) break;
    foreach ($leitura as $canal) {
      $indice = $canal === $pipes[1] ? 1 : 2;
      $capturado[$indice] .= (string)fread($canal, 8192);
      if (feof($canal)) {
        fclose($canal);
        unset($canais[$indice]);
      }
    }
  }
  foreach ($canais as $canal) fclose($canal);
  $saida = $capturado[1];
  $erro = $capturado[2];
  return ['codigo' => proc_close($processo), 'saida' => (string)$saida, 'erro' => (string)$erro];
}

function descodificarJsonArduino(array $resultado): ?array {
  foreach ([$resultado['saida'] ?? '', $resultado['erro'] ?? ''] as $texto) {
    $dados = json_decode(trim($texto), true);
    if (is_array($dados)) return $dados;
    $inicio = strpos($texto, '{');
    $fim = strrpos($texto, '}');
    if ($inicio !== false && $fim !== false && $fim >= $inicio) {
      $dados = json_decode(substr($texto, $inicio, $fim - $inicio + 1), true);
      if (is_array($dados)) return $dados;
    }
  }
  return null;
}

$executavel = localizarFerramentaArduino('arduino-cli');
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $ferramentas = [];
  foreach (['arduino-cli', 'node', 'npm', 'pnpm', 'yarn', 'bun', 'opencode', 'php', 'python3', 'python', 'bash', 'curl', 'javac', 'java', 'flutter'] as $nome) {
    $ferramentas[$nome] = $nome === 'arduino-cli' ? $executavel !== null : localizarFerramentaArduino($nome) !== null;
  }
  responder(['ok' => true, 'ferramentas' => $ferramentas]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') falhar('método não permitido', 405);
if ($executavel === null) falhar('Arduino CLI não está instalado.', 501);

$entrada = corpo();
$acao = $entrada['acao'] ?? '';
if ($acao === 'boards') {
  $resultado = executarArduino([$executavel, 'board', 'list', '--format', 'json']);
  $dados = descodificarJsonArduino($resultado);
  $placas = [];
  foreach (($dados['detected_ports'] ?? []) as $detecao) {
    if (!is_array($detecao)) continue;
    $porta = $detecao['port']['address'] ?? '';
    $correspondencias = $detecao['matching_boards'] ?? [];
    if (!is_array($correspondencias)) $correspondencias = [];
    if (!$correspondencias) $correspondencias = [[]];
    foreach ($correspondencias as $placa) {
      if (!is_array($placa)) continue;
      $placas[] = [
        'porta' => is_string($porta) ? $porta : '',
        'nome' => (string)($placa['name'] ?? ''),
        'fqbn' => (string)($placa['fqbn'] ?? ''),
      ];
    }
  }
  $saida = $dados !== null
    ? ''
    : 'Não foi possível interpretar a resposta do Arduino CLI. ' . trim((string)($resultado['erro'] ?? ''));
  responder(['ok' => true, 'sucesso' => $resultado['codigo'] === 0 && $dados !== null, 'saida' => substr($saida, 0, 2000), 'placas' => $placas]);
}

if (!in_array($acao, ['compile', 'upload'], true)) falhar('operação Arduino inválida');
$caminho = $entrada['arquivo'] ?? '';
$home = realpath(getenv('HOME') ?: '');
$ficheiro = is_string($caminho) ? realpath($caminho) : false;
if ($home === false || $ficheiro === false || !is_file($ficheiro) || !is_readable($ficheiro)
    || strtolower(pathinfo($ficheiro, PATHINFO_EXTENSION)) !== 'ino'
    || strpos($ficheiro, rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR) !== 0) {
  falhar('selecione um ficheiro .ino legível dentro da pasta pessoal');
}

$fqbn = $entrada['fqbn'] ?? '';
if (!is_string($fqbn) || !preg_match('/^[A-Za-z0-9._:-]{1,160}$/D', $fqbn)) falhar('FQBN inválido');
$argumentos = [$executavel, $acao, '--fqbn', $fqbn];
if ($acao === 'upload') {
  $porta = $entrada['porta'] ?? '';
  if (!is_string($porta) || $porta === '' || strlen($porta) > 255 || strpos($porta, "\0") !== false) falhar('selecione uma porta serial');
  $argumentos[] = '--port';
  $argumentos[] = $porta;
}
$argumentos[] = dirname($ficheiro);
$resultado = executarArduino($argumentos);
$saida = $resultado['saida'] . ($resultado['erro'] !== '' ? "\n" . $resultado['erro'] : '');
responder(['ok' => true, 'sucesso' => $resultado['codigo'] === 0, 'saida' => substr($saida, 0, 100000), 'placas' => []]);
