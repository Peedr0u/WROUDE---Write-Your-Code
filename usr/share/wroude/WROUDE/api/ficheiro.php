<?php
require __DIR__ . '/_comum.php';

function copiarEntrada(string $origem, string $destino): bool {
  if (is_link($origem)) return false;
  if (is_dir($origem)) {
    $permissoes = (fileperms($origem) & 0777) ?: 0755;
    if (!@mkdir($destino, $permissoes)) return false;
    $itens = @scandir($origem);
    if ($itens === false) return false;
    foreach ($itens as $item) {
      if ($item === '.' || $item === '..') continue;
      if (!copiarEntrada($origem . '/' . $item, $destino . '/' . $item)) return false;
    }
    return true;
  }
  if (!is_file($origem) || !@copy($origem, $destino)) return false;
  $permissoes = @fileperms($origem);
  if ($permissoes !== false) @chmod($destino, $permissoes & 0777);
  return true;
}

function removerEntrada(string $caminho): bool {
  if (is_link($caminho) || !is_dir($caminho)) return @unlink($caminho);
  $itens = @scandir($caminho);
  if ($itens === false) return false;
  foreach ($itens as $item) {
    if ($item === '.' || $item === '..') continue;
    if (!removerEntrada($caminho . '/' . $item)) return false;
  }
  return @rmdir($caminho);
}

$dados = corpo();
$acao = $dados['acao'] ?? '';
if (!in_array($acao, ['rename', 'copy', 'move'], true)) falhar('ação inválida');

$entrada = $dados['caminho'] ?? '';
$origem = caminhoExistente($entrada);
if (is_link($entrada)) falhar('links simbólicos não podem ser alterados');
if (caminhoProtegido($origem)) falhar('caminho protegido', 403);
if (!is_file($origem) && !is_dir($origem)) falhar('tipo de ficheiro não suportado');

if ($acao === 'rename') {
  $destino = caminhoNovo(dirname($origem), $dados['nome'] ?? '');
} else {
  $pastaDestino = caminhoExistente($dados['destino'] ?? '');
  if (!is_dir($pastaDestino)) falhar('o destino não é uma pasta');
  $destino = caminhoNovo($pastaDestino, basename($origem));
  if (is_dir($origem) && ($pastaDestino === $origem
      || strpos($pastaDestino, rtrim($origem, '/') . '/') === 0)) {
    falhar('não é possível colocar uma pasta dentro dela própria');
  }
}

if ($destino === $origem) responder(['ok' => true, 'caminho' => $destino]);
if (file_exists($destino) || is_link($destino)) falhar('já existe um item com esse nome');

if ($acao === 'rename') {
  if (!@rename($origem, $destino)) falhar('não foi possível renomear o item', 500);
} elseif ($acao === 'copy') {
  if (!copiarEntrada($origem, $destino)) {
    if (file_exists($destino) || is_link($destino)) removerEntrada($destino);
    falhar('não foi possível copiar o item', 500);
  }
} elseif (!@rename($origem, $destino)) {
  if (!copiarEntrada($origem, $destino)) {
    if (file_exists($destino) || is_link($destino)) removerEntrada($destino);
    falhar('não foi possível mover o item', 500);
  }
  if (!removerEntrada($origem)) {
    falhar('a cópia foi criada, mas não foi possível remover a origem', 500);
  }
}

responder(['ok' => true, 'caminho' => $destino]);