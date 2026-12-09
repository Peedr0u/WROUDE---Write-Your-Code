<?php
require __DIR__ . '/_comum.php';

$d = corpo();
$tipo = $d['tipo'] ?? '';
$novo = caminhoNovo($d['pai'] ?? '', $d['nome'] ?? '');

if (file_exists($novo)) falhar('já existe');

if ($tipo === 'pasta') {
  if (!@mkdir($novo, 0755)) falhar('não foi possível criar a pasta', 500);
} elseif ($tipo === 'ficheiro') {
  if (@file_put_contents($novo, '') === false) falhar('não foi possível criar o ficheiro', 500);
} else {
  falhar('tipo inválido');
}

responder(['ok' => true, 'caminho' => $novo]);