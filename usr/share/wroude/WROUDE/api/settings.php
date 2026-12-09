<?php
require __DIR__ . '/_comum.php';

$ficheiroUtilizador = getenv('WROUDE_SETTINGS_FILE');
$ficheiro = is_string($ficheiroUtilizador) && $ficheiroUtilizador !== ''
  ? $ficheiroUtilizador
  : dirname(__DIR__) . '/settings/settings.json';
$diretorio = dirname($ficheiro);
$padrao = ['idioma' => 'pt', 'wrap' => false];
$idiomas = ['en', 'pt', 'fr', 'es', 'de', 'it'];

function lerConfiguracoes(string $ficheiro, array $padrao): array {
  if (!is_file($ficheiro)) return $padrao;
  $conteudo = @file_get_contents($ficheiro);
  $dados = is_string($conteudo) ? json_decode($conteudo, true) : null;
  if (!is_array($dados)) falhar('settings.json contém JSON inválido', 500);
  return [
    'idioma' => is_string($dados['idioma'] ?? null) ? $dados['idioma'] : $padrao['idioma'],
    'wrap' => is_bool($dados['wrap'] ?? null) ? $dados['wrap'] : $padrao['wrap'],
  ];
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  responder(['ok' => true, 'preferencias' => lerConfiguracoes($ficheiro, $padrao)]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') falhar('método não permitido', 405);

$entrada = corpo();
$atuais = lerConfiguracoes($ficheiro, $padrao);
if (array_key_exists('idioma', $entrada)) {
  if (!is_string($entrada['idioma']) || !in_array($entrada['idioma'], $idiomas, true)) falhar('idioma inválido');
  $atuais['idioma'] = $entrada['idioma'];
}
if (array_key_exists('wrap', $entrada)) {
  if (!is_bool($entrada['wrap'])) falhar('preferência de wrap inválida');
  $atuais['wrap'] = $entrada['wrap'];
}
if (!array_key_exists('idioma', $entrada) && !array_key_exists('wrap', $entrada)) falhar('nenhuma preferência enviada');

if (!is_dir($diretorio) && !@mkdir($diretorio, 0700, true) && !is_dir($diretorio)) {
  falhar('não foi possível criar a pasta settings', 500);
}
$json = json_encode($atuais, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
if (!is_string($json)) falhar('não foi possível serializar settings.json', 500);
$temporario = @tempnam($diretorio, '.settings-');
if ($temporario === false) falhar('não foi possível preparar settings.json', 500);
if (@file_put_contents($temporario, $json . "\n", LOCK_EX) === false) {
  @unlink($temporario);
  falhar('não foi possível gravar settings.json', 500);
}
@chmod($temporario, 0600);
if (!@rename($temporario, $ficheiro)) {
  @unlink($temporario);
  falhar('não foi possível atualizar settings.json', 500);
}
responder(['ok' => true, 'preferencias' => $atuais]);