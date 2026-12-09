<?php
require __DIR__ . '/_comum.php';

$p = caminhoExistente($_GET['caminho'] ?? '');
if (!is_file($p)) falhar('não é um ficheiro');
if (!is_readable($p)) falhar('sem permissão para ler', 403);
if (filesize($p) > 5 * 1024 * 1024) falhar('ficheiro maior que 5 MB');

$t = file_get_contents($p);
if ($t === false) falhar('não foi possível ler');
if (strpos($t, "\0") !== false) falhar('ficheiro binário');
if (preg_match('//u', $t) !== 1) falhar('o ficheiro não é UTF-8');

responder(['ok' => true, 'caminho' => $p, 'texto' => $t]);