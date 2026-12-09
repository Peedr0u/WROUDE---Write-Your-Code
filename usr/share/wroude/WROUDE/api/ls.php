<?php
require __DIR__ . '/_comum.php';   // "ls": uma pasta, um nível

$p = caminhoExistente($_GET['caminho'] ?? '');
if (!is_dir($p)) falhar('não é uma pasta');
if (!is_readable($p)) falhar('sem permissão para ler', 403);

$nomes = @scandir($p);
if ($nomes === false) falhar('não foi possível listar', 403);

$itens = [];
foreach ($nomes as $n) {
  if ($n === '.' || $n === '..') continue;
  $c = $p . '/' . $n;
  $pasta = is_dir($c);
  $itens[] = [
    'nome'    => $n,
    'tipo'    => $pasta ? 'pasta' : 'ficheiro',
    'tamanho' => $pasta ? 0 : (int)@filesize($c),
    'oculto'  => $n[0] === '.',
  ];
}

// pastas primeiro, depois ordem alfabética sem distinguir maiúsculas
usort($itens, function ($a, $b) {
  if ($a['tipo'] !== $b['tipo']) return $a['tipo'] === 'pasta' ? -1 : 1;
  return strcasecmp($a['nome'], $b['nome']);
});

$pai = dirname($p);
responder(['ok' => true, 'caminho' => $p, 'pai' => $pai !== $p ? $pai : null, 'itens' => $itens]);