<?php
require __DIR__ . '/_comum.php';

$home = realpath(getenv('HOME') ?: ($_SERVER['HOME'] ?? ''));
if ($home === false || !is_dir($home)) falhar('pasta pessoal não encontrada', 500);

$ficheiroBookmarksUtilizador = getenv('WROUDE_BOOKMARKS_FILE');
$ficheiroBookmarks = is_string($ficheiroBookmarksUtilizador) && $ficheiroBookmarksUtilizador !== ''
  ? $ficheiroBookmarksUtilizador
  : dirname(__DIR__) . '/settings/bookmarks.json';
$diretorioBookmarks = dirname($ficheiroBookmarks);

function caminhoBookmarkValido(string $caminho, string $home): bool {
  if ($caminho === '' || strlen($caminho) > 4096 || strpos($caminho, "\0") !== false || $caminho[0] !== '/') return false;
  foreach (explode(DIRECTORY_SEPARATOR, $caminho) as $parte) {
    if ($parte === '.' || $parte === '..') return false;
  }
  if ($caminho !== $home && strpos($caminho, rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR) !== 0) return false;
  if (file_exists($caminho) || is_link($caminho)) {
    $real = realpath($caminho);
    if ($real === false) return false;
    if ($real !== $home && strpos($real, rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR) !== 0) return false;
  }
  return true;
}

function lerBookmarks(string $ficheiro): array {
  if (!is_file($ficheiro)) return [];
  $conteudo = @file_get_contents($ficheiro);
  $dados = is_string($conteudo) ? json_decode($conteudo, true) : null;
  if (!is_array($dados)) falhar('bookmarks.json contém JSON inválido', 500);
  return $dados;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  responder(['ok' => true, 'favoritos' => lerBookmarks($ficheiroBookmarks)]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') falhar('método não permitido', 405);

$entrada = corpo();
$itens = $entrada['favoritos'] ?? null;
if (!is_array($itens) || count($itens) > 1000) falhar('lista de favoritos inválida');

$favoritos = [];
$vistos = [];
foreach ($itens as $item) {
  if (!is_array($item)) falhar('item favorito inválido');
  $caminho = $item['caminho'] ?? null;
  $tipo = $item['tipo'] ?? null;
  if (!is_string($caminho) || !is_string($tipo) || !in_array($tipo, ['pasta', 'ficheiro'], true)) {
    falhar('item favorito inválido');
  }
  if (!caminhoBookmarkValido($caminho, $home)) falhar('caminho favorito fora da pasta pessoal ou inválido', 403);
  if (file_exists($caminho) && (($tipo === 'pasta' && !is_dir($caminho)) || ($tipo === 'ficheiro' && !is_file($caminho)))) {
    falhar('tipo do favorito não corresponde ao caminho');
  }
  if (isset($vistos[$caminho])) continue;
  $vistos[$caminho] = true;
  $favoritos[] = ['caminho' => $caminho, 'tipo' => $tipo];
}

if (!is_dir($diretorioBookmarks) && !@mkdir($diretorioBookmarks, 0700, true) && !is_dir($diretorioBookmarks)) {
  falhar('não foi possível criar a pasta settings', 500);
}
$json = json_encode($favoritos, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
if (!is_string($json)) falhar('não foi possível serializar os favoritos', 500);
$temporario = @tempnam($diretorioBookmarks, '.bookmarks-');
if ($temporario === false) falhar('não foi possível preparar bookmarks.json', 500);
if (@file_put_contents($temporario, $json . "\n", LOCK_EX) === false) {
  @unlink($temporario);
  falhar('não foi possível gravar bookmarks.json', 500);
}
@chmod($temporario, 0600);
if (!@rename($temporario, $ficheiroBookmarks)) {
  @unlink($temporario);
  falhar('não foi possível atualizar bookmarks.json', 500);
}
responder(['ok' => true, 'favoritos' => $favoritos]);
